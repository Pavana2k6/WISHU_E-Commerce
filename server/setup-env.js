const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Generate secure secrets
const generateSecret = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

// Environment variables template
const envContent = `# MongoDB Connection String
MONGO_URI=mongodb://localhost:27017/wishu

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Secret (for authentication)
JWT_SECRET=${generateSecret(32)}

# Cookie Secret
COOKIE_SECRET=${generateSecret(32)}

# Session Secret
SESSION_SECRET=${generateSecret(32)}

# Google OAuth Configuration
# Replace these with your actual Google OAuth credentials
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# Client URL for redirects
CLIENT_URL=http://localhost:3000
`;

// Create .env file
const envPath = path.join(__dirname, '.env');

try {
  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env file updated successfully!');
  console.log('📝 Please configure your Google OAuth credentials:');
  console.log('   - Get your Client ID and Secret from Google Cloud Console');
  console.log('   - Update the .env file with your actual credentials');
  console.log(`   - Callback URL: http://localhost:5000/api/auth/google/callback`);
  console.log(`   - Server Port: 5000`);
  console.log('');
  console.log('🚀 You can now start your server with: npm run dev');
  console.log('');
  console.log('🔗 Test your OAuth setup:');
  console.log('   - Start OAuth: http://localhost:5000/api/auth/google');
  console.log('   - Get OAuth URL: http://localhost:5000/api/auth/google/url');
  console.log('   - Health check: http://localhost:5000/health');
} catch (error) {
  console.error('❌ Error creating .env file:', error.message);
  console.log('');
  console.log('📋 Please manually create a .env file with the following content:');
  console.log('');
  console.log(envContent);
} 