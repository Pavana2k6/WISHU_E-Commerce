const mongoose = require('mongoose');
const Order = require('./models/Order');
const User = require('./models/User');
const jwt = require('jsonwebtoken');
require('dotenv').config();

async function testAuthOrders() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wishu');
    console.log('Connected to MongoDB');

    // Check total orders and users
    const totalOrders = await Order.countDocuments();
    const totalUsers = await User.countDocuments();
    console.log(`Total orders: ${totalOrders}, Total users: ${totalUsers}`);

    if (totalOrders === 0) {
      console.log('No orders found in database');
      return;
    }

    // Get a sample order with user
    const sampleOrder = await Order.findOne().populate('user');
    console.log('\nSample Order:');
    console.log('Order ID:', sampleOrder._id);
    console.log('Order Number:', sampleOrder.orderNumber);
    console.log('User ID:', sampleOrder.user._id);
    console.log('User Name:', sampleOrder.user.name);
    console.log('User isAdmin:', sampleOrder.user.isAdmin);

    // Test JWT token generation
    const token = jwt.sign(
      { 
        userId: sampleOrder.user._id,
        name: sampleOrder.user.name,
        email: sampleOrder.user.email,
        isAdmin: sampleOrder.user.isAdmin
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    console.log('\nGenerated JWT token for user:', sampleOrder.user.name);
    console.log('Token payload:', {
      userId: sampleOrder.user._id,
      isAdmin: sampleOrder.user.isAdmin
    });

    // Test findByUser method
    const userOrders = await Order.findByUser(sampleOrder.user._id);
    console.log(`\nOrders for user ${sampleOrder.user.name}: ${userOrders.length}`);

    // Test admin access
    const adminUsers = await User.find({ isAdmin: true });
    console.log(`\nAdmin users: ${adminUsers.length}`);
    adminUsers.forEach(admin => {
      console.log(`- ${admin.name} (${admin.email})`);
    });

    console.log('\nAuth and orders test completed successfully!');

  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

testAuthOrders(); 