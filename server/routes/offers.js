const express = require('express');
const router = express.Router();
const Offer = require('../models/Offer');

// @desc    Get all valid offers
// @route   GET /api/offers
// @access  Public
router.get('/', async (req, res) => {
  try {
    const offers = await Offer.findValidOffers();
    res.json({
      success: true,
      data: offers
    });
  } catch (error) {
    console.error('Get offers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching offers'
    });
  }
});

// @desc    Get offer by code
// @route   GET /api/offers/code/:code
// @access  Public
router.get('/code/:code', async (req, res) => {
  try {
    const offer = await Offer.findByCode(req.params.code);
    
    if (!offer) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found'
      });
    }
    
    res.json({
      success: true,
      data: offer
    });
  } catch (error) {
    console.error('Get offer error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching offer'
    });
  }
});

module.exports = router; 