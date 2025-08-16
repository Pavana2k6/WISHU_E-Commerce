const mongoose = require('mongoose');
const Order = require('./models/Order');
const User = require('./models/User');
require('dotenv').config();

async function testOrdersSystem() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wishu');
    console.log('Connected to MongoDB');

    // Check total orders
    const totalOrders = await Order.countDocuments();
    console.log(`Total orders in database: ${totalOrders}`);

    if (totalOrders === 0) {
      console.log('No orders found in database');
      return;
    }

    // Get a sample order
    const sampleOrder = await Order.findOne().populate('user').populate('items.product');
    console.log('\nSample Order:');
    console.log('Order ID:', sampleOrder._id);
    console.log('Order Number:', sampleOrder.orderNumber);
    console.log('User:', sampleOrder.user ? sampleOrder.user.name : 'No user');
    console.log('Total:', sampleOrder.total);
    console.log('Items:', sampleOrder.items.length);
    console.log('Status:', sampleOrder.orderStatus);

    // Check user orders
    if (sampleOrder.user) {
      const userOrders = await Order.findByUser(sampleOrder.user._id);
      console.log(`\nOrders for user ${sampleOrder.user.name}: ${userOrders.length}`);
      
      userOrders.forEach((order, index) => {
        console.log(`${index + 1}. ${order.orderNumber} - ₹${order.total} - ${order.orderStatus}`);
      });
    }

    // Test findByUser method
    console.log('\nTesting findByUser method...');
    const allUsers = await User.find().limit(3);
    
    for (const user of allUsers) {
      const userOrders = await Order.findByUser(user._id);
      console.log(`User ${user.name} (${user._id}): ${userOrders.length} orders`);
    }

    console.log('\nOrders system test completed successfully!');

  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

testOrdersSystem(); 