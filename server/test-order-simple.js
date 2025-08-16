const mongoose = require('mongoose');
const Order = require('./models/Order');
const User = require('./models/User');
const Product = require('./models/Product');
require('dotenv').config();

async function testSimpleOrder() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wishu');
    console.log('✅ Connected to MongoDB');

    // Get a sample user and product
    const user = await User.findOne();
    const product = await Product.findOne();

    if (!user || !product) {
      console.log('❌ Need at least one user and one product');
      return;
    }

    console.log(`🔍 Testing with:`);
    console.log(`   - User: ${user.name} (${user.email})`);
    console.log(`   - Product: ${product.name} (₹${product.price})`);

    // Create a simple order without the pre-save hook
    const simpleOrder = new Order({
      orderNumber: `TEST${Date.now()}`, // Manual order number to avoid pre-save issues
      user: user._id,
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

    console.log('💾 Saving order...');
    await simpleOrder.save();
    console.log('✅ Order saved successfully!');
    console.log(`   - Order ID: ${simpleOrder._id}`);
    console.log(`   - Order Number: ${simpleOrder.orderNumber}`);
    console.log(`   - Total: ₹${simpleOrder.total}`);

    // Clean up
    await Order.findByIdAndDelete(simpleOrder._id);
    console.log('🧹 Test order cleaned up');

    console.log('\n🎉 Simple order test passed!');

  } catch (error) {
    console.error('❌ Test failed:', error);
    console.error('Error details:', error.message);
    if (error.errors) {
      Object.keys(error.errors).forEach(key => {
        console.error(`  ${key}:`, error.errors[key].message);
      });
    }
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

testSimpleOrder(); 