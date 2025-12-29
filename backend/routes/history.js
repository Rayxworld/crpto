// routes/history.js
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

// Get user history
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('depositHistory withdrawalHistory');
    const transactions = [
      ...user.depositHistory.map(d => ({ ...d.toObject(), type: 'deposit' })),
      ...user.withdrawalHistory.map(w => ({ ...w.toObject(), type: 'withdrawal' })),
      // Add referrals if needed
    ];
    res.json(transactions);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
