const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Product = require('./models/Product');
const Offer = require('./models/Offer');
const Order = require('./models/Order');
const Cart = require('./models/Cart');
const { connectDB } = require('./config/database');

dotenv.config();

const clearData = async () => {
  try {
    await connectDB();
    await User.deleteMany({});
    await Product.deleteMany({});
    await Offer.deleteMany({});
    await Order.deleteMany({});
    await Cart.deleteMany({});
    console.log('✅ Cleared users, products, offers, orders, and carts collections.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error clearing data:', err);
    process.exit(1);
  }
};

clearData(); 