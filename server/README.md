# E-commerce Express Server

A basic Express.js server with MongoDB connection using Mongoose, featuring CORS, cookie-parser, and body-parser support.

## Features

- ✅ Express.js server setup
- ✅ MongoDB connection with Mongoose
- ✅ CORS support for cross-origin requests
- ✅ Cookie parser middleware
- ✅ Body parser for JSON and URL-encoded data
- ✅ Environment variable configuration with dotenv
- ✅ Error handling middleware
- ✅ Health check endpoint
- ✅ Graceful shutdown handling

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the server directory with the following variables:
```env
# MongoDB Connection String
MONGODB_URI=mongodb://localhost:27017/ecommerce

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Secret (for authentication)
JWT_SECRET=your_jwt_secret_key_here

# Cookie Secret
COOKIE_SECRET=your_cookie_secret_here
```

## Usage

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

## API Endpoints

- `GET /` - Welcome message and server info
- `GET /health` - Health check endpoint with database status

## MongoDB Connection

The server connects to MongoDB using the connection string from the `MONGODB_URI` environment variable. If not provided, it defaults to `mongodb://localhost:27017/ecommerce`.

## CORS Configuration

CORS is configured to allow requests from:
- Development: `http://localhost:3000` and `http://localhost:5173`
- Production: Update the `origin` array in `index.js` with your frontend domain

## Error Handling

The server includes comprehensive error handling:
- Database connection errors
- 404 route handling
- Global error middleware
- Graceful shutdown on SIGTERM/SIGINT

## Project Structure

```
server/
├── index.js          # Main server file
├── package.json      # Dependencies and scripts
├── .env              # Environment variables (create this)
└── README.md         # This file
```

## Next Steps

To extend this server, consider adding:
- User authentication routes
- Product management endpoints
- Order processing
- File upload functionality
- Input validation middleware
- Rate limiting
- Logging system 