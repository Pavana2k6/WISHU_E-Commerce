const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

// POST /api/orders - Create new order
router.post('/orders', protect, async (req, res) => {
  try {
    console.log('Order creation started');
    const userId = req.user.userId;
    const { shippingAddress, notes } = req.body;

    console.log('User ID:', userId);
    console.log('Shipping address:', shippingAddress);

    // Validate shipping address
    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.phone || 
        !shippingAddress.address || !shippingAddress.city || !shippingAddress.state || 
        !shippingAddress.pincode) {
      return res.status(400).json({ error: 'Please provide complete shipping address' });
    }

    // Get user's cart
    console.log('Fetching user cart...');
    const user = await User.findById(userId).populate('cart.product');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    console.log('User cart length:', user.cart.length);
    if (user.cart.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Calculate totals
    console.log('Calculating totals...');
    const subtotal = user.cart.reduce((sum, item) => {
      // Check if item and product exist and have valid price
      if (!item || !item.product || typeof item.product.price !== 'number') {
        console.error('Invalid cart item:', item);
        throw new Error('Invalid cart item structure');
      }
      return sum + (item.product.price * item.quantity);
    }, 0);

    const shipping = subtotal > 5000 ? 0 : 200; // Free shipping over ₹5,000
    const total = subtotal + shipping;

    console.log('Subtotal:', subtotal, 'Shipping:', shipping, 'Total:', total);

    // Prepare order items
    console.log('Preparing order items...');
    const orderItems = user.cart.map(item => {
      // Validate each cart item
      if (!item.product || !item.product._id || !item.product.name || typeof item.product.price !== 'number') {
        console.error('Invalid cart item for order:', item);
        throw new Error('Invalid product data in cart');
      }
      
      return {
        product: item.product._id,
        quantity: item.quantity,
        price: item.product.price,
        name: item.product.name,
        image: item.product.images?.[0] || ''
      };
    });

    console.log('Order items prepared:', orderItems.length);

    // Create order
    console.log('Creating order object...');
    const order = new Order({
      user: userId,
      items: orderItems,
      shippingAddress,
      subtotal,
      shipping,
      total,
      notes: notes || '',
      paymentMethod: 'Cash on Delivery',
      paymentStatus: 'Unpaid',
      orderStatus: 'Pending'
    });

    // Set orderNumber manually before saving to avoid validation issues
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    order.orderNumber = `WISHU${year}${month}${day}${timestamp}${random}`;
    
    console.log('Order object created with orderNumber:', order.orderNumber);
    console.log('Saving order...');
    
    try {
      await order.save();
      console.log('Order saved successfully, ID:', order._id);
    } catch (saveError) {
      console.error('Error saving order:', saveError);
      console.error('Save error details:', saveError.message);
      if (saveError.errors) {
        Object.keys(saveError.errors).forEach(key => {
          console.error(`  ${key}:`, saveError.errors[key].message);
        });
      }
      throw saveError;
    }

    // Clear user's cart after successful order
    console.log('Clearing user cart...');
    user.cart = [];
    await user.save();
    console.log('User cart cleared');

    // Populate order for response
    console.log('Populating order for response...');
    const populatedOrder = await Order.findById(order._id)
      .populate('user')
      .populate('items.product');

    console.log('Order creation completed successfully');
    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order: populatedOrder
    });

  } catch (error) {
    console.error('Order creation error:', error);
    console.error('Error stack:', error.stack);
    // Return the actual error message for debugging
    res.status(500).json({ 
      error: 'Failed to create order', 
      details: error.message, 
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined 
    });
  }
});

// GET /api/orders - Get user's orders (or all orders for admin)
router.get('/orders', protect, async (req, res) => {
  try {
    const userId = req.user.userId;
    const isAdmin = req.user.isAdmin;

    console.log('Orders request - User ID:', userId, 'Is Admin:', isAdmin);

    let orders;
    if (isAdmin) {
      // Admin can see all orders
      orders = await Order.find()
        .populate('user', 'name email')
        .populate('items.product')
        .sort({ createdAt: -1 });
      console.log(`Admin fetched ${orders.length} orders`);
    } else {
      // Regular users see only their orders
      orders = await Order.findByUser(userId);
      console.log(`User ${userId} fetched ${orders.length} orders`);
    }
    
    console.log(`Fetched ${orders.length} orders for user ${userId}, isAdmin: ${isAdmin}`);
    
    res.json({
      success: true,
      orders: orders || []
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch orders',
      details: error.message 
    });
  }
});

// GET /api/orders/:id - Get specific order
router.get('/orders/:id', protect, async (req, res) => {
  try {
    const userId = req.user.userId;
    const isAdmin = req.user.isAdmin;
    const orderId = req.params.id;

    console.log('Order details request - User ID:', userId, 'Order ID:', orderId, 'Is Admin:', isAdmin);

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ error: 'Invalid order ID' });
    }

    const order = await Order.findById(orderId)
      .populate('user')
      .populate('items.product');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    console.log('Order found - Order User ID:', order.user._id, 'Request User ID:', userId);

    // Check if user owns this order or is admin
    if (!isAdmin && order.user._id.toString() !== userId.toString()) {
      console.log('Access denied - User does not own this order');
      return res.status(403).json({ error: 'Not authorized to view this order' });
    }

    res.json({
      success: true,
      order
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

// GET /api/orders/:id/invoice - Generate and download invoice
router.get('/orders/:id/invoice', protect, async (req, res) => {
  try {
    const userId = req.user.userId;
    const isAdmin = req.user.isAdmin;
    const orderId = req.params.id;

    console.log('Invoice request - User ID:', userId, 'Order ID:', orderId, 'Is Admin:', isAdmin);

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ error: 'Invalid order ID' });
    }

    const order = await Order.findById(orderId)
      .populate('user')
      .populate('items.product');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    console.log('Order found for invoice - Order User ID:', order.user._id, 'Request User ID:', userId);

    // Check if user owns this order or is admin
    if (!isAdmin && order.user._id.toString() !== userId.toString()) {
      console.log('Invoice access denied - User does not own this order');
      return res.status(403).json({ error: 'Not authorized to view this order' });
    }

    // Create PDF document
    const doc = new PDFDocument({
      size: 'A4',
      margin: 50
    });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="WISHU-Invoice-${order.orderNumber}.pdf"`);

    // Pipe PDF to response
    doc.pipe(res);

    // Add content to PDF
    generateInvoicePDF(doc, order);

    // Finalize PDF
    doc.end();

  } catch (error) {
    console.error('Invoice generation error:', error);
    res.status(500).json({ error: 'Failed to generate invoice' });
  }
});

// Function to generate invoice PDF
function generateInvoicePDF(doc, order) {
  // Set up colors
  const primaryColor = '#0d8bff';
  const accentColor = '#fbb034';
  const textColor = '#333333';
  const lightGray = '#666666';
  const borderColor = '#e0e0e0';

  // Header with WISHU branding
  doc.rect(0, 0, 595, 120)
     .fill(primaryColor);
  
  doc.fontSize(32)
     .font('Helvetica-Bold')
     .fillColor('white')
     .text('WISHU', 50, 30)
     .fontSize(14)
     .font('Helvetica')
     .text('Your Lifestyle, Your Choice', 50, 70)
     .fontSize(12)
     .text('E-commerce Platform', 50, 90);

  // Invoice title
  doc.fontSize(24)
     .font('Helvetica-Bold')
     .fillColor(textColor)
     .text('INVOICE', 50, 150);

  // Invoice details section
  const detailsY = 180;
  doc.fontSize(10)
     .font('Helvetica-Bold')
     .fillColor(textColor)
     .text('Invoice Details:', 50, detailsY)
     .font('Helvetica')
     .fillColor(lightGray)
     .text(`Order Number: ${order.orderNumber}`, 50, detailsY + 15)
     .text(`Date: ${order.createdAt.toLocaleDateString('en-IN', { 
       year: 'numeric', 
       month: 'long', 
       day: 'numeric' 
     })}`, 50, detailsY + 30)
     .text(`Payment Method: ${order.paymentMethod}`, 50, detailsY + 45)
     .text(`Status: ${order.orderStatus}`, 50, detailsY + 60);

  // Customer details section
  const customerY = detailsY + 90;
  doc.fontSize(10)
     .font('Helvetica-Bold')
     .fillColor(textColor)
     .text('Bill To:', 50, customerY)
     .font('Helvetica')
     .fillColor(lightGray)
     .text(order.shippingAddress.fullName, 50, customerY + 15)
     .text(order.shippingAddress.address, 50, customerY + 30)
     .text(`${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.pincode}`, 50, customerY + 45)
     .text(`Phone: ${order.shippingAddress.phone}`, 50, customerY + 60);

  // Items table
  const tableTop = customerY + 90;
  
  // Table header background
  doc.rect(50, tableTop - 10, 495, 25)
     .fill(primaryColor);
  
  // Table header text
  doc.fontSize(11)
     .font('Helvetica-Bold')
     .fillColor('white')
     .text('Item', 60, tableTop)
     .text('Quantity', 300, tableTop)
     .text('Price', 380, tableTop)
     .text('Total', 460, tableTop);

  // Items
  let yPosition = tableTop + 30;
  order.items.forEach((item, index) => {
    const productName = item.product?.name || item.name;
    const quantity = item.quantity;
    const price = item.price;
    const total = price * quantity;

    // Alternate row colors
    if (index % 2 === 0) {
      doc.rect(50, yPosition - 5, 495, 20)
         .fill('#f8f9fa');
    }

    doc.fontSize(10)
       .font('Helvetica')
       .fillColor(textColor)
       .text(productName, 60, yPosition, { width: 230 })
       .text(quantity.toString(), 300, yPosition)
       .text(`₹${price.toLocaleString('en-IN')}`, 380, yPosition)
       .text(`₹${total.toLocaleString('en-IN')}`, 460, yPosition);

    yPosition += 25;
  });

  // Totals section
  const totalsY = yPosition + 20;
  
  // Draw separator line
  doc.strokeColor(borderColor)
     .lineWidth(1)
     .moveTo(50, totalsY)
     .lineTo(545, totalsY)
     .stroke();

  // Totals
  doc.fontSize(12)
     .font('Helvetica-Bold')
     .fillColor(textColor)
     .text('Subtotal:', 380, totalsY + 20)
     .text(`₹${order.subtotal.toLocaleString('en-IN')}`, 460, totalsY + 20)
     .text('Shipping:', 380, totalsY + 40)
     .text(order.shipping === 0 ? 'FREE' : `₹${order.shipping.toLocaleString('en-IN')}`, 460, totalsY + 40);

  // Total with accent color
  doc.fontSize(14)
     .font('Helvetica-Bold')
     .fillColor(accentColor)
     .text('Total:', 380, totalsY + 70)
     .text(`₹${order.total.toLocaleString('en-IN')}`, 460, totalsY + 70);

  // Footer
  const footerY = totalsY + 120;
  doc.fontSize(10)
     .font('Helvetica')
     .fillColor(lightGray)
     .text('Thank you for shopping with WISHU!', 50, footerY)
     .text('For any queries, please contact our customer support.', 50, footerY + 15)
     .text('This is a computer generated invoice.', 50, footerY + 30);

  // Add WISHU logo/icon (simple text-based logo)
  doc.fontSize(16)
     .font('Helvetica-Bold')
     .fillColor(primaryColor)
     .text('W', 50, footerY + 50);
  
  doc.fontSize(8)
     .font('Helvetica')
     .fillColor(lightGray)
     .text('WISHU', 65, footerY + 50);
}

// Test endpoint for order creation
router.post('/test-order', protect, async (req, res) => {
  try {
    console.log('Test order creation started');
    const userId = req.user.userId;
    
    // Get a sample product
    const product = await Product.findOne();
    if (!product) {
      return res.status(400).json({ error: 'No products found in database' });
    }
    
    console.log('Sample product:', product.name, product.price);
    
    // Create test order with sample data
    const testOrder = new Order({
      user: userId,
      items: [{
        product: product._id,
        quantity: 1,
        price: product.price,
        name: product.name,
        image: product.images?.[0] || ''
      }],
      shippingAddress: {
        fullName: 'Test User',
        phone: '1234567890',
        address: '123 Test Street',
        city: 'Test City',
        state: 'Test State',
        pincode: '123456',
        country: 'India'
      },
      subtotal: product.price,
      shipping: 200,
      total: product.price + 200,
      notes: 'Test order',
      paymentMethod: 'Cash on Delivery',
      paymentStatus: 'Unpaid',
      orderStatus: 'Pending'
    });

    console.log('Saving test order...');
    await testOrder.save();
    console.log('Test order saved successfully, ID:', testOrder._id);

    res.status(201).json({
      success: true,
      message: 'Test order created successfully!',
      order: testOrder
    });

  } catch (error) {
    console.error('Test order creation error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      error: 'Failed to create test order', 
      details: error.message, 
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined 
    });
  }
});

// Test route to check orders (for debugging)
router.get('/test-orders', protect, async (req, res) => {
  try {
    const userId = req.user.userId;
    const isAdmin = req.user.isAdmin;
    
    console.log('Test orders route - User ID:', userId, 'Is Admin:', isAdmin);
    
    // Check if user exists
    const user = await mongoose.model('User').findById(userId);
    console.log('User found:', user ? 'Yes' : 'No');
    
    // Count total orders
    const totalOrders = await Order.countDocuments();
    console.log('Total orders in database:', totalOrders);
    
    // Count user orders
    const userOrders = await Order.countDocuments({ user: userId });
    console.log('User orders count:', userOrders);
    
    // Get sample orders
    const sampleOrders = await Order.find().limit(3);
    console.log('Sample orders:', sampleOrders.map(o => ({ 
      id: o._id, 
      user: o.user, 
      orderNumber: o.orderNumber 
    })));
    
    res.json({
      success: true,
      debug: {
        userId,
        isAdmin,
        userExists: !!user,
        totalOrders,
        userOrders,
        sampleOrders: sampleOrders.map(o => ({ 
          id: o._id, 
          user: o.user, 
          orderNumber: o.orderNumber 
        }))
      }
    });
  } catch (error) {
    console.error('Test orders error:', error);
    res.status(500).json({ 
      error: 'Test failed',
      details: error.message 
    });
  }
});

// PUT /api/orders/:id/status - Update order status (admin only)
router.put('/orders/:id/status', protect, async (req, res) => {
  try {
    const userId = req.user.userId;
    const isAdmin = req.user.isAdmin;
    const orderId = req.params.id;
    const { status } = req.body;

    console.log('Status update request - User ID:', userId, 'Order ID:', orderId, 'Is Admin:', isAdmin, 'New Status:', status);

    if (!isAdmin) {
      console.log('Access denied - User is not admin');
      return res.status(403).json({ error: 'Only admins can update order status' });
    }

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ error: 'Invalid order ID' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Update order status
    order.orderStatus = status;
    await order.save();

    console.log(`Order ${orderId} status updated to ${status}`);

    res.json({
      success: true,
      message: 'Order status updated successfully',
      order
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

module.exports = router; 