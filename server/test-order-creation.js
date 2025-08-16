const mongoose = require('mongoose');
const Order = require('./models/Order');
const User = require('./models/User');
const Product = require('./models/Product');
require('dotenv').config();

async function testOrderCreation() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wishu');
    console.log('✅ Connected to MongoDB');

    // Check if we have users and products
    const userCount = await User.countDocuments();
    const productCount = await Product.countDocuments();
    
    console.log(`📊 Database Stats:`);
    console.log(`   - Users: ${userCount}`);
    console.log(`   - Products: ${productCount}`);
    console.log(`   - Orders: ${await Order.countDocuments()}`);

    if (userCount === 0) {
      console.log('❌ No users found. Please create a user first.');
      return;
    }

    if (productCount === 0) {
      console.log('❌ No products found. Please add products first.');
      return;
    }

    // Get a sample user and product
    const user = await User.findOne();
    const product = await Product.findOne();

    console.log(`\n🔍 Sample Data:`);
    console.log(`   - User: ${user.name} (${user.email})`);
    console.log(`   - Product: ${product.name} (₹${product.price})`);

    // Test order creation
    console.log('\n🧪 Testing Order Creation...');
    
    const testOrder = new Order({
      user: user._id,
      items: [{
        product: product._id,
        quantity: 2,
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
      subtotal: product.price * 2,
      shipping: 200,
      total: (product.price * 2) + 200,
      notes: 'Test order',
      paymentMethod: 'Cash on Delivery',
      paymentStatus: 'Unpaid',
      orderStatus: 'Pending'
    });

    await testOrder.save();
    console.log('✅ Test order created successfully!');
    console.log(`   - Total: ₹${testOrder.total}`);

    // Clean up test order
    await Order.findByIdAndDelete(testOrder._id);
    console.log('🧹 Test order cleaned up');

    console.log('\n🎉 Order creation test completed successfully!');
    console.log('   The backend is ready to handle orders.');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

testOrderCreation(); 