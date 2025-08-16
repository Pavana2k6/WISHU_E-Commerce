const mongoose = require('mongoose');
const Order = require('./models/Order');
require('dotenv').config();

async function checkOrders() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wishu');
    console.log('✅ Connected to MongoDB');

    // Check total orders
    const totalOrders = await Order.countDocuments();
    console.log(`📊 Total orders in database: ${totalOrders}`);

    if (totalOrders > 0) {
      // Get a few sample orders
      const sampleOrders = await Order.find().limit(5).sort({ createdAt: -1 });
      console.log('\n📋 Sample orders:');
      sampleOrders.forEach((order, index) => {
        console.log(`\n${index + 1}. Order ID: ${order._id}`);
        console.log(`   Order Number: ${order.orderNumber}`);
        console.log(`   User: ${order.user}`);
        console.log(`   Total: ₹${order.total}`);
        console.log(`   Created: ${order.createdAt}`);
        console.log(`   Status: ${order.orderStatus}`);
      });
    }

    // Check for duplicate order numbers
    const orderNumbers = await Order.distinct('orderNumber');
    console.log(`\n🔍 Unique order numbers: ${orderNumbers.length}`);
    console.log(`📊 Total orders: ${totalOrders}`);
    
    if (orderNumbers.length !== totalOrders) {
      console.log('⚠️  WARNING: Duplicate order numbers detected!');
    } else {
      console.log('✅ All order numbers are unique');
    }

  } catch (error) {
    console.error('❌ Check failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

checkOrders(); 