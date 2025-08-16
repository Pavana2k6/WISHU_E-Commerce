const axios = require('axios');

async function testProductsAPI() {
  try {
    console.log('Testing Products API...');
    
    // Test 1: Get all products
    console.log('\n1. Testing GET /api/products (all products)');
    const response1 = await axios.get('http://localhost:5000/api/products');
    console.log('Status:', response1.status);
    console.log('Success:', response1.data.success);
    console.log('Products count:', response1.data.products?.length || 0);
    console.log('Total products:', response1.data.pagination?.total || 0);
    
    // Test 2: Get products with limit
    console.log('\n2. Testing GET /api/products?limit=5');
    const response2 = await axios.get('http://localhost:5000/api/products?limit=5');
    console.log('Products count:', response2.data.products?.length || 0);
    
    // Test 3: Get products by category
    console.log('\n3. Testing GET /api/products?category=Books');
    const response3 = await axios.get('http://localhost:5000/api/products?category=Books');
    console.log('Books count:', response3.data.products?.length || 0);
    
    // Test 4: Search products
    console.log('\n4. Testing GET /api/products?search=book');
    const response4 = await axios.get('http://localhost:5000/api/products?search=book');
    console.log('Search results count:', response4.data.products?.length || 0);
    
    // Test 5: Price range filter
    console.log('\n5. Testing GET /api/products?minPrice=1000&maxPrice=3000');
    const response5 = await axios.get('http://localhost:5000/api/products?minPrice=1000&maxPrice=3000');
    console.log('Price filtered count:', response5.data.products?.length || 0);
    
    // Show sample products
    if (response1.data.products && response1.data.products.length > 0) {
      console.log('\nSample Products:');
      response1.data.products.slice(0, 3).forEach((product, index) => {
        console.log(`${index + 1}. ${product.name} - ₹${product.price} - ${product.category}`);
      });
    }
    
    console.log('\n✅ Products API test completed successfully!');
    
  } catch (error) {
    console.error('❌ API test failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

testProductsAPI(); 