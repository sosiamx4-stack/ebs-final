const axios = require('axios');

// Test the membership API endpoint
async function testMembershipAPI() {
  const baseURL = 'http://localhost:3001';
  
  console.log('🔍 Testing Membership API...\n');

  try {
    // First, let's try to get existing membership types
    console.log('1. Testing GET /api/membership');
    const getResponse = await axios.get(`${baseURL}/api/membership`);
    console.log('✅ GET Success:', getResponse.status);
    console.log('Data:', JSON.stringify(getResponse.data, null, 2));
  } catch (error) {
    console.log('❌ GET Error:', error.response?.status, error.response?.data || error.message);
  }

  console.log('\n' + '='.repeat(50) + '\n');

  // Test POST without authentication
  console.log('2. Testing POST /api/membership (without auth)');
  try {
    const testData = {
      title: "Test Membership",
      description: "Test description",
      price: "ETB 1000",
      color: "blue",
      benefits: ["Benefit 1", "Benefit 2"],
      steps: ["Step 1", "Step 2"],
      formUrl: "https://forms.google.com/test",
      note: "Test note",
      featured: false,
      isActive: true
    };

    console.log('Request data:', JSON.stringify(testData, null, 2));
    
    const postResponse = await axios.post(`${baseURL}/api/membership`, testData);
    console.log('✅ POST Success:', postResponse.status);
    console.log('Response:', JSON.stringify(postResponse.data, null, 2));
  } catch (error) {
    console.log('❌ POST Error:', error.response?.status);
    console.log('Error details:', JSON.stringify(error.response?.data, null, 2));
  }

  console.log('\n' + '='.repeat(50) + '\n');

  // Test with minimal data
  console.log('3. Testing POST /api/membership (minimal data)');
  try {
    const minimalData = {
      title: "Minimal Test",
      benefits: ["One benefit"],
      steps: ["One step"],
      formUrl: "https://forms.google.com/minimal"
    };

    console.log('Minimal request data:', JSON.stringify(minimalData, null, 2));
    
    const minimalResponse = await axios.post(`${baseURL}/api/membership`, minimalData);
    console.log('✅ Minimal POST Success:', minimalResponse.status);
    console.log('Response:', JSON.stringify(minimalResponse.data, null, 2));
  } catch (error) {
    console.log('❌ Minimal POST Error:', error.response?.status);
    console.log('Error details:', JSON.stringify(error.response?.data, null, 2));
  }

  console.log('\n' + '='.repeat(50) + '\n');

  // Test validation errors
  console.log('4. Testing POST /api/membership (invalid data)');
  try {
    const invalidData = {
      title: "", // Empty title
      benefits: [],
      steps: [],
      formUrl: "invalid-url"
    };

    console.log('Invalid request data:', JSON.stringify(invalidData, null, 2));
    
    const invalidResponse = await axios.post(`${baseURL}/api/membership`, invalidData);
    console.log('✅ Invalid POST Success (unexpected):', invalidResponse.status);
  } catch (error) {
    console.log('❌ Invalid POST Error (expected):', error.response?.status);
    console.log('Validation errors:', JSON.stringify(error.response?.data, null, 2));
  }
}

// Run the test
testMembershipAPI().catch(console.error);
