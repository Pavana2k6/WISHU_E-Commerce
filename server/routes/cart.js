const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

// POST /api/cart - Add item to cart or update quantity
router.post('/cart', protect, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { productId, quantity = 1 } = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }
    
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    
    // Find existing item in cart
    const existingItemIndex = user.cart.findIndex(item => item.product.toString() === productId);
    
    if (quantity <= 0) {
      // Remove item if quantity is 0 or negative
      if (existingItemIndex !== -1) {
        user.cart.splice(existingItemIndex, 1);
      }
    } else {
      if (existingItemIndex !== -1) {
        // Update existing item quantity
        user.cart[existingItemIndex].quantity = quantity;
      } else {
        // Add new item to cart
        user.cart.push({ product: productId, quantity });
      }
    }
    
    await user.save();
    
    // Populate product details for response
    const populatedUser = await User.findById(userId).populate('cart.product');
    res.json({ success: true, cart: populatedUser.cart });
  } catch (err) {
    console.error('Cart update error:', err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/cart/:productId - Remove item from cart
router.delete('/cart/:productId', protect, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { productId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }
    
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Remove item from cart
    const initialLength = user.cart.length;
    user.cart = user.cart.filter(item => item.product.toString() !== productId);
    
    if (user.cart.length === initialLength) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }
    
    await user.save();
    
    // Populate product details for response
    const populatedUser = await User.findById(userId).populate('cart.product');
    res.json({ success: true, cart: populatedUser.cart });
  } catch (err) {
    console.error('Cart remove error:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/cart - Get user's cart
router.get('/cart', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).populate('cart.product');
    res.json({ cart: user.cart });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/wishlist - Add/Remove item from wishlist (toggle)
router.post('/wishlist', protect, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { productId } = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }
    
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    
    // Toggle wishlist item
    const existingIndex = user.wishlist.findIndex(id => id.toString() === productId);
    
    if (existingIndex !== -1) {
      // Remove from wishlist
      user.wishlist.splice(existingIndex, 1);
    } else {
      // Add to wishlist
      user.wishlist.push(productId);
    }
    
    await user.save();
    
    // Populate product details for response
    const populatedUser = await User.findById(userId).populate('wishlist');
    res.json({ 
      success: true, 
      wishlist: populatedUser.wishlist,
      action: existingIndex !== -1 ? 'removed' : 'added'
    });
  } catch (err) {
    console.error('Wishlist toggle error:', err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/wishlist/:productId - Remove item from wishlist
router.delete('/wishlist/:productId', protect, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { productId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }
    
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Remove item from wishlist
    const initialLength = user.wishlist.length;
    user.wishlist = user.wishlist.filter(id => id.toString() !== productId);
    
    if (user.wishlist.length === initialLength) {
      return res.status(404).json({ error: 'Item not found in wishlist' });
    }
    
    await user.save();
    
    // Populate product details for response
    const populatedUser = await User.findById(userId).populate('wishlist');
    res.json({ success: true, wishlist: populatedUser.wishlist });
  } catch (err) {
    console.error('Wishlist remove error:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/wishlist - Get user's wishlist
router.get('/wishlist', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).populate('wishlist');
    res.json({ wishlist: user.wishlist });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router; 