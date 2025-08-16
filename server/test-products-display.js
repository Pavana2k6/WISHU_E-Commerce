const mongoose = require('mongoose');
const Product = require('./models/Product');
require('dotenv').config();

async function testProductsDisplay() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wishu');
    console.log('Connected to MongoDB');

    // Check total products
    const totalProducts = await Product.countDocuments();
    console.log(`Total products in database: ${totalProducts}`);

    if (totalProducts === 0) {
      console.log('No products found in database');
      return;
    }

    // Check products by isActive status
    const activeProducts = await Product.countDocuments({ isActive: true });
    const inactiveProducts = await Product.countDocuments({ isActive: false });
    console.log(`Active products: ${activeProducts}`);
    console.log(`Inactive products: ${inactiveProducts}`);

    // Get sample products
    const sampleProducts = await Product.find().limit(5);
    console.log('\nSample Products:');
    sampleProducts.forEach((product, index) => {
      console.log(`${index + 1}. ${product.name}`);
      console.log(`   Category: ${product.category}`);
      console.log(`   Price: ₹${product.price}`);
      console.log(`   Active: ${product.isActive}`);
      console.log(`   Stock: ${product.stock}`);
      console.log(`   Images: ${product.images?.length || 0}`);
      console.log('');
    });

    // Test different queries
    console.log('Testing different queries...');
    
    // All products (no filter)
    const allProducts = await Product.find({});
    console.log(`All products (no filter): ${allProducts.length}`);
    
    // Only active products
    const onlyActive = await Product.find({ isActive: true });
    console.log(`Only active products: ${onlyActive.length}`);
    
    // Products by category
    const categories = await Product.distinct('category');
    console.log(`Available categories: ${categories.join(', ')}`);
    
    categories.forEach(async (category) => {
      const count = await Product.countDocuments({ category });
      console.log(`  ${category}: ${count} products`);
    });

    // Test search functionality
    const searchResults = await Product.find({
      $or: [
        { name: { $regex: 'book', $options: 'i' } },
        { description: { $regex: 'book', $options: 'i' } }
      ]
    });
    console.log(`\nSearch results for 'book': ${searchResults.length} products`);

    console.log('\nProducts display test completed successfully!');

  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

testProductsDisplay(); 