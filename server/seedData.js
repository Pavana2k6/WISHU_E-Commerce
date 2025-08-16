const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Product = require('./models/Product');
const Offer = require('./models/Offer');
const Order = require('./models/Order');
const Cart = require('./models/Cart');
const { connectDB } = require('./config/database');

// Load environment variables
dotenv.config();

const sampleUsers = [
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    isAdmin: true
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'password123',
    isAdmin: false
  },
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'admin123',
    isAdmin: true
  }
];

const sampleProducts = [
  {
    name: 'Wireless Bluetooth Headphones',
    description: 'High-quality wireless headphones with noise cancellation and 30-hour battery life.',
    price: 99.99,
    originalPrice: 129.99,
    images: ['https://via.placeholder.com/400x400?text=Headphones'],
    category: 'Electronics',
    brand: 'TechAudio',
    stock: 50,
    sku: 'WH-001',
    tags: ['wireless', 'bluetooth', 'noise-cancellation'],
    weight: 0.3,
    dimensions: { length: 20, width: 15, height: 8 },
    isFeatured: true
  },
  {
    name: 'Smart Fitness Watch',
    description: 'Advanced fitness tracking watch with heart rate monitor and GPS.',
    price: 199.99,
    originalPrice: 249.99,
    images: ['https://via.placeholder.com/400x400?text=Smart+Watch'],
    category: 'Electronics',
    brand: 'FitTech',
    stock: 30,
    sku: 'SW-002',
    tags: ['fitness', 'smartwatch', 'gps'],
    weight: 0.05,
    dimensions: { length: 4, width: 4, height: 1 },
    isFeatured: true
  },
  {
    name: 'Premium Coffee Maker',
    description: 'Programmable coffee maker with built-in grinder and thermal carafe.',
    price: 89.99,
    originalPrice: 119.99,
    images: ['https://via.placeholder.com/400x400?text=Coffee+Maker'],
    category: 'Home & Garden',
    brand: 'BrewMaster',
    stock: 25,
    sku: 'CM-003',
    tags: ['coffee', 'programmable', 'grinder'],
    weight: 2.5,
    dimensions: { length: 30, width: 20, height: 35 }
  },
  {
    name: 'Wireless Bluetooth Speaker',
    description: 'Portable waterproof speaker with 360-degree sound and 20-hour battery.',
    price: 79.99,
    originalPrice: 99.99,
    images: ['https://via.placeholder.com/400x400?text=Speaker'],
    category: 'Electronics',
    brand: 'SoundWave',
    stock: 40,
    sku: 'SP-004',
    tags: ['portable', 'waterproof', 'bluetooth'],
    weight: 0.8,
    dimensions: { length: 15, width: 15, height: 10 }
  },
  {
    name: 'Running Shoes',
    description: 'Lightweight running shoes with superior cushioning and breathable mesh.',
    price: 129.99,
    originalPrice: 159.99,
    images: ['https://via.placeholder.com/400x400?text=Running+Shoes'],
    category: 'Sports',
    brand: 'RunFast',
    stock: 60,
    sku: 'RS-005',
    tags: ['running', 'lightweight', 'cushioned'],
    weight: 0.3,
    dimensions: { length: 30, width: 12, height: 15 }
  },
  {
    name: 'Laptop Backpack',
    description: 'Water-resistant laptop backpack with multiple compartments and USB charging port.',
    price: 59.99,
    originalPrice: 79.99,
    images: ['https://via.placeholder.com/400x400?text=Backpack'],
    category: 'Clothing',
    brand: 'TravelPro',
    stock: 35,
    sku: 'BP-006',
    tags: ['laptop', 'water-resistant', 'usb-charging'],
    weight: 0.9,
    dimensions: { length: 45, width: 30, height: 15 }
  }
];

const sampleOffers = [
  {
    name: 'New Customer Discount',
    description: 'Get 20% off your first purchase',
    type: 'percentage',
    value: 20,
    minPurchaseAmount: 50,
    maxDiscountAmount: 100,
    code: 'NEWCUSTOMER20',
    startDate: new Date(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    usageLimit: 1000,
    isFirstTimeUserOnly: true
  },
  {
    name: 'Electronics Sale',
    description: '15% off all electronics',
    type: 'percentage',
    value: 15,
    minPurchaseAmount: 100,
    maxDiscountAmount: 200,
    code: 'ELECTRONICS15',
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    usageLimit: 500,
    applicableCategories: ['Electronics']
  },
  {
    name: 'Free Shipping',
    description: 'Free shipping on orders over $75',
    type: 'free_shipping',
    value: 0,
    minPurchaseAmount: 75,
    code: 'FREESHIP75',
    startDate: new Date(),
    endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
    usageLimit: 2000
  }
];

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Connect to database
    await connectDB();
    
    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Product.deleteMany({});
    await Offer.deleteMany({});
    await Order.deleteMany({});
    await Cart.deleteMany({});
    
    // Create users
    console.log('👥 Creating users...');
    const createdUsers = [];
    for (const userData of sampleUsers) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
      console.log(`✅ Created user: ${user.name} (${user.email})`);
    }
    
    // Create products
    console.log('📦 Creating products...');
    const createdProducts = [];
    for (const productData of sampleProducts) {
      const product = new Product({
        ...productData,
        seller: createdUsers[0]._id // Assign to first user as seller
      });
      await product.save();
      createdProducts.push(product);
      console.log(`✅ Created product: ${product.name}`);
    }
    
    // Create offers
    console.log('🎁 Creating offers...');
    const createdOffers = [];
    for (const offerData of sampleOffers) {
      const offer = new Offer({
        ...offerData,
        createdBy: createdUsers[0]._id // Assign to first user as creator
      });
      await offer.save();
      createdOffers.push(offer);
      console.log(`✅ Created offer: ${offer.name}`);
    }
    
    // Create sample orders
    console.log('📋 Creating sample orders...');
    const sampleOrder = new Order({
      orderNumber: Order.generateOrderNumber(),
      user: createdUsers[1]._id, // Jane Smith
      items: [
        {
          product: createdProducts[0]._id,
          name: createdProducts[0].name,
          price: createdProducts[0].price,
          quantity: 2,
          image: createdProducts[0].images[0],
          sku: createdProducts[0].sku
        },
        {
          product: createdProducts[1]._id,
          name: createdProducts[1].name,
          price: createdProducts[1].price,
          quantity: 1,
          image: createdProducts[1].images[0],
          sku: createdProducts[1].sku
        }
      ],
      shippingAddress: {
        firstName: 'Jane',
        lastName: 'Smith',
        address: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'United States',
        phone: '555-123-4567'
      },
      billingAddress: {
        firstName: 'Jane',
        lastName: 'Smith',
        address: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'United States',
        phone: '555-123-4567'
      },
      subtotal: createdProducts[0].price * 2 + createdProducts[1].price,
      tax: 15.99,
      shippingCost: 9.99,
      discount: 0,
      total: createdProducts[0].price * 2 + createdProducts[1].price + 15.99 + 9.99,
      paymentMethod: 'credit_card',
      paymentStatus: 'completed',
      orderStatus: 'delivered'
    });
    
    await sampleOrder.save();
    console.log(`✅ Created sample order: ${sampleOrder.orderNumber}`);
    
    // Create sample cart
    console.log('🛒 Creating sample cart...');
    const sampleCart = new Cart({
      user: createdUsers[1]._id, // Jane Smith
      items: [
        {
          product: createdProducts[2]._id,
          quantity: 1,
          price: createdProducts[2].price
        }
      ]
    });
    
    await sampleCart.save();
    console.log(`✅ Created sample cart for user: ${createdUsers[1].name}`);
    
    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   👥 Users: ${createdUsers.length}`);
    console.log(`   📦 Products: ${createdProducts.length}`);
    console.log(`   🎁 Offers: ${createdOffers.length}`);
    console.log(`   📋 Orders: 1`);
    console.log(`   🛒 Carts: 1`);
    
    console.log('\n🔑 Test Accounts:');
    console.log('   Admin: admin@example.com / admin123');
    console.log('   User: jane@example.com / password123');
    
    console.log('\n🎁 Test Offer Codes:');
    console.log('   NEWCUSTOMER20 - 20% off for new customers');
    console.log('   ELECTRONICS15 - 15% off electronics');
    console.log('   FREESHIP75 - Free shipping over $75');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seeding
seedDatabase(); 