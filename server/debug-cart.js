const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');
require('dotenv').config();

async function debugCart() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wishu');
    console.log('✅ Connected to MongoDB');

    // Get a user with cart
    const user = await User.findOne().populate('cart.product');
    
    if (!user) {
      console.log('❌ No users found');
      return;
    }

    console.log(`🔍 User: ${user.name} (${user.email})`);
    console.log(`📦 Cart items: ${user.cart.length}`);

    if (user.cart.length === 0) {
      console.log('🛒 Cart is empty');
      return;
    }

    // Check each cart item
    user.cart.forEach((item, index) => {
      console.log(`\n📦 Item ${index + 1}:`);
      console.log(`   - Product ID: ${item.product?._id || 'MISSING'}`);
      console.log(`   - Product Name: ${item.product?.name || 'MISSING'}`);
      console.log(`   - Product Price: ${item.product?.price || 'MISSING'}`);
      console.log(`   - Quantity: ${item.quantity}`);
      console.log(`   - Product populated: ${!!item.product}`);
      
      if (item.product) {
        console.log(`   - Product valid: ${!!item.product._id && !!item.product.name && typeof item.product.price === 'number'}`);
      }
    });

    // Test cart validation
    console.log('\n🧪 Testing cart validation...');
    const subtotal = user.cart.reduce((sum, item) => {
      if (!item || !item.product || typeof item.product.price !== 'number') {
        console.error('❌ Invalid cart item:', item);
        return sum;
      }
      return sum + (item.product.price * item.quantity);
    }, 0);

    console.log(`✅ Cart validation passed. Subtotal: ₹${subtotal}`);

  } catch (error) {
    console.error('❌ Debug failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

debugCart(); 