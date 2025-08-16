const Subscriber = require('../models/Subscriber');

// Simple email regex for validation
const emailRegex = /^\S+@\S+\.\S+$/;

exports.subscribe = async (req, res) => {
  const { email } = req.body;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ success: false, message: 'Invalid email format.' });
  }
  try {
    // Check for duplicate
    const existing = await Subscriber.findOne({ email });
    if (existing) {
      return res.status(409).json({ success: false, message: 'You are already subscribed!' });
    }
    await Subscriber.create({ email });
    return res.status(201).json({ success: true, message: 'Thank you for subscribing!' });
  } catch (err) {
    console.error('Subscribe error:', err);
    return res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
}; 