const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Product = require('./models/Product');
const { connectDB } = require('./config/database');

dotenv.config();

const seedAllProducts = async () => {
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
    
    // All products from Products.jsx
    const products = [
      {
        name: 'Wireless AirPods Pro',
        description: 'Premium wireless earbuds with active noise cancellation and spatial audio',
        price: 249.99,
        images: ['/src/assets/airpods.jpg'],
        category: 'Electronics',
        brand: 'Apple',
        stock: 100,
        seller: admin._id
      },
      {
        name: 'Smart Watch Series 7',
        description: 'Advanced smartwatch with health monitoring and fitness tracking features',
        price: 399.99,
        images: ['/src/assets/smart watch.jpg'],
        category: 'Electronics',
        brand: 'Apple',
        stock: 75,
        seller: admin._id
      },
      {
        name: 'Cropped Polo Shirt',
        description: 'Stylish and comfortable cropped polo shirt perfect for casual wear',
        price: 45.99,
        images: ['/src/assets/cropped polo.jpg'],
        category: 'Clothing',
        brand: 'Fashion Brand',
        stock: 200,
        seller: admin._id
      },
      {
        name: 'Premium Coffee Maker',
        description: 'High-quality coffee maker with programmable settings and thermal carafe',
        price: 189.99,
        images: ['/src/assets/coffee maker.jpg'],
        category: 'Home & Garden',
        brand: 'BrewMaster',
        stock: 50,
        seller: admin._id
      },
      {
        name: 'Stylish Tote Bags',
        description: 'Elegant and spacious tote bags perfect for everyday use',
        price: 35.99,
        images: ['/src/assets/tote bags.jpg'],
        category: 'Other',
        brand: 'StyleCo',
        stock: 150,
        seller: admin._id
      },
      {
        name: 'Bluetooth Headphones',
        description: 'Wireless over-ear headphones with premium sound quality',
        price: 129.99,
        images: ['/src/assets/headphones.jpg'],
        category: 'Electronics',
        brand: 'AudioTech',
        stock: 80,
        seller: admin._id
      },
      {
        name: 'Cozy Cardigan',
        description: 'Soft and warm cardigan perfect for chilly weather',
        price: 65.99,
        images: ['/src/assets/cardigan.jpg'],
        category: 'Clothing',
        brand: 'CozyWear',
        stock: 120,
        seller: admin._id
      },
      {
        name: 'Striped Sweater',
        description: 'Classic striped sweater with modern fit and comfortable fabric',
        price: 55.99,
        images: ['/src/assets/stripped sweater.jpg'],
        category: 'Clothing',
        brand: 'ClassicStyle',
        stock: 90,
        seller: admin._id
      },
      {
        name: 'Polaroid Camera',
        description: 'Vintage-style instant camera for capturing memories instantly',
        price: 89.99,
        images: ['/src/assets/polaroid.jpg'],
        category: 'Electronics',
        brand: 'Polaroid',
        stock: 60,
        seller: admin._id
      },
      {
        name: 'Instax Mini Camera',
        description: 'Compact instant camera with cute design and easy-to-use features',
        price: 79.99,
        images: ['/src/assets/instax.jpg'],
        category: 'Electronics',
        brand: 'Fujifilm',
        stock: 70,
        seller: admin._id
      },
      {
        name: 'Makeup Organizer',
        description: 'Practical makeup organizer with multiple compartments',
        price: 29.99,
        images: ['/src/assets/makeup organiser.jpg'],
        category: 'Beauty',
        brand: 'BeautyOrg',
        stock: 200,
        seller: admin._id
      },
      {
        name: 'Pinterest Wallet',
        description: 'Trendy wallet inspired by Pinterest aesthetics',
        price: 42.99,
        images: ['/src/assets/pinteresty wallet.jpg'],
        category: 'Other',
        brand: 'TrendyAcc',
        stock: 100,
        seller: admin._id
      },
      {
        name: 'Cute Wallet',
        description: 'Adorable wallet with cute design and practical storage',
        price: 38.99,
        images: ['/src/assets/cute wallet.jpg'],
        category: 'Other',
        brand: 'CuteStyle',
        stock: 120,
        seller: admin._id
      },
      {
        name: 'Capsule Umbrella',
        description: 'Compact and portable umbrella that fits in any bag',
        price: 25.99,
        images: ['/src/assets/capsule umbrella.jpg'],
        category: 'Other',
        brand: 'TravelEss',
        stock: 300,
        seller: admin._id
      },
      {
        name: 'Hand Fan',
        description: 'Elegant hand fan for cooling down in style',
        price: 15.99,
        images: ['/src/assets/hand fan.jpg'],
        category: 'Other',
        brand: 'CoolStyle',
        stock: 250,
        seller: admin._id
      },
      {
        name: 'Chic Watch',
        description: 'Fashionable watch with elegant design and reliable movement',
        price: 159.99,
        images: ['/src/assets/chic watch.jpg'],
        category: 'Other',
        brand: 'ChicTime',
        stock: 80,
        seller: admin._id
      },
      {
        name: 'Gold Watch',
        description: 'Luxurious gold watch with premium materials and craftsmanship',
        price: 299.99,
        images: ['/src/assets/gold watch.jpg'],
        category: 'Other',
        brand: 'LuxuryTime',
        stock: 40,
        seller: admin._id
      },
      {
        name: 'Casio Watch',
        description: 'Classic Casio watch with durable design and multiple functions',
        price: 89.99,
        images: ['/src/assets/casio.jpg'],
        category: 'Other',
        brand: 'Casio',
        stock: 100,
        seller: admin._id
      },
      {
        name: 'Vintage Watch Combo',
        description: 'Set of vintage-style watches with retro appeal',
        price: 199.99,
        images: ['/src/assets/vintage watch combo.jpg'],
        category: 'Other',
        brand: 'VintageTime',
        stock: 60,
        seller: admin._id
      },
      {
        name: 'Coffee Maker Deluxe',
        description: 'Deluxe coffee maker with advanced brewing technology',
        price: 149.99,
        images: ['/src/assets/coffee maker.jpg'],
        category: 'Home & Garden',
        brand: 'BrewMaster',
        stock: 45,
        seller: admin._id
      },
      {
        name: 'Wireless Earphones',
        description: 'Compact wireless earphones with excellent sound quality',
        price: 79.99,
        images: ['/src/assets/earphone.jpg'],
        category: 'Electronics',
        brand: 'AudioTech',
        stock: 120,
        seller: admin._id
      }
    ];
    
    for (const productData of products) {
      const product = new Product(productData);
      await product.save();
    }
    
    console.log('✅ Database seeded successfully with all products!');
    console.log('👥 Users created: 2');
    console.log('📦 Products created: 21');
    console.log('🔑 Admin: admin@example.com / admin123');
    console.log('👤 User: john@example.com / password123');
    console.log('📊 Categories: Electronics, Clothing, Home & Garden, Beauty, Other');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding:', error);
    process.exit(1);
  }
};

seedAllProducts(); 