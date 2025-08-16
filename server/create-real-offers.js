const mongoose = require('mongoose');
const Offer = require('./models/Offer');
const User = require('./models/User');
require('dotenv').config();

async function createRealOffers() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wishu');
    console.log('Connected to MongoDB');

    // Get admin user for creating offers
    const adminUser = await User.findOne({ isAdmin: true });
    if (!adminUser) {
      console.log('No admin user found. Creating offers with system user...');
    }

    // Remove any existing test offers
    console.log('Removing existing offers...');
    await Offer.deleteMany({});
    console.log('Existing offers removed.');

    // Create real offers
    const offers = [
      {
        name: "New Customer Welcome",
        description: "Get 15% off on your first order! Perfect for new customers to explore our products.",
        type: "percentage",
        value: 15,
        minPurchaseAmount: 1000,
        maxDiscountAmount: 500,
        code: "WELCOME15",
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        isActive: true,
        usageLimit: 500,
        isFirstTimeUserOnly: true,
        createdBy: adminUser?._id || new mongoose.Types.ObjectId()
      },
      {
        name: "Electronics Bonanza",
        description: "Save ₹500 on all electronics! From smartphones to laptops, get amazing deals.",
        type: "fixed",
        value: 500,
        minPurchaseAmount: 2000,
        maxDiscountAmount: 500,
        code: "TECH500",
        startDate: new Date(),
        endDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
        isActive: true,
        usageLimit: 200,
        applicableCategories: ['Electronics'],
        createdBy: adminUser?._id || new mongoose.Types.ObjectId()
      },
      {
        name: "Fashion Forward",
        description: "Get 20% off on all clothing and fashion items! Look great, pay less.",
        type: "percentage",
        value: 20,
        minPurchaseAmount: 1500,
        maxDiscountAmount: 1000,
        code: "FASHION20",
        startDate: new Date(),
        endDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // 20 days from now
        isActive: true,
        usageLimit: 300,
        applicableCategories: ['Clothing'],
        createdBy: adminUser?._id || new mongoose.Types.ObjectId()
      },
      {
        name: "Book Lovers Special",
        description: "Buy 2 books, get 1 free! Perfect for bookworms and knowledge seekers.",
        type: "buy_one_get_one",
        value: 0,
        minPurchaseAmount: 500,
        code: "BOOKS2FOR1",
        startDate: new Date(),
        endDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000), // 25 days from now
        isActive: true,
        usageLimit: 150,
        applicableCategories: ['Books'],
        createdBy: adminUser?._id || new mongoose.Types.ObjectId()
      },
      {
        name: "Free Shipping Weekend",
        description: "Free shipping on all orders this weekend! No minimum purchase required.",
        type: "free_shipping",
        value: 0,
        minPurchaseAmount: 0,
        code: "FREESHIP",
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        isActive: true,
        usageLimit: 1000,
        createdBy: adminUser?._id || new mongoose.Types.ObjectId()
      },
      {
        name: "Home & Garden Sale",
        description: "Transform your space with 25% off on all home and garden products!",
        type: "percentage",
        value: 25,
        minPurchaseAmount: 2000,
        maxDiscountAmount: 1500,
        code: "HOME25",
        startDate: new Date(),
        endDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000), // 18 days from now
        isActive: true,
        usageLimit: 250,
        applicableCategories: ['Home & Garden'],
        createdBy: adminUser?._id || new mongoose.Types.ObjectId()
      },
      {
        name: "Beauty Boost",
        description: "Get ₹300 off on all beauty products! Pamper yourself with amazing deals.",
        type: "fixed",
        value: 300,
        minPurchaseAmount: 1000,
        maxDiscountAmount: 300,
        code: "BEAUTY300",
        startDate: new Date(),
        endDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000), // 12 days from now
        isActive: true,
        usageLimit: 200,
        applicableCategories: ['Beauty'],
        createdBy: adminUser?._id || new mongoose.Types.ObjectId()
      },
      {
        name: "Sports Enthusiast",
        description: "Get 15% off on all sports equipment! Stay active and healthy.",
        type: "percentage",
        value: 15,
        minPurchaseAmount: 800,
        maxDiscountAmount: 400,
        code: "SPORTS15",
        startDate: new Date(),
        endDate: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000), // 22 days from now
        isActive: true,
        usageLimit: 180,
        applicableCategories: ['Sports'],
        createdBy: adminUser?._id || new mongoose.Types.ObjectId()
      }
    ];

    // Insert offers
    console.log('Creating new offers...');
    const createdOffers = await Offer.insertMany(offers);
    
    console.log(`✅ Successfully created ${createdOffers.length} offers:`);
    createdOffers.forEach((offer, index) => {
      console.log(`${index + 1}. ${offer.name} - Code: ${offer.code}`);
      console.log(`   Type: ${offer.type}, Value: ${offer.value}${offer.type === 'percentage' ? '%' : '₹'}`);
      console.log(`   Valid until: ${offer.endDate.toLocaleDateString()}`);
      console.log('');
    });

    // Verify offers
    const totalOffers = await Offer.countDocuments();
    const activeOffers = await Offer.countDocuments({ isActive: true });
    console.log(`Total offers in database: ${totalOffers}`);
    console.log(`Active offers: ${activeOffers}`);

    console.log('\n✅ Real offers created successfully!');

  } catch (error) {
    console.error('❌ Error creating offers:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

createRealOffers(); 