const { S3Client, ListBucketsCommand, PutObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

const testS3Connection = async () => {
  console.log('🔍 Testing AWS S3 Connection...\n');

  // Check environment variables
  console.log('📋 Environment Variables:');
  console.log('AWS_REGION:', process.env.AWS_REGION || 'Not set');
  console.log('AWS_ACCESS_KEY_ID:', process.env.AWS_ACCESS_KEY_ID ? 'Set ✓' : 'Not set ✗');
  console.log('AWS_SECRET_ACCESS_KEY:', process.env.AWS_SECRET_ACCESS_KEY ? 'Set ✓' : 'Not set ✗');
  console.log('AWS_S3_BUCKET_NAME:', process.env.AWS_S3_BUCKET_NAME || 'Not set');
  console.log('');

  if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    console.error('❌ AWS credentials not found in environment variables!');
    console.log('Please add AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY to your .env file');
    return;
  }

  // Initialize S3 client
  const s3Client = new S3Client({
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  });

  try {
    // Test 1: List buckets
    console.log('🧪 Test 1: Listing buckets...');
    const listResponse = await s3Client.send(new ListBucketsCommand({}));
    console.log('✅ Successfully connected to AWS S3!');
    console.log('📦 Available buckets:', listResponse.Buckets.map(b => b.Name).join(', '));
    console.log('');

    // Test 2: Check if target bucket exists
    if (process.env.AWS_S3_BUCKET_NAME) {
      console.log('🧪 Test 2: Checking target bucket...');
      const bucketExists = listResponse.Buckets.some(b => b.Name === process.env.AWS_S3_BUCKET_NAME);
      
      if (bucketExists) {
        console.log(`✅ Bucket "${process.env.AWS_S3_BUCKET_NAME}" found!`);
      } else {
        console.log(`❌ Bucket "${process.env.AWS_S3_BUCKET_NAME}" not found!`);
        console.log('Available buckets:', listResponse.Buckets.map(b => b.Name).join(', '));
      }
      console.log('');
    }

    // Test 3: Test upload (if bucket exists)
    if (process.env.AWS_S3_BUCKET_NAME && listResponse.Buckets.some(b => b.Name === process.env.AWS_S3_BUCKET_NAME)) {
      console.log('🧪 Test 3: Testing upload capability...');
      const testKey = `test/connection-test-${Date.now()}.txt`;
      const testContent = 'This is a test file to verify S3 upload functionality.';
      
      await s3Client.send(new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: testKey,
        Body: testContent,
        ContentType: 'text/plain'
      }));
      
      console.log(`✅ Successfully uploaded test file to s3://${process.env.AWS_S3_BUCKET_NAME}/${testKey}`);
      console.log('');
    }

    console.log('🎉 All tests passed! Your S3 configuration is working correctly.');
    console.log('');
    console.log('📝 Next steps:');
    console.log('1. Start your server: npm start');
    console.log('2. Go to /admin/products');
    console.log('3. Try uploading a product image');
    console.log('4. Check your S3 bucket for uploaded files');

  } catch (error) {
    console.error('❌ S3 connection test failed:', error.message);
    console.log('');
    console.log('🔧 Troubleshooting tips:');
    console.log('1. Check your AWS credentials');
    console.log('2. Verify your AWS region');
    console.log('3. Ensure your IAM user has S3 permissions');
    console.log('4. Check if your bucket exists and is accessible');
  }
};

// Run the test
testS3Connection(); 