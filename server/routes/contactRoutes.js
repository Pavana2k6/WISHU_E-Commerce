const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');
const subscribeController = require('../controllers/subscribeController');
// const nodemailer = require('nodemailer'); // Uncomment and configure if email is needed

// POST /api/contact
router.post('/', async (req, res) => {
  const { name, email, subject, message } = req.body;
  // Basic validation
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  // Email format validation
  const emailRegex = /^\S+@\S+\.\S+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email format.' });
  }
  try {
    // Save to MongoDB
    await Contact.create({ name, email, subject, message });

    // Optionally send email to admin (placeholder)
    // if (false) {
    //   // Configure nodemailer and send email here
    // }

    res.status(201).json({ message: 'Contact message received.' });
  } catch (err) {
    res.status(500).json({ error: 'Server error. Please try again later.' });
  }
});

// POST /api/subscribe (newsletter)
router.post('/subscribe', subscribeController.subscribe);

module.exports = router; 