// Google OAuth 2.0 Configuration
// Copy these values to your .env file

const oauthConfig = {
  // Your Google OAuth Credentials
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || 'your_google_client_id_here',
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || 'your_google_client_secret_here',
  
  // OAuth URLs
  GOOGLE_CALLBACK_URL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:3000',
  
  // Required Environment Variables for .env file:
  requiredEnvVars: {
    MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/wishu',
    PORT: process.env.PORT || '5000',
    NODE_ENV: process.env.NODE_ENV || 'development',
    JWT_SECRET: process.env.JWT_SECRET || 'your_jwt_secret_key_here',
    COOKIE_SECRET: process.env.COOKIE_SECRET || 'your_cookie_secret_here',
    SESSION_SECRET: process.env.SESSION_SECRET || 'your_session_secret_here',
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || 'your_google_client_id_here',
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || 'your_google_client_secret_here',
    GOOGLE_CALLBACK_URL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback',
    CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:3000'
  }
};

module.exports = oauthConfig; 