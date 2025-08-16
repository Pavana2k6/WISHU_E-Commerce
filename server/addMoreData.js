const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Product = require('./models/Product');
const Offer = require('./models/Offer');
const Order = require('./models/Order');
const Cart = require('./models/Cart');
const { connectDB } = require('./config/database');

dotenv.config();

const addMoreData = async () => {
  try {
    await connectDB();
    
    // Get existing users and products
    const admin = await User.findOne({ email: 'admin@example.com' });
    const user = await User.findOne({ email: 'john@example.com' });
    const products = await Product.find();
    
    if (!admin || !user || products.length === 0) {
      console.log('❌ Please run seed.js first to create users and products');
      process.exit(1);
    }
    
    // Create offers
    console.log('🎁 Creating offers...');
    const offers = [
      {
        name: 'New Customer Discount',
        description: 'Get 20% off your first purchase',
        type: 'percentage',
        value: 20,
        minPurchaseAmount: 50,
        maxDiscountAmount: 100,
        code: 'NEWCUSTOMER20',
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        usageLimit: 1000,
        isFirstTimeUserOnly: true,
        createdBy: admin._id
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
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        usageLimit: 500,
        applicableCategories: ['Electronics'],
        createdBy: admin._id
      }
    ];
    
    for (const offerData of offers) {
      const offer = new Offer(offerData);
      await offer.save();
      console.log(`✅ Created offer: ${offer.name}`);
    }
    
    // Create sample order
    console.log('📋 Creating sample order...');
    const order = new Order({
      orderNumber: Order.generateOrderNumber(),
      user: user._id,
      items: [
        {
          product: products[0]._id,
          name: products[0].name,
          price: products[0].price,
          quantity: 1,
          image: products[0].images[0],
          sku: products[0].sku
        }
      ],
      shippingAddress: {
        firstName: 'John',
        lastName: 'Doe',
        address: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'United States',
        phone: '555-123-4567'
      },
      billingAddress: {
        firstName: 'John',
        lastName: 'Doe',
        address: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'United States',
        phone: '555-123-4567'
      },
      subtotal: products[0].price,
      tax: 8.99,
      shippingCost: 9.99,
      discount: 0,
      total: products[0].price + 8.99 + 9.99,
      paymentMethod: 'credit_card',
      paymentStatus: 'completed',
      orderStatus: 'delivered'
    });
    
    await order.save();
    console.log(`✅ Created order: ${order.orderNumber}`);
    
    // Create sample cart
    console.log('🛒 Creating sample cart...');
    const cart = new Cart({
      user: user._id,
      items: [
        {
          product: products[1]._id,
          quantity: 1,
          price: products[1].price
        }
      ]
    });
    
    await cart.save();
    console.log(`✅ Created cart for user: ${user.name}`);
    
    console.log('\n🎉 Additional data added successfully!');
    console.log('📊 Summary:');
    console.log('   🎁 Offers: 2');
    console.log('   📋 Orders: 1');
    console.log('   🛒 Carts: 1');
    
    console.log('\n🎁 Offer Codes:');
    console.log('   NEWCUSTOMER20 - 20% off for new customers');
    console.log('   ELECTRONICS15 - 15% off electronics');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error adding data:', error);
    process.exit(1);
  }
};

addMoreData(); 