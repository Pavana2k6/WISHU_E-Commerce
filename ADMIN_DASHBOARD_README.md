# WISHU Admin Dashboard - Enhanced Version

## 🎉 Overview

The WISHU Admin Dashboard has been completely enhanced with modern Bootstrap 5 styling, comprehensive CRUD operations, and secure authentication. This dashboard provides full management capabilities for products, orders, users, and promotional offers.

## ✨ Features

### 🎨 Modern UI/UX
- **Bootstrap 5** styling with WISHU brand colors (#007bff primary, #fbb034 accent)
- **Responsive design** that works on all devices
- **Smooth animations** and hover effects
- **Professional card layouts** with shadows and gradients
- **Toast notifications** using react-toastify
- **Loading spinners** for better user experience

### 🔐 Secure Authentication
- **JWT-based admin authentication**
- **Protected admin routes** with middleware
- **Role-based access control**
- **Secure token storage** in localStorage

### 📊 Dashboard Statistics
- **Real-time metrics** for products, orders, users, and revenue
- **Visual statistics cards** with icons
- **Quick action buttons** for navigation
- **Recent activity overview**

## 🛠️ Admin Sections

### 1. Products Management (`/admin/products`)
- **View all products** in a responsive table
- **Add new products** with comprehensive form
- **Edit existing products** with pre-filled data
- **Delete products** with confirmation
- **Image management** (URL-based for now, S3 ready)
- **Stock status indicators** (In Stock, Low Stock, Out of Stock)
- **Category management** with predefined options

**Features:**
- Product images display
- Stock level badges
- Category filtering
- Price formatting
- Description preview

### 2. Orders Management (`/admin/orders`)
- **View all orders** with customer details
- **Update order status** via dropdown (Pending, Processing, Shipped, Delivered, Cancelled)
- **Order statistics** by status
- **Customer information** display
- **Order details** with items and totals
- **Payment status** indicators

**Features:**
- Real-time status updates
- Order ID display
- Customer details
- Payment status badges
- Order date formatting

### 3. Users Management (`/admin/users`)
- **View all users** with account details
- **Toggle admin privileges** for users
- **Delete user accounts** with confirmation
- **Account type indicators** (Google vs Email)
- **User statistics** overview
- **Role management**

**Features:**
- User avatar display
- Account type badges
- Role toggle buttons
- User statistics cards
- Google account detection

### 4. Offers Management (`/admin/offers`) - NEW!
- **Create promotional offers** with multiple types
- **Edit and delete offers** with full CRUD
- **Offer status tracking** (Active, Expired, Upcoming)
- **Usage limit management**
- **Date range validation**
- **Category-specific offers**

**Offer Types:**
- Percentage Discount
- Fixed Amount Discount
- Buy One Get One
- Free Shipping

**Features:**
- Status badges
- Usage tracking
- Date validation
- Category targeting
- First-time user options

## 🚀 Setup Instructions

### 1. Install Dependencies
```bash
# In the client directory
npm install react-toastify

# In the server directory
npm install
```

### 2. Create Admin User
```bash
# In the server directory
node createAdminUser.js
```

This creates an admin user with:
- Email: `admin@wishu.com`
- Password: `admin123`
- Admin privileges: `true`

### 3. Start the Application
```bash
# Start the server (in server directory)
npm start

# Start the client (in client directory)
npm run dev
```

### 4. Access Admin Dashboard
1. Go to `/admin/login`
2. Login with admin credentials
3. Access the dashboard at `/admin/dashboard`

## 🔧 API Endpoints

### Admin Authentication
- `POST /api/admin/login` - Admin login
- `POST /api/admin/logout` - Admin logout
- `GET /api/admin/dashboard/stats` - Dashboard statistics

### Products Management
- `GET /api/admin/products` - Get all products
- `POST /api/admin/products` - Create product
- `PUT /api/admin/products/:id` - Update product
- `DELETE /api/admin/products/:id` - Delete product

### Orders Management
- `GET /api/admin/orders` - Get all orders
- `PUT /api/admin/orders/:id/status` - Update order status

### Users Management
- `GET /api/admin/users` - Get all users
- `DELETE /api/admin/users/:id` - Delete user
- `PUT /api/admin/users/:id/role` - Toggle admin role

### Offers Management
- `GET /api/admin/offers` - Get all offers
- `POST /api/admin/offers` - Create offer
- `PUT /api/admin/offers/:id` - Update offer
- `DELETE /api/admin/offers/:id` - Delete offer

### Public Offers
- `GET /api/offers` - Get active offers (for Home page)
- `GET /api/offers/code/:code` - Get offer by code

## 🎨 Styling Features

### WISHU Brand Colors
- **Primary**: #007bff (Blue)
- **Accent**: #fbb034 (Orange)
- **Success**: #28a745 (Green)
- **Warning**: #ffc107 (Yellow)
- **Danger**: #dc3545 (Red)

### Design Elements
- **Gradient backgrounds** for visual appeal
- **Card shadows** and hover effects
- **Smooth transitions** and animations
- **Responsive grid layouts**
- **Professional typography**

## 🔒 Security Features

### Authentication Middleware
```javascript
// All admin routes are protected
router.use(adminAuth);

// JWT verification
const token = req.headers.authorization?.split(' ')[1];
const decoded = jwt.verify(token, process.env.JWT_SECRET);
```

### Role Validation
```javascript
// Ensure user is admin
if (!req.user.isAdmin) {
  return res.status(403).json({ message: 'Admin access required' });
}
```

## 📱 Responsive Design

The admin dashboard is fully responsive and works on:
- **Desktop** (1200px+)
- **Tablet** (768px - 1199px)
- **Mobile** (< 768px)

## 🎯 Usage Examples

### Creating a Product
1. Navigate to `/admin/products`
2. Click "Add New Product"
3. Fill in product details
4. Add image URLs (comma-separated)
5. Click "Create Product"

### Managing Orders
1. Go to `/admin/orders`
2. View order details
3. Update status using dropdown
4. Monitor order statistics

### Creating Offers
1. Navigate to `/admin/offers`
2. Click "Add New Offer"
3. Choose offer type
4. Set dates and limits
5. Configure targeting options

## 🔄 Data Flow

### Frontend → Backend
1. **Authentication**: JWT token in headers
2. **CRUD Operations**: RESTful API calls
3. **Real-time Updates**: Immediate UI refresh
4. **Error Handling**: Toast notifications

### Backend → Database
1. **MongoDB**: Document-based storage
2. **Validation**: Schema-based validation
3. **Relationships**: Population of related data
4. **Indexing**: Optimized queries

## 🚨 Error Handling

### Frontend
- **Toast notifications** for success/error
- **Loading states** during operations
- **Form validation** with feedback
- **Network error handling**

### Backend
- **Try-catch blocks** for all operations
- **HTTP status codes** for different errors
- **Validation middleware** for data integrity
- **Authentication checks** for security

## 🔮 Future Enhancements

### Planned Features
- **Image upload to S3** for products and offers
- **Advanced filtering** and search
- **Bulk operations** for products
- **Export functionality** (CSV, PDF)
- **Analytics dashboard** with charts
- **Email notifications** for orders
- **Inventory management** with alerts

### Technical Improvements
- **Redis caching** for better performance
- **WebSocket integration** for real-time updates
- **File upload progress** indicators
- **Advanced search** with Elasticsearch
- **API rate limiting** for security

## 📞 Support

For technical support or feature requests:
1. Check the existing documentation
2. Review the code comments
3. Test with the provided admin credentials
4. Contact the development team

---

**WISHU Admin Dashboard** - Empowering e-commerce management with style and functionality! 🚀 