# AWS S3 Setup for WISHU Product Image Upload

## 🚀 Overview

This guide will help you set up AWS S3 integration for product image uploads in your WISHU MERN e-commerce project.

## 📋 Prerequisites

1. **AWS Account** - You need an active AWS account
2. **S3 Bucket** - Create an S3 bucket for storing product images
3. **IAM User** - Create an IAM user with S3 permissions

## 🔧 Step-by-Step Setup

### 1. Create S3 Bucket

1. Log into AWS Console
2. Navigate to S3 service
3. Click "Create bucket"
4. Choose a unique bucket name (e.g., `wishu-product-images`)
5. Select your preferred region
6. Configure bucket settings:
   - **Block Public Access**: Uncheck "Block all public access" (we need public read access)
   - **Bucket Versioning**: Optional
   - **Default Encryption**: Enable server-side encryption
7. Click "Create bucket"

### 2. Configure Bucket Policy

After creating the bucket, add this bucket policy to allow public read access:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::YOUR-BUCKET-NAME/*"
        }
    ]
}
```

**Steps:**
1. Go to your S3 bucket
2. Click "Permissions" tab
3. Click "Bucket policy"
4. Paste the above JSON (replace `YOUR-BUCKET-NAME` with your actual bucket name)
5. Click "Save changes"

### 3. Create IAM User

1. Navigate to IAM service in AWS Console
2. Click "Users" → "Add user"
3. Enter username (e.g., `wishu-s3-user`)
4. Select "Programmatic access"
5. Click "Next: Permissions"
6. Click "Attach existing policies directly"
7. Search for and select "AmazonS3FullAccess" (or create a custom policy)
8. Complete the user creation
9. **Important**: Save the Access Key ID and Secret Access Key

### 4. Environment Variables

Add these variables to your `server/.env` file:

```env
# AWS S3 Configuration
AWS_ACCESS_KEY_ID=your_access_key_id_here
AWS_SECRET_ACCESS_KEY=your_secret_access_key_here
AWS_REGION=us-east-1
AWS_S3_BUCKET_NAME=your-bucket-name-here
```

### 5. Custom IAM Policy (Optional but Recommended)

For better security, create a custom IAM policy instead of using `AmazonS3FullAccess`:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "s3:PutObject",
                "s3:PutObjectAcl",
                "s3:GetObject",
                "s3:DeleteObject"
            ],
            "Resource": "arn:aws:s3:::YOUR-BUCKET-NAME/*"
        },
        {
            "Effect": "Allow",
            "Action": [
                "s3:ListBucket"
            ],
            "Resource": "arn:aws:s3:::YOUR-BUCKET-NAME"
        }
    ]
}
```

## 🔒 Security Best Practices

### 1. Bucket Security
- Enable server-side encryption
- Use bucket versioning for backup
- Set up lifecycle policies to manage old files
- Monitor access with CloudTrail

### 2. IAM Security
- Use least privilege principle
- Rotate access keys regularly
- Use IAM roles when possible
- Enable MFA for IAM users

### 3. File Upload Security
- Validate file types on both client and server
- Set file size limits
- Scan uploaded files for malware
- Use unique file names to prevent conflicts

## 🧪 Testing the Setup

### 1. Test Upload
1. Start your server
2. Go to `/admin/products`
3. Try uploading an image
4. Check if the image appears in your S3 bucket
5. Verify the image URL is accessible

### 2. Test Display
1. Create a product with uploaded images
2. Check if images display correctly on the frontend
3. Verify image URLs are working

## 🐛 Troubleshooting

### Common Issues

#### 1. "Access Denied" Error
- Check IAM user permissions
- Verify bucket policy
- Ensure access keys are correct

#### 2. "Bucket Not Found" Error
- Verify bucket name in environment variables
- Check AWS region configuration
- Ensure bucket exists in the specified region

#### 3. "Invalid File Type" Error
- Check file extension
- Verify MIME type
- Ensure file is actually an image

#### 4. "File Too Large" Error
- Check file size (max 5MB)
- Verify multer configuration
- Check S3 bucket limits

### Debug Steps

1. **Check Environment Variables**
   ```bash
   # In your server directory
   node -e "console.log(process.env.AWS_S3_BUCKET_NAME)"
   ```

2. **Test S3 Connection**
   ```javascript
   // Add this to your server code temporarily
   const { S3Client, ListBucketsCommand } = require('@aws-sdk/client-s3');
   const s3Client = new S3Client({
     region: process.env.AWS_REGION,
     credentials: {
       accessKeyId: process.env.AWS_ACCESS_KEY_ID,
       secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
     },
   });
   
   s3Client.send(new ListBucketsCommand({}))
     .then(data => console.log('S3 connection successful:', data.Buckets))
     .catch(err => console.error('S3 connection failed:', err));
   ```

3. **Check File Upload**
   - Monitor network requests in browser dev tools
   - Check server logs for upload errors
   - Verify FormData is being sent correctly

## 📁 File Structure

After setup, your S3 bucket will have this structure:

```
your-bucket-name/
├── products/
│   ├── 1234567890-123456789.jpg
│   ├── 1234567891-987654321.png
│   └── ...
```

## 🔄 Migration from URL-based Images

If you have existing products with URL-based images:

1. **Backup existing data**
2. **Download images** from URLs
3. **Upload to S3** using the new system
4. **Update database** with new S3 URLs
5. **Test thoroughly** before going live

## 📊 Monitoring

### CloudWatch Metrics
- Monitor S3 bucket usage
- Track upload/download requests
- Set up alerts for unusual activity

### Application Monitoring
- Log upload success/failure rates
- Monitor upload times
- Track storage usage

## 🚀 Production Considerations

### 1. CDN Integration
Consider using CloudFront for better performance:
- Faster image delivery
- Reduced S3 costs
- Global distribution

### 2. Image Optimization
- Implement image resizing
- Use WebP format when possible
- Compress images before upload

### 3. Backup Strategy
- Enable bucket versioning
- Set up cross-region replication
- Regular backup testing

## 📞 Support

If you encounter issues:

1. Check AWS documentation
2. Verify all environment variables
3. Test with a simple upload first
4. Check server logs for detailed error messages
5. Ensure your AWS account has sufficient permissions

---

**Happy uploading! 🎉**

Your WISHU project now supports secure, scalable image uploads to AWS S3! 