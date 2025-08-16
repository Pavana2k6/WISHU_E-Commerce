const axios = require('axios');

async function testServerRoutes() {
  const baseURL = 'http://localhost:5000';
  
  console.log('Testing server routes...\n');
  
  try {
    // Test 1: Public products route
    console.log('1. Testing GET /api/products (public)');
    const response1 = await axios.get(`${baseURL}/api/products`);
    console.log('✅ Status:', response1.status);
    console.log('✅ Success:', response1.data.success);
    console.log('✅ Products count:', response1.data.products?.length || 0);
    console.log('');
    
    // Test 2: Admin products route (should fail without token)
    console.log('2. Testing GET /api/admin/products (no token)');
    try {
      await axios.get(`${baseURL}/api/admin/products`);
    } catch (error) {
      console.log('✅ Expected 401 error:', error.response?.status);
      console.log('✅ Error message:', error.response?.data?.message);
    }
    console.log('');
    
    // Test 3: Admin products route (with invalid token)
    console.log('3. Testing GET /api/admin/products (invalid token)');
    try {
      await axios.get(`${baseURL}/api/admin/products`, {
        headers: { Authorization: 'Bearer invalid-token' }
      });
    } catch (error) {
      console.log('✅ Expected 401 error:', error.response?.status);
      console.log('✅ Error message:', error.response?.data?.message);
    }
    console.log('');
    
    // Test 4: Check if server is running
    console.log('4. Testing server health');
    try {
      const healthResponse = await axios.get(`${baseURL}/`);
      console.log('✅ Server is running');
      console.log('✅ Response:', healthResponse.status);
    } catch (error) {
      console.log('❌ Server might not be running');
      console.log('❌ Error:', error.message);
    }
    
    console.log('\n✅ Server routes test completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('❌ Server is not running. Please start the server first.');
    }
  }
}

testServerRoutes(); 