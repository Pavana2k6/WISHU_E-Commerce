# Ecommerce Platform

A full-stack ecommerce application built with React.js frontend and Node.js backend.

## Features

- **User Authentication**: Login, signup, and profile management
- **Product Management**: Browse, search, and filter products
- **Shopping Cart**: Add/remove items, quantity management
- **Wishlist**: Save favorite products for later
- **Order Management**: Complete checkout process and order tracking
- **Admin Dashboard**: Product, user, and order management
- **Responsive Design**: Mobile-friendly interface
- **Payment Integration**: Secure checkout process

## Tech Stack

### Frontend
- React.js
- Bootstrap CSS
- Axios for API calls
- Context API for state management

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT authentication
- Multer for file uploads
- AWS S3 integration

## Project Structure

```
Ecommerce/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── context/       # Context providers
│   │   └── assets/        # Images and static files
│   └── package.json
├── server/                 # Node.js backend
│   ├── controllers/       # Route controllers
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   └── config/           # Configuration files
└── README.md
```

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB
- AWS S3 account (for file uploads)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd Ecommerce
   ```

2. **Install backend dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../client
   npm install
   ```

4. **Environment Setup**
   Create `.env` files in both `server/` and `client/` directories with your configuration.

5. **Start the application**
   ```bash
   # Start backend (from server directory)
   npm start
   
   # Start frontend (from client directory)
   npm run dev
   ```

## API Endpoints

- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration
- `GET /api/products` - Get all products
- `POST /api/cart/add` - Add item to cart
- `POST /api/orders/create` - Create new order
- `GET /api/admin/products` - Admin product management

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.

## Contact

For support or questions, please contact support@wishu.com 