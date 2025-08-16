# WISHU Product Seeding from Assets

This feature automatically creates products in your WISHU e-commerce database using all images from the `client/src/assets/` folder.

## 🚀 Features

- **Automatic Product Creation**: Converts all images to products with proper categorization
- **Smart Pricing**: Sets prices in Indian Rupees (₹) based on product category
- **Intelligent Categorization**: Automatically categorizes products based on filename keywords
- **S3 Integration**: Uploads images to AWS S3 (if configured) or uses local paths
- **Duplicate Prevention**: Skips products that already exist
- **Comprehensive Logging**: Detailed console output with success/error counts

## 📦 Product Categories & Pricing

| Category | Price Range | Keywords |
|----------|-------------|----------|
| **Clothing** | ₹899 - ₹1,499 | shirt, pants, jeans, kurta, lehenga, anarkali, blouse, skirt, sweater, cardigan, vest, coat, scarf, polo |
| **Footwear** | ₹1,499 - ₹1,999 | shoes, boots, heels, flats, loafers, nike, chanel |
| **Electronics** | ₹2,499 - ₹3,499 | earphone, headphone, airpods, watch, smart watch, casio, instax, polaroid |
| **Home & Garden** | ₹1,299 - ₹1,799 | lamp, plant, cactus, jade, anthurium, mirror, shelf, cushion, bean bags, gaming chair |
| **Accessories** | ₹699 - ₹999 | necklace, bracelet, pendent, cuff, wallet, umbrella, hand fan |
| **Beauty** | ₹799 - ₹1,199 | sunscreen, skincare, beauty, organic, makeup, organiser |
| **Books** | ₹399 - ₹599 | book, muruga, vishunu, bhagavad, ramayana, universe, ego, mindset, atomic habit |
| **Sports** | ₹899 - ₹1,299 | knee pads, basket ball |

## 🛠️ Usage

### Method 1: Direct Script Execution

```bash
# Navigate to server directory
cd server

# Run the seeding script
node runSeedProducts.js
```

### Method 2: Admin API Endpoint

```bash
# Make a POST request to the admin endpoint
curl -X POST http://localhost:5000/api/admin/seed-products-from-assets \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json"
```

### Method 3: From Admin Dashboard

1. Login to your admin dashboard
2. Navigate to Products Management
3. Use the "Seed from Assets" button (if implemented in frontend)

## ⚙️ Configuration

### Environment Variables

Make sure your `.env` file has the following variables:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/wishu

# AWS S3 (Optional - for cloud image storage)
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_REGION=your_aws_region
AWS_S3_BUCKET_NAME=your_s3_bucket_name
AWS_S3_BASE_URL=https://your_bucket_name.s3.amazonaws.com/
```

### Prerequisites

1. **MongoDB Running**: Ensure MongoDB is running and accessible
2. **Admin User**: Create an admin user in the database (required for seller field)
3. **Assets Folder**: Ensure `client/src/assets/` folder exists with product images
4. **Dependencies**: Install required packages:
   ```bash
   npm install @aws-sdk/client-s3
   ```

## 📁 File Structure

```
server/
├── seedProductsFromAssets.js    # Main seeding logic
├── runSeedProducts.js           # Executable script
└── routes/
    └── admin.js                 # Admin routes (includes seeding endpoint)

client/
└── src/
    └── assets/                  # Product images folder
        ├── product1.jpg
        ├── product2.jpg
        └── ...
```

## 🔍 How It Works

1. **Scan Assets Folder**: Reads all image files from `client/src/assets/`
2. **Categorize Products**: Uses filename keywords to determine category and pricing
3. **Upload Images**: Uploads to S3 (if configured) or uses local paths
4. **Create Products**: Creates MongoDB documents with proper schema
5. **Prevent Duplicates**: Checks for existing products before creating new ones
6. **Log Results**: Provides detailed console output with statistics

## 📊 Output Example

```
🚀 Starting product seeding from assets folder...
📁 This will process all images in client/src/assets/
💰 Products will be priced in Indian Rupees (₹)
📦 Categories: Clothing, Electronics, Home & Garden, Beauty, Books, Sports, Accessories

✅ Connected to MongoDB
📁 Found 85 image files in assets folder
📤 Uploading airpods.jpg to S3...
✅ Created product: Airpods (₹2499)
📤 Uploading nike panda.jpg to S3...
✅ Created product: Nike Panda (₹1499)
⏭️  Skipping logo.png - Product already exists

📊 Seeding Summary:
✅ Successfully created: 83 products
⏭️  Skipped (already exists): 2 products
❌ Errors: 0 products
📦 Total products in database: 83

✅ Disconnected from MongoDB
🎉 Product seeding completed successfully!
```

## 🛡️ Error Handling

- **Missing Admin User**: Script will exit if no admin user is found
- **S3 Upload Failures**: Falls back to local image paths
- **Duplicate Products**: Automatically skips existing products
- **Invalid Images**: Logs errors but continues processing other files
- **Database Connection**: Proper connection handling with cleanup

## 🔧 Customization

### Adding New Categories

Edit the `productCategories` object in `seedProductsFromAssets.js`:

```javascript
const productCategories = {
  'new-category': {
    keywords: ['keyword1', 'keyword2'],
    price: 999,
    originalPrice: 1499,
    category: 'New Category'
  }
};
```

### Modifying Pricing

Update the price ranges in the `productCategories` object:

```javascript
'clothing': {
  keywords: ['shirt', 'pants', ...],
  price: 1299,        // New price
  originalPrice: 1899, // New original price
  category: 'Clothing'
}
```

### Custom Brand Detection

Add new brands to the `getBrandFromName` function:

```javascript
const brands = ['Nike', 'Chanel', 'Casio', 'YourBrand'];
```

## 🚨 Troubleshooting

### Common Issues

1. **"No admin user found"**
   - Create an admin user first using the signup page with admin checkbox

2. **"Assets folder not found"**
   - Ensure the path `client/src/assets/` exists relative to the server directory

3. **"MongoDB connection failed"**
   - Check if MongoDB is running
   - Verify MONGODB_URI in .env file

4. **"S3 upload failed"**
   - Check AWS credentials in .env file
   - Verify S3 bucket permissions
   - Script will fallback to local paths

### Debug Mode

For detailed debugging, you can modify the script to log more information:

```javascript
// Add this to seedProductsFromAssets.js for more verbose logging
console.log('Processing file:', fileName);
console.log('Product info:', productInfo);
```

## 📈 Performance

- **Processing Speed**: ~2-3 seconds per image (with S3 upload)
- **Memory Usage**: Minimal - processes one file at a time
- **Database Impact**: Creates products in batches with proper indexing
- **Network Usage**: Depends on image sizes and S3 uploads

## 🔄 Re-running

The script is safe to run multiple times:
- Existing products are automatically skipped
- New images are processed and added
- No duplicate products are created
- Statistics show what was added vs skipped

## 📞 Support

If you encounter issues:
1. Check the console output for specific error messages
2. Verify all prerequisites are met
3. Ensure your .env file is properly configured
4. Check MongoDB connection and admin user existence 