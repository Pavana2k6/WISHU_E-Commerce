const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Product = require('./models/Product');
const { connectDB } = require('./config/database');

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();
    
    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    
    // Create admin user
    const admin = new User({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'admin123',
      isAdmin: true
    });
    await admin.save();
    
    // Create regular user
    const user = new User({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      isAdmin: false
    });
    await user.save();
    
    // Create sample products
    const products = [
      {
        name: 'Wireless Headphones',
        description: 'High-quality wireless headphones',
        price: 99.99,
        images: ['https://via.placeholder.com/400x400?text=Headphones'],
        category: 'Electronics',
        brand: 'TechAudio',
        stock: 50,
        seller: admin._id
      },
      {
        name: 'Smart Watch',
        description: 'Fitness tracking smartwatch',
        price: 199.99,
        images: ['https://via.placeholder.com/400x400?text=Smart+Watch'],
        category: 'Electronics',
        brand: 'FitTech',
        stock: 30,
        seller: admin._id
      },
      {
        name: 'Coffee Maker',
        description: 'Programmable coffee maker',
        price: 89.99,
        images: ['https://via.placeholder.com/400x400?text=Coffee+Maker'],
        category: 'Home & Garden',
        brand: 'BrewMaster',
        stock: 25,
        seller: admin._id
      }
    ];
    
    for (const productData of products) {
      const product = new Product(productData);
      await product.save();
    }
    
    console.log('✅ Database seeded successfully!');
    console.log('👥 Users created: 2');
    console.log('📦 Products created: 3');
    console.log('🔑 Admin: admin@example.com / admin123');
    console.log('👤 User: john@example.com / password123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding:', error);
    process.exit(1);
  }
};

seedData(); 