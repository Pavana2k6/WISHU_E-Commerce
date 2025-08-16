#!/usr/bin/env node

const seedProductsFromAssets = require('./seedProductsFromAssets');

console.log('🚀 Starting product seeding from assets folder...');
console.log('📁 This will process all images in client/src/assets/');
console.log('💰 Products will be priced in Indian Rupees (₹)');
console.log('📦 Categories: Clothing, Electronics, Home & Garden, Beauty, Books, Sports, Accessories');
console.log('');

// Run the seeding process
seedProductsFromAssets()
  .then(() => {
    console.log('');
    console.log('🎉 Product seeding completed successfully!');
    console.log('🌐 You can now view the products in your admin dashboard or frontend.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('');
    console.error('❌ Product seeding failed:', error.message);
    console.error('💡 Make sure:');
    console.error('   1. MongoDB is running');
    console.error('   2. You have an admin user in the database');
    console.error('   3. Your .env file has the correct MONGODB_URI');
    console.error('   4. Assets folder exists at client/src/assets/');
    process.exit(1);
  }); 