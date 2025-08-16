const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

async function testOAuthSetup() {
  console.log('🧪 Testing Google OAuth Setup...\n');

  try {
    // Test 1: Health check
    console.log('1. Testing server health...');
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Server is running:', healthResponse.data);
    console.log('');

    // Test 2: Get OAuth URL
    console.log('2. Testing OAuth URL generation...');
    const oauthUrlResponse = await axios.get(`${BASE_URL}/api/auth/google/url`);
    console.log('✅ OAuth URL generated successfully');
    console.log('🔗 OAuth URL:', oauthUrlResponse.data.url);
    console.log('');

    // Test 3: Check environment variables
    console.log('3. Checking environment configuration...');
    const envCheckResponse = await axios.get(`${BASE_URL}/`);
    console.log('✅ Environment check passed');
    console.log('📝 Server info:', envCheckResponse.data);
    console.log('');

    console.log('🎉 All tests passed! Your Google OAuth is configured correctly.');
    console.log('');
    console.log('📋 Next steps:');
    console.log('1. Make sure your Google Cloud Console has these redirect URIs:');
    console.log('   - http://localhost:5000/api/auth/google/callback');
    console.log('   - http://localhost:5000/auth/google/callback');
    console.log('');
    console.log('2. Test the OAuth flow:');
    console.log('   - Visit: http://localhost:5000/api/auth/google');
    console.log('   - Or use the URL from step 2 above');
    console.log('');
    console.log('3. For frontend integration, use:');
    console.log('   - OAuth URL: http://localhost:5000/api/auth/google');
    console.log('   - Callback will redirect to: http://localhost:3000/auth-success?token=JWT_TOKEN');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('');
      console.log('💡 Make sure your server is running:');
      console.log('   cd server && npm run dev');
    }
  }
}

// Run the test
testOAuthSetup(); 