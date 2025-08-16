const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1'],
    default: 1
  },
  price: {
    type: Number,
    required: true,
    min: [0, 'Price cannot be negative']
  },
  addedAt: {
    type: Date,
    default: Date.now
  }
});

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [cartItemSchema],
  appliedOffer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Offer'
  },
  offerCode: {
    type: String
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for better performance
cartSchema.index({ user: 1 });

// Virtual for cart summary
cartSchema.virtual('itemCount').get(function() {
  return this.items.reduce((total, item) => total + item.quantity, 0);
});

cartSchema.virtual('subtotal').get(function() {
  return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
});

cartSchema.virtual('total').get(function() {
  return this.subtotal; // Can be extended with tax, shipping, discounts
});

// Method to add item to cart
cartSchema.methods.addItem = function(productId, quantity = 1, price) {
  const existingItem = this.items.find(item => item.product.toString() === productId.toString());
  
  if (existingItem) {
    existingItem.quantity += quantity;
    existingItem.addedAt = new Date();
  } else {
    this.items.push({
      product: productId,
      quantity: quantity,
      price: price
    });
  }
  
  this.lastUpdated = new Date();
  return this.save();
};

// Method to update item quantity
cartSchema.methods.updateItemQuantity = function(productId, quantity) {
  const item = this.items.find(item => item.product.toString() === productId.toString());
  
  if (item) {
    if (quantity <= 0) {
      this.items = this.items.filter(item => item.product.toString() !== productId.toString());
    } else {
      item.quantity = quantity;
      item.addedAt = new Date();
    }
    this.lastUpdated = new Date();
    return this.save();
  }
  
  throw new Error('Item not found in cart');
};

// Method to remove item from cart
cartSchema.methods.removeItem = function(productId) {
  this.items = this.items.filter(item => item.product.toString() !== productId.toString());
  this.lastUpdated = new Date();
  return this.save();
};

// Method to clear cart
cartSchema.methods.clearCart = function() {
  this.items = [];
  this.appliedOffer = null;
  this.offerCode = null;
  this.lastUpdated = new Date();
  return this.save();
};

// Method to apply offer
cartSchema.methods.applyOffer = function(offer) {
  this.appliedOffer = offer._id;
  this.offerCode = offer.code;
  this.lastUpdated = new Date();
  return this.save();
};

// Method to remove offer
cartSchema.methods.removeOffer = function() {
  this.appliedOffer = null;
  this.offerCode = null;
  this.lastUpdated = new Date();
  return this.save();
};

// Method to check if cart is empty
cartSchema.methods.isEmpty = function() {
  return this.items.length === 0;
};

// Method to get cart summary
cartSchema.methods.getSummary = function() {
  return {
    itemCount: this.itemCount,
    subtotal: this.subtotal,
    total: this.total,
    hasOffer: !!this.appliedOffer,
    offerCode: this.offerCode
  };
};

// Static method to find cart by user
cartSchema.statics.findByUser = function(userId) {
  return this.findOne({ user: userId }).populate('items.product', 'name price images stock isActive');
};

// Static method to create or get cart for user
cartSchema.statics.getOrCreateCart = function(userId) {
  return this.findOneAndUpdate(
    { user: userId },
    { user: userId },
    { upsert: true, new: true }
  );
};

// Pre-save middleware to update lastUpdated
cartSchema.pre('save', function(next) {
  this.lastUpdated = new Date();
  next();
});

// Pre-save middleware to validate cart
cartSchema.pre('save', function(next) {
  // Remove items with zero or negative quantity
  this.items = this.items.filter(item => item.quantity > 0);
  
  // Remove duplicate items (keep the latest one)
  const seen = new Set();
  this.items = this.items.filter(item => {
    const productId = item.product.toString();
    if (seen.has(productId)) {
      return false;
    }
    seen.add(productId);
    return true;
  });
  
  next();
});

module.exports = mongoose.model('Cart', cartSchema); 