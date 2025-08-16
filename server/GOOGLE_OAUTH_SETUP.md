# Google OAuth 2.0 Setup Guide

## 1. Google Cloud Console Setup

### Step 1: Create a Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API and Google OAuth2 API

### Step 2: Configure OAuth Consent Screen
1. Go to "APIs & Services" > "OAuth consent screen"
2. Choose "External" user type
3. Fill in the required information:
   - App name: "Your E-commerce App"
   - User support email: your-email@gmail.com
   - Developer contact information: your-email@gmail.com
4. Add scopes: `email`, `profile`
5. Add test users (your email addresses)

### Step 3: Create OAuth 2.0 Credentials
1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth 2.0 Client IDs"
3. Choose "Web application"
4. Set the following:

#### Authorized JavaScript origins:
```
http://localhost:3000
http://localhost:5173
http://localhost:5000
```

#### Authorized redirect URIs:
```
http://localhost:5000/api/auth/google/callback
http://localhost:5000/auth/google/callback
```

## 2. Environment Variables

Add these to your `.env` file:

```env
# Google OAuth Configuration
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# Client URL for redirects
CLIENT_URL=http://localhost:3000

# Session Secret
SESSION_SECRET=your_session_secret_here
```

## 3. API Endpoints

### OAuth Flow Endpoints:
- **Initiate OAuth**: `GET http://localhost:5000/api/auth/google`
- **Callback URL**: `http://localhost:5000/api/auth/google/callback`
- **Get OAuth URL**: `GET http://localhost:5000/api/auth/google/url`

### Authentication Endpoints:
- **Signup**: `POST http://localhost:5000/api/auth/signup`
- **Login**: `POST http://localhost:5000/api/auth/login`
- **Logout**: `POST http://localhost:5000/api/auth/logout`
- **Get Current User**: `GET http://localhost:5000/api/auth/me`

## 4. Frontend Integration

### React Component Example:
```jsx
import React from 'react';

const GoogleLogin = () => {
  const handleGoogleLogin = () => {
    // Option 1: Redirect to Google OAuth
    window.location.href = 'http://localhost:5000/api/auth/google';
    
    // Option 2: Get OAuth URL and redirect
    // fetch('http://localhost:5000/api/auth/google/url')
    //   .then(res => res.json())
    //   .then(data => window.location.href = data.url);
  };

  return (
    <button onClick={handleGoogleLogin}>
      Sign in with Google
    </button>
  );
};

export default GoogleLogin;
```

### Handle OAuth Success:
```jsx
// In your auth-success page component
import { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

const AuthSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  useEffect(() => {
    const token = searchParams.get('token');
    if (token) {
      // Store token in localStorage or state
      localStorage.setItem('token', token);
      // Redirect to dashboard or home
      navigate('/');
    }
  }, [searchParams, navigate]);

  return <div>Authentication successful! Redirecting...</div>;
};
```

## 5. Testing the OAuth Flow

### Test URLs:
1. **Start OAuth**: Visit `http://localhost:5000/api/auth/google`
2. **Direct Callback**: `http://localhost:5000/api/auth/google/callback`
3. **Get OAuth URL**: `http://localhost:5000/api/auth/google/url`

### Expected Flow:
1. User clicks "Sign in with Google"
2. Redirected to Google OAuth consent screen
3. User authorizes the application
4. Google redirects to: `http://localhost:5000/api/auth/google/callback`
5. Server processes the OAuth response
6. User is redirected to: `http://localhost:3000/auth-success?token=JWT_TOKEN`
7. Frontend stores the token and redirects to dashboard

## 6. Troubleshooting

### Common Issues:
1. **"redirect_uri_mismatch"**: Check that your redirect URI exactly matches what's in Google Console
2. **"invalid_client"**: Verify your CLIENT_ID and CLIENT_SECRET
3. **CORS errors**: Ensure your frontend origin is in the authorized JavaScript origins
4. **Session errors**: Check that SESSION_SECRET is set in your .env file

### Debug Steps:
1. Check server logs for OAuth errors
2. Verify environment variables are loaded correctly
3. Test the callback URL directly
4. Check Google Cloud Console for any API restrictions

## 7. Production Deployment

### Update Environment Variables:
```env
GOOGLE_CALLBACK_URL=https://yourdomain.com/api/auth/google/callback
CLIENT_URL=https://yourdomain.com
NODE_ENV=production
```

### Update Google Console:
- Add your production domain to authorized origins
- Add your production callback URL to authorized redirect URIs
- Remove localhost URLs for production

## 8. Security Considerations

1. **HTTPS Only**: Use HTTPS in production
2. **Secure Cookies**: Set secure: true in production
3. **Session Management**: Use secure session configuration
4. **Token Storage**: Store JWT tokens securely
5. **Environment Variables**: Never commit secrets to version control 