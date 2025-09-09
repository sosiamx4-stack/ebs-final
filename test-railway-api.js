// Test script to verify Railway API connection
const https = require('https');

const API_BASE = 'https://ebs-production-2890.up.railway.app';

function testEndpoint(path, description) {
  return new Promise((resolve, reject) => {
    console.log(`\n🔍 Testing: ${description}`);
    console.log(`URL: ${API_BASE}${path}`);
    
    const req = https.get(`${API_BASE}${path}`, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        console.log(`Status: ${res.statusCode}`);
        console.log(`Headers:`, res.headers);
        
        if (res.statusCode === 200) {
          try {
            const parsed = JSON.parse(data);
            console.log(`✅ Success:`, JSON.stringify(parsed, null, 2));
            resolve(parsed);
          } catch (e) {
            console.log(`✅ Success (non-JSON):`, data);
            resolve(data);
          }
        } else {
          console.log(`❌ Error ${res.statusCode}:`, data);
          reject(new Error(`HTTP ${res.statusCode}: ${data}`));
        }
      });
    });
    
    req.on('error', (error) => {
      console.log(`❌ Network Error:`, error.message);
      reject(error);
    });
    
    req.setTimeout(10000, () => {
      console.log(`❌ Timeout`);
      req.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

async function runTests() {
  console.log('🚀 Testing Railway API Connection...\n');
  
  const tests = [
    { path: '/health', description: 'Health Check' },
    { path: '/api/contact', description: 'Contact API' },
    { path: '/api/membership', description: 'Membership API' },
    { path: '/api/collaborators/partnership-tiers', description: 'Partnership Tiers API' },
  ];
  
  for (const test of tests) {
    try {
      await testEndpoint(test.path, test.description);
    } catch (error) {
      // Continue with other tests even if one fails
    }
    
    // Wait a bit between requests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  console.log('\n🏁 Test completed!');
}

runTests().catch(console.error);
