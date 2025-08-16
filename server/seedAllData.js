const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Product = require('./models/Product');
const Offer = require('./models/Offer');
const Order = require('./models/Order');
const Cart = require('./models/Cart');
const { connectDB } = require('./config/database');

dotenv.config();

const seedAllData = async () => {
  try {
    await connectDB();
    await User.deleteMany({});
    await Product.deleteMany({});
    await Offer.deleteMany({});
    await Order.deleteMany({});
    await Cart.deleteMany({});

    // Create users
    const admin = new User({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'admin123',
      isAdmin: true
    });
    await admin.save();
    const user = new User({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      isAdmin: false
    });
    await user.save();

    // Create products
    const product = new Product({
      name: 'Sample Product',
      description: 'A sample product for testing.',
      price: 49.99,
      images: ['https://via.placeholder.com/400x400?text=Sample+Product'],
      category: 'Electronics',
      brand: 'TestBrand',
      stock: 10,
      seller: admin._id
    });
    await product.save();

    // Create offer
    const offer = new Offer({
      name: 'Test Offer',
      description: '10% off for testing.',
      type: 'percentage',
      value: 10,
      minPurchaseAmount: 20,
      maxDiscountAmount: 15,
      code: 'TEST10',
      startDate: new Date(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdBy: admin._id
    });
    await offer.save();

    // Create order
    const order = new Order({
      orderNumber: 'ORD-1001',
      user: user._id,
      items: [{
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: 2,
        image: product.images[0],
        sku: 'SKU-001'
      }],
      shippingAddress: {
        firstName: 'John',
        lastName: 'Doe',
        address: '123 Main St',
        city: 'Metropolis',
        state: 'NY',
        zipCode: '10001',
        country: 'USA',
        phone: '1234567890'
      },
      billingAddress: {
        firstName: 'John',
        lastName: 'Doe',
        address: '123 Main St',
        city: 'Metropolis',
        state: 'NY',
        zipCode: '10001',
        country: 'USA',
        phone: '1234567890'
      },
      subtotal: 99.98,
      tax: 5,
      shippingCost: 0,
      discount: 10,
      total: 94.98,
      appliedOffer: offer._id,
      offerCode: offer.code,
      paymentMethod: 'credit_card',
      paymentStatus: 'completed',
      orderStatus: 'confirmed',
      trackingNumber: 'TRACK123',
      trackingUrl: 'https://track.example.com/TRACK123',
      estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      notes: 'Test order',
      isGift: false,
      statusHistory: [{ status: 'confirmed', timestamp: new Date(), note: 'Order confirmed', updatedBy: admin._id }]
    });
    await order.save();

    // Create cart
    const cart = new Cart({
      user: user._id,
      items: [{ product: product._id, quantity: 1 }]
    });
    await cart.save();

    console.log('✅ Seeded users, products, offers, orders, and carts.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error seeding data:', err);
    process.exit(1);
  }
};

seedAllData(); 