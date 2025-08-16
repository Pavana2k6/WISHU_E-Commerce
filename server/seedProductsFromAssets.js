const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const Product = require('./models/Product');
const User = require('./models/User');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

// S3 Configuration
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// Product categorization and pricing logic
const getProductInfo = (filename) => {
  const name = filename.replace(/\.(jpg|jpeg|png|gif)$/i, '').replace(/\s+/g, ' ');
  
  // Define product categories and pricing
  const productCategories = {
    // Clothing
    'clothing': {
      keywords: ['shirt', 'pants', 'jeans', 'kurta', 'lehenga', 'anarkali', 'blouse', 'skirt', 'sweater', 'cardigan', 'vest', 'coat', 'trench', 'scarf', 'polo', 'overcoat', 'fitted', 'wideleg', 'maxi', 'split hem', 'wool blend'],
      price: 899,
      originalPrice: 1299,
      category: 'Clothing'
    },
    // Footwear
    'footwear': {
      keywords: ['shoes', 'boots', 'heels', 'flats', 'loafers', 'nike', 'chanel', 'comfy heels', 'women shoes', 'women boots', 'women neutral loafers'],
      price: 1499,
      originalPrice: 1999,
      category: 'Clothing'
    },
    // Electronics
    'electronics': {
      keywords: ['earphone', 'headphone', 'airpods', 'watch', 'smart watch', 'casio', 'chic watch', 'gold watch', 'vintage watch', 'instax', 'polaroid'],
      price: 2499,
      originalPrice: 3499,
      category: 'Electronics'
    },
    // Home & Garden
    'home': {
      keywords: ['lamp', 'plant', 'cactus', 'jade', 'anthurium', 'elephant ear', 'artificial', 'crystal tree', 'peony light', 'standing', 'bedside', 'mirror', 'shelf', 'asymmetric', 'plant holders', 'cushion', 'bean bags', 'gaming chair', 'basket ball', 'mini basket ball', 'clock', 'wall clock', 'resin'],
      price: 1299,
      originalPrice: 1799,
      category: 'Home & Garden'
    },
    // Accessories
    'accessories': {
      keywords: ['necklace', 'bracelet', 'pendent', 'cuff', 'fish hook', 'logan', 'stainless steel', 'infinity', 'lightnening bolt', 'black dot', 'black onyx', 'trident', 'wallet', 'pinteresty', 'cute wallet', 'tote bags', 'umbrella', 'capsule', 'hand fan'],
      price: 699,
      originalPrice: 999,
      category: 'Clothing'
    },
    // Beauty
    'beauty': {
      keywords: ['sunscreen', 'skincare', 'beauty', 'bliss', 'organic', 'makeup', 'organiser', 'sun stick', 'renew'],
      price: 799,
      originalPrice: 1199,
      category: 'Beauty'
    },
    // Books
    'books': {
      keywords: ['book', 'muruga', 'vishunu', 'bhagavad', 'ramayana', 'mahagatha', 'universe', 'ego', 'shut', 'overthimkimg', 'mindset', 'lives', 'loved', 'buy yourself', 'match me', 'curfew', 'ted', 'talk', 'kaizen', 'atomic habit', 'being alone', 'good lives', 'how to talk', 'keep it shut', 'once upon', 'to the man'],
      price: 399,
      originalPrice: 599,
      category: 'Books'
    },
    // Sports
    'sports': {
      keywords: ['knee pads', 'basket ball', 'mini basket ball'],
      price: 899,
      originalPrice: 1299,
      category: 'Sports'
    }
  };

  // Determine category and pricing
  const lowerName = name.toLowerCase();
  for (const [category, config] of Object.entries(productCategories)) {
    if (config.keywords.some(keyword => lowerName.includes(keyword))) {
      return {
        name: name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
        description: `High-quality ${config.category.toLowerCase()} product. Premium ${config.category.toLowerCase()} with excellent craftsmanship and durability.`,
        price: config.price,
        originalPrice: config.originalPrice,
        category: config.category,
        brand: getBrandFromName(name)
      };
    }
  }

  // Default category for unmatched products
  return {
    name: name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
    description: `Premium quality product with excellent craftsmanship and durability.`,
    price: 799,
    originalPrice: 1199,
    category: 'Other',
    brand: getBrandFromName(name)
  };
};

// Extract brand from product name
const getBrandFromName = (name) => {
  const brands = ['Nike', 'Chanel', 'Casio', 'Apple', 'Samsung', 'Sony', 'Bose'];
  const lowerName = name.toLowerCase();
  
  for (const brand of brands) {
    if (lowerName.includes(brand.toLowerCase())) {
      return brand;
    }
  }
  
  return 'WISHU';
};

// Upload image to S3
const uploadToS3 = async (filePath, fileName) => {
  try {
    const fileContent = fs.readFileSync(filePath);
    const key = `products/${fileName}`;
    
    const uploadParams = {
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: key,
      Body: fileContent,
      ContentType: 'image/jpeg',
      ACL: 'public-read'
    };

    await s3Client.send(new PutObjectCommand(uploadParams));
    
    return `${process.env.AWS_S3_BASE_URL}${key}`;
  } catch (error) {
    console.error(`Error uploading ${fileName} to S3:`, error);
    // Fallback to local path if S3 fails
    return `/uploads/${fileName}`;
  }
};

// Main seeding function
const seedProductsFromAssets = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce');
    console.log('✅ Connected to MongoDB');

    // Get admin user for seller field
    const adminUser = await User.findOne({ isAdmin: true });
    if (!adminUser) {
      console.error('❌ No admin user found. Please create an admin user first.');
      process.exit(1);
    }

    // Assets folder path
    const assetsPath = path.join(__dirname, '../client/src/assets');
    
    // Check if assets folder exists
    if (!fs.existsSync(assetsPath)) {
      console.error('❌ Assets folder not found:', assetsPath);
      process.exit(1);
    }

    // Get all image files
    const imageFiles = fs.readdirSync(assetsPath)
      .filter(file => /\.(jpg|jpeg|png|gif)$/i.test(file))
      .filter(file => !['logo.png', 'react.svg'].includes(file)); // Exclude logo and react files

    console.log(`📁 Found ${imageFiles.length} image files in assets folder`);

    let successCount = 0;
    let skipCount = 0;
    let errorCount = 0;

    for (const fileName of imageFiles) {
      try {
        // Get product information
        const productInfo = getProductInfo(fileName);
        
        // Use direct asset path for images
        const imageUrl = `/src/assets/${fileName}`;
        
        // Upsert product (update if exists, insert if not)
        const updated = await Product.findOneAndUpdate(
          { name: { $regex: new RegExp(productInfo.name, 'i') } },
          {
            name: productInfo.name,
            description: productInfo.description,
            price: productInfo.price,
            originalPrice: productInfo.originalPrice,
            category: productInfo.category,
            images: [imageUrl],
            stock: Math.floor(Math.random() * 50) + 10,
            ratings: {
              average: parseFloat((Math.random() * 2 + 3).toFixed(1)), // 3.0 to 5.0
              count: Math.floor(Math.random() * 1000) + 50
            },
            isActive: true,
            seller: adminUser._id
          },
          { upsert: true, new: true }
        );
        
        console.log(`✅ Upserted product: ${productInfo.name} (₹${productInfo.price.toLocaleString('en-IN')})`);
      } catch (error) {
        console.error(`❌ Error upserting ${fileName}:`, error.message);
      }
    }

    console.log('\n📊 Seeding Summary:');
    console.log(`✅ Successfully created: ${successCount} products`);
    console.log(`⏭️  Skipped (already exists): ${skipCount} products`);
    console.log(`❌ Errors: ${errorCount} products`);
    console.log(`📦 Total products in database: ${await Product.countDocuments()}`);

    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

// Run the seeding function
if (require.main === module) {
  seedProductsFromAssets();
}

module.exports = seedProductsFromAssets; 