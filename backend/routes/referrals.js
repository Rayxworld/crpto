const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// Middleware to verify JWT
const auth = (req, res, next) => {
  const token = req.header('x-auth-token');
  if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Token is not valid' });
  }
};

// Get user referrals
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('invitedFriends', 'username email createdAt');
    if (!user) return res.status(404).json({ msg: 'User not found' });

    res.json({
      referCode: user.referCode,
      invitedFriends: user.invitedFriends,
      totalReferrals: user.invitedFriends.length
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Use refer code
router.post('/use', async (req, res) => {
  try {
    const { referCode } = req.body;

    const referrer = await User.findOne({ referCode });
    if (!referrer) return res.status(400).json({ msg: 'Invalid refer code' });

    // For now, just return success. In a real app, you'd link the new user to the referrer
    res.json({ msg: 'Refer code applied successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
