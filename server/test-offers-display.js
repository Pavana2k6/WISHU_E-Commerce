const axios = require('axios');

async function testOffersDisplay() {
  const baseURL = 'http://localhost:5000';
  
  console.log('Testing Offers Display...\n');
  
  try {
    // Test 1: Get all offers
    console.log('1. Testing GET /api/offers');
    const response1 = await axios.get(`${baseURL}/api/offers`);
    console.log('✅ Status:', response1.status);
    console.log('✅ Success:', response1.data.success);
    console.log('✅ Total offers:', response1.data.data?.length || 0);
    
    if (response1.data.data && response1.data.data.length > 0) {
      console.log('\n📋 Available Offers:');
      response1.data.data.forEach((offer, index) => {
        console.log(`${index + 1}. ${offer.name}`);
        console.log(`   Code: ${offer.code}`);
        console.log(`   Type: ${offer.type}, Value: ${offer.value}${offer.type === 'percentage' ? '%' : '₹'}`);
        console.log(`   Active: ${offer.isActive}`);
        console.log(`   Valid: ${new Date(offer.startDate).toLocaleDateString()} - ${new Date(offer.endDate).toLocaleDateString()}`);
        console.log(`   Usage: ${offer.usedCount}/${offer.usageLimit}`);
        console.log('');
      });
      
      // Test 2: Check active offers
      const now = new Date();
      const activeOffers = response1.data.data.filter(offer => {
        const startDate = new Date(offer.startDate);
        const endDate = new Date(offer.endDate);
        return offer.isActive && now >= startDate && now <= endDate && offer.usedCount < offer.usageLimit;
      });
      
      console.log(`2. Active offers (${activeOffers.length}):`);
      activeOffers.forEach((offer, index) => {
        console.log(`   ${index + 1}. ${offer.name} - ${offer.code}`);
      });
      
      // Test 3: Check offer types
      const offerTypes = [...new Set(response1.data.data.map(o => o.type))];
      console.log(`\n3. Offer types available: ${offerTypes.join(', ')}`);
      
      // Test 4: Check categories
      const categories = [...new Set(response1.data.data.flatMap(o => o.applicableCategories || []))];
      console.log(`4. Categories with offers: ${categories.join(', ')}`);
      
    } else {
      console.log('❌ No offers found in database');
    }
    
    console.log('\n✅ Offers display test completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('❌ Server is not running. Please start the server first.');
    }
  }
}

testOffersDisplay(); 