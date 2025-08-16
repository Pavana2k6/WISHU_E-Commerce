const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  orderNumber: {
    type: String,
    required: true
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    price: {
      type: Number,
      required: true
    },
    name: String,
    image: String
  }],
  shippingAddress: {
    fullName: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    address: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    pincode: {
      type: String,
      required: true
    },
    country: {
      type: String,
      default: 'India'
    }
  },
  paymentMethod: {
    type: String,
    enum: ['Cash on Delivery'],
    default: 'Cash on Delivery'
  },
  paymentStatus: {
    type: String,
    enum: ['Unpaid', 'Paid', 'Failed'],
    default: 'Unpaid'
  },
  orderStatus: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'],
    default: 'Pending'
  },
  subtotal: {
    type: Number,
    required: true
  },
  shipping: {
    type: Number,
    default: 0
  },
  total: {
    type: Number,
    required: true
  },
  notes: {
    type: String,
    default: ''
  },
  estimatedDelivery: {
    type: Date,
    default: function() {
      // Set delivery date to 5-7 days from order date
      const deliveryDate = new Date();
      deliveryDate.setDate(deliveryDate.getDate() + Math.floor(Math.random() * 3) + 5);
      return deliveryDate;
    }
  }
}, {
  timestamps: true
});

// Generate order number before saving
orderSchema.pre('save', async function(next) {
  if (this.isNew && !this.orderNumber) {
    try {
      const date = new Date();
      const year = date.getFullYear().toString().slice(-2);
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      
      // Get count of orders for today - use a more reliable method
      const todayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const todayEnd = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
      
      let orderCount = 0;
      try {
        orderCount = await mongoose.model('Order').countDocuments({
          createdAt: { $gte: todayStart, $lt: todayEnd }
        });
      } catch (countError) {
        console.log('Error counting orders, using fallback:', countError.message);
        // If counting fails, use timestamp as fallback
        orderCount = Math.floor(Math.random() * 100);
      }
      
      const sequence = (orderCount + 1).toString().padStart(3, '0');
      this.orderNumber = `WISHU${year}${month}${day}${sequence}`;
    } catch (error) {
      console.log('Error in pre-save hook, using timestamp fallback:', error.message);
      // Fallback order number if everything fails
      const timestamp = Date.now().toString().slice(-6);
      this.orderNumber = `WISHU${timestamp}`;
    }
  }
  next();
});

// Instance method to get order summary
orderSchema.methods.getOrderSummary = function() {
  return {
    orderNumber: this.orderNumber,
    total: this.total,
    itemCount: this.items.length,
    status: this.orderStatus,
    paymentStatus: this.paymentStatus,
    createdAt: this.createdAt
  };
};

// Static method to find orders by user
orderSchema.statics.findByUser = function(userId) {
  return this.find({ user: userId })
    .populate('items.product')
    .sort({ createdAt: -1 });
};

// Static method to find order by order number
orderSchema.statics.findByOrderNumber = function(orderNumber) {
  return this.findOne({ orderNumber })
    .populate('user')
    .populate('items.product');
};

const Order = mongoose.model('Order', orderSchema);

module.exports = Order; 