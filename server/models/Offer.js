const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Offer name is required'],
    trim: true,
    maxlength: [100, 'Offer name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Offer description is required'],
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  type: {
    type: String,
    required: [true, 'Offer type is required'],
    enum: ['percentage', 'fixed', 'buy_one_get_one', 'free_shipping']
  },
  value: {
    type: Number,
    required: [true, 'Offer value is required'],
    min: [0, 'Offer value cannot be negative']
  },
  minPurchaseAmount: {
    type: Number,
    min: [0, 'Minimum purchase amount cannot be negative'],
    default: 0
  },
  maxDiscountAmount: {
    type: Number,
    min: [0, 'Maximum discount amount cannot be negative']
  },
  code: {
    type: String,
    unique: true,
    required: [true, 'Offer code is required'],
    uppercase: true,
    trim: true
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  usageLimit: {
    type: Number,
    min: [1, 'Usage limit must be at least 1'],
    default: 1000
  },
  usedCount: {
    type: Number,
    default: 0,
    min: [0, 'Used count cannot be negative']
  },
  applicableProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],
  applicableCategories: [{
    type: String,
    enum: ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Beauty', 'Toys', 'Automotive', 'Other']
  }],
  applicableUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isFirstTimeUserOnly: {
    type: Boolean,
    default: false
  },
  isNewUserOnly: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Index for better performance
offerSchema.index({ code: 1 });
offerSchema.index({ isActive: 1, startDate: 1, endDate: 1 });
offerSchema.index({ endDate: 1 });

// Virtual to check if offer is valid
offerSchema.virtual('isValid').get(function() {
  const now = new Date();
  return this.isActive && 
         now >= this.startDate && 
         now <= this.endDate && 
         this.usedCount < this.usageLimit;
});

// Virtual to check if offer is expired
offerSchema.virtual('isExpired').get(function() {
  const now = new Date();
  return now > this.endDate;
});

// Method to check if offer can be applied to a product
offerSchema.methods.canApplyToProduct = function(productId, category) {
  // Check if product is in applicable products
  if (this.applicableProducts.length > 0) {
    return this.applicableProducts.includes(productId);
  }
  
  // Check if category is in applicable categories
  if (this.applicableCategories.length > 0) {
    return this.applicableCategories.includes(category);
  }
  
  // If no restrictions, offer applies to all products
  return true;
};

// Method to check if offer can be used by a user
offerSchema.methods.canBeUsedByUser = function(userId, isFirstTimeUser = false, isNewUser = false) {
  // Check if user is in applicable users list
  if (this.applicableUsers.length > 0) {
    return this.applicableUsers.includes(userId);
  }
  
  // Check first time user restriction
  if (this.isFirstTimeUserOnly && !isFirstTimeUser) {
    return false;
  }
  
  // Check new user restriction
  if (this.isNewUserOnly && !isNewUser) {
    return false;
  }
  
  return true;
};

// Method to calculate discount amount
offerSchema.methods.calculateDiscount = function(subtotal) {
  if (subtotal < this.minPurchaseAmount) {
    return 0;
  }
  
  let discount = 0;
  
  switch (this.type) {
    case 'percentage':
      discount = (subtotal * this.value) / 100;
      break;
    case 'fixed':
      discount = this.value;
      break;
    case 'buy_one_get_one':
      // This would need special logic based on cart items
      discount = 0;
      break;
    case 'free_shipping':
      // This would need shipping cost calculation
      discount = 0;
      break;
  }
  
  // Apply maximum discount limit
  if (this.maxDiscountAmount && discount > this.maxDiscountAmount) {
    discount = this.maxDiscountAmount;
  }
  
  return Math.min(discount, subtotal);
};

// Static method to find valid offers
offerSchema.statics.findValidOffers = function() {
  const now = new Date();
  return this.find({
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
    $expr: { $lt: ['$usedCount', '$usageLimit'] }
  });
};

// Static method to find offer by code
offerSchema.statics.findByCode = function(code) {
  return this.findOne({ code: code.toUpperCase() });
};

// Pre-save middleware to validate dates
offerSchema.pre('save', function(next) {
  if (this.startDate >= this.endDate) {
    return next(new Error('End date must be after start date'));
  }
  
  if (this.type === 'percentage' && (this.value < 0 || this.value > 100)) {
    return next(new Error('Percentage value must be between 0 and 100'));
  }
  
  next();
});

module.exports = mongoose.model('Offer', offerSchema); 