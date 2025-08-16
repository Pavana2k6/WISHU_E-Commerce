const express = require('express');
const router = express.Router();
const adminAuth = require('../middleware/adminAuth');
const { adminLogin, getDashboardStats, adminLogout } = require('../controllers/adminController');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const Offer = require('../models/Offer');
const { upload, deleteFromS3 } = require('../config/s3');

// Admin authentication routes (no middleware needed)
router.post('/login', adminLogin);
router.post('/logout', adminLogout);

// Protected admin routes (require adminAuth middleware)
router.use(adminAuth);

// Dashboard
router.get('/dashboard/stats', getDashboardStats);

// Products Management
router.get('/products', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      data: products
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching products'
    });
  }
});

router.post('/products', upload.array('images', 5), async (req, res) => {
  try {
    const { name, description, price, stock, category } = req.body;

    if (!name || !price || !stock || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Get uploaded image URLs from S3
    const images = req.files ? req.files.map(file => file.location) : [];

    const product = new Product({
      name,
      description,
      price,
      stock,
      category,
      images
    });

    await product.save();

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating product'
    });
  }
});

router.put('/products/:id', upload.array('images', 5), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock, category, existingImages } = req.body;

    // Get uploaded image URLs from S3
    const newImages = req.files ? req.files.map(file => file.location) : [];
    
    // Combine existing and new images
    const existingImagesArray = existingImages ? JSON.parse(existingImages) : [];
    const allImages = [...existingImagesArray, ...newImages];

    const updateData = {
      name,
      description,
      price,
      stock,
      category,
      images: allImages
    };

    const product = await Product.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: product
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating product'
    });
  }
});

router.delete('/products/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Delete images from S3 if they exist
    if (product.images && product.images.length > 0) {
      for (const imageUrl of product.images) {
        // Extract key from S3 URL
        const key = imageUrl.split('.com/')[1];
        if (key) {
          await deleteFromS3(key);
        }
      }
    }

    await Product.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting product'
    });
  }
});

// Orders Management
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('items.product', 'name price images')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: orders
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders'
    });
  }
});

router.put('/orders/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: Pending, Processing, Shipped, Delivered, Cancelled'
      });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    ).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      data: order
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating order status'
    });
  }
});

// Users Management
router.get('/users', async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users'
    });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent admin from deleting themselves
    if (id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user'
    });
  }
});

router.put('/users/:id/role', async (req, res) => {
  try {
    const { id } = req.params;
    const { isAdmin } = req.body;

    // Prevent admin from changing their own role
    if (id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot change your own role'
      });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { isAdmin },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      message: `User role updated successfully. ${user.name} is now ${user.isAdmin ? 'an admin' : 'a regular user'}`,
      data: user
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user role'
    });
  }
});

// Offers Management
router.get('/offers', async (req, res) => {
  try {
    const offers = await Offer.find()
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: offers
    });
  } catch (error) {
    console.error('Get offers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching offers'
    });
  }
});

router.post('/offers', async (req, res) => {
  try {
    const {
      name,
      description,
      type,
      value,
      minPurchaseAmount,
      maxDiscountAmount,
      code,
      startDate,
      endDate,
      usageLimit,
      applicableCategories,
      isFirstTimeUserOnly,
      isNewUserOnly
    } = req.body;

    if (!name || !description || !type || !value || !code || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    const offer = new Offer({
      name,
      description,
      type,
      value,
      minPurchaseAmount: minPurchaseAmount || 0,
      maxDiscountAmount,
      code: code.toUpperCase(),
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      usageLimit: usageLimit || 1000,
      applicableCategories: applicableCategories || [],
      isFirstTimeUserOnly: isFirstTimeUserOnly || false,
      isNewUserOnly: isNewUserOnly || false,
      createdBy: req.user._id
    });

    await offer.save();

    res.status(201).json({
      success: true,
      message: 'Offer created successfully',
      data: offer
    });
  } catch (error) {
    console.error('Create offer error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating offer'
    });
  }
});

router.put('/offers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Convert dates if provided
    if (updateData.startDate) {
      updateData.startDate = new Date(updateData.startDate);
    }
    if (updateData.endDate) {
      updateData.endDate = new Date(updateData.endDate);
    }
    if (updateData.code) {
      updateData.code = updateData.code.toUpperCase();
    }

    const offer = await Offer.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name');

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Offer updated successfully',
      data: offer
    });
  } catch (error) {
    console.error('Update offer error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating offer'
    });
  }
});

router.delete('/offers/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const offer = await Offer.findByIdAndDelete(id);

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Offer deleted successfully'
    });
  } catch (error) {
    console.error('Delete offer error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting offer'
    });
  }
});

// Seed products from assets folder
router.post('/seed-products-from-assets', async (req, res) => {
  try {
    const seedProductsFromAssets = require('../seedProductsFromAssets');
    
    // Run the seeding function
    await seedProductsFromAssets();
    
    res.json({
      success: true,
      message: 'Products seeded successfully from assets folder'
    });
  } catch (error) {
    console.error('Error seeding products:', error);
    res.status(500).json({
      success: false,
      message: 'Error seeding products from assets folder'
    });
  }
});

module.exports = router; 