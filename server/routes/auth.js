const express = require('express');
const router = express.Router();
const {
  signup,
  login,
  googleLogin,
  logout,
  getMe
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { uploadAvatar, handleUploadError } = require('../middleware/upload');

// Public routes
router.post('/signup', uploadAvatar, handleUploadError, signup);
router.post('/login', login);
router.post('/google', googleLogin);

// Protected routes
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);

module.exports = router; 