const mongoose = require('mongoose');
const Product = require('./models/Product');
require('dotenv').config();

const checkProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/wishu');
    console.log('✅ Connected to MongoDB');
    
    const count = await Product.countDocuments();
    console.log(`📦 Total products in database: ${count}`);
    
    const categories = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    
    console.log('\n📊 Products by category:');
    categories.forEach(cat => {
      console.log(`  ${cat._id}: ${cat.count}`);
    });
    
    // Show some sample products with prices
    const sampleProducts = await Product.find().limit(5).select('name price category');
    console.log('\n💰 Sample products with prices:');
    sampleProducts.forEach(product => {
      console.log(`  ${product.name}: ₹${product.price.toLocaleString('en-IN')} (${product.category})`);
    });
    
    await mongoose.disconnect();
    console.log('\n✅ Disconnected from MongoDB');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

checkProducts(); 