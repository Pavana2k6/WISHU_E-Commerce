const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');
require('dotenv').config();

async function testCartWishlist() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to database');

    // Find a test user
    const user = await User.findOne({ email: 'test@example.com' });
    if (!user) {
      console.log('❌ No test user found. Please create a user first.');
      return;
    }

    // Find some products
    const products = await Product.find().limit(3);
    if (products.length === 0) {
      console.log('❌ No products found. Please seed products first.');
      return;
    }

    console.log(`✅ Found user: ${user.name}`);
    console.log(`✅ Found ${products.length} products`);

    // Test cart functionality
    console.log('\n🛒 Testing Cart Functionality:');
    
    // Add items to cart
    for (let i = 0; i < Math.min(2, products.length); i++) {
      const product = products[i];
      const existingItem = user.cart.find(item => item.product.toString() === product._id.toString());
      
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        user.cart.push({ product: product._id, quantity: 1 });
      }
      
      console.log(`   Added ${product.name} to cart`);
    }

    await user.save();
    console.log(`   Cart now has ${user.cart.length} items`);

    // Test wishlist functionality
    console.log('\n💖 Testing Wishlist Functionality:');
    
    // Add items to wishlist
    for (let i = 0; i < Math.min(2, products.length); i++) {
      const product = products[i];
      if (!user.wishlist.includes(product._id)) {
        user.wishlist.push(product._id);
        console.log(`   Added ${product.name} to wishlist`);
      }
    }

    await user.save();
    console.log(`   Wishlist now has ${user.wishlist.length} items`);

    // Populate and display results
    const populatedUser = await User.findById(user._id)
      .populate('cart.product')
      .populate('wishlist');

    console.log('\n📋 Current Cart Items:');
    populatedUser.cart.forEach(item => {
      console.log(`   - ${item.product.name} (Qty: ${item.quantity})`);
    });

    console.log('\n📋 Current Wishlist Items:');
    populatedUser.wishlist.forEach(product => {
      console.log(`   - ${product.name}`);
    });

    console.log('\n✅ Cart and Wishlist test completed successfully!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from database');
  }
}

testCartWishlist(); 