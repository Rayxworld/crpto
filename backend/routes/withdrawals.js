const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Task = require('../models/Task');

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

// POST /api/withdrawals - Create a new withdrawal request
// Requires authentication and validates withdrawal conditions
router.post('/', auth, async (req, res) => {
  try {
    // Extract withdrawal details from request body
    const { amount, address, chain } = req.body;

    // Find the authenticated user in the database
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    // Validate withdrawal amount
    const withdrawalAmount = parseFloat(amount);
    if (withdrawalAmount <= 0) return res.status(400).json({ msg: 'Invalid amount' });

    // Check if user has sufficient balance
    if (user.balance < withdrawalAmount) return res.status(400).json({ msg: 'Insufficient balance' });

    // Determine withdrawal sequence number
    const withdrawalCount = user.withdrawalHistory.length + 1;
    const now = new Date();

    // Enforce time-based withdrawal restrictions based on withdrawal level
    if (withdrawalCount === 1) {
      // First withdrawal requires 24 hours after last deposit
      if (!user.lastDeposit || now - user.lastDeposit < 24 * 60 * 60 * 1000) {
        return res.status(400).json({ msg: '1st withdrawal available 24 hours after deposit' });
      }
    } else if (withdrawalCount === 2) {
      // Second withdrawal requires 48 hours after first withdrawal
      const lastWithdrawal = user.withdrawalHistory[user.withdrawalHistory.length - 1];
      if (now - lastWithdrawal.date < 48 * 60 * 60 * 1000) {
        return res.status(400).json({ msg: '2nd withdrawal available 48 hours after 1st withdrawal' });
      }
      // Verify completion of required tasks for level 2
      const tasksCompleted = await Task.find({ user: req.user.id, withdrawalLevel: 2, completed: true });
      if (tasksCompleted.length < 3) { // Requires: follow_x, post_x, invite_1
        return res.status(400).json({ msg: 'Complete all tasks for 2nd withdrawal' });
      }
    } else if (withdrawalCount === 3) {
      // Third withdrawal requires 72 hours after second withdrawal
      const lastWithdrawal = user.withdrawalHistory[user.withdrawalHistory.length - 1];
      if (now - lastWithdrawal.date < 72 * 60 * 60 * 1000) {
        return res.status(400).json({ msg: '3rd withdrawal available 72 hours after 2nd withdrawal' });
      }
      // Verify completion of required tasks for level 3
      const tasksCompleted = await Task.find({ user: req.user.id, withdrawalLevel: 3, completed: true });
      if (tasksCompleted.length < 2) { // Requires: post_x, invite_3
        return res.status(400).json({ msg: 'Complete all tasks for 3rd withdrawal' });
      }
    } else if (withdrawalCount === 4) {
      // Fourth withdrawal requires 142 hours after third withdrawal
      const lastWithdrawal = user.withdrawalHistory[user.withdrawalHistory.length - 1];
      if (now - lastWithdrawal.date < 142 * 60 * 60 * 1000) {
        return res.status(400).json({ msg: '4th withdrawal available 142 hours after 3rd withdrawal' });
      }
      // Verify completion of required tasks for level 4
      const tasksCompleted = await Task.find({ user: req.user.id, withdrawalLevel: 4, completed: true });
      if (tasksCompleted.length < 1) { // Requires: invite_10
        return res.status(400).json({ msg: 'Complete all tasks for 4th withdrawal' });
      }
    }

    // Create withdrawal record with pending status (requires admin approval)
    user.withdrawalHistory.push({
      amount: withdrawalAmount,
      chain,
      address,
      date: now,
      status: 'pending', // Status will be updated by admin
      tasksCompleted: withdrawalCount > 1 // Tasks required for withdrawals 2-4
    });

    // Save updated user data
    await user.save();

    // Return success response with updated balance
    res.json({ msg: 'Withdrawal request submitted', balance: user.balance });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Admin approve withdrawal
router.post('/approve/:withdrawalId', auth, async (req, res) => {
  try {
    // TODO: Add admin check - for now assume admin
    const { withdrawalId } = req.params;
    const user = await User.findOne({ 'withdrawalHistory._id': withdrawalId });

    if (!user) return res.status(404).json({ msg: 'Withdrawal not found' });

    const withdrawal = user.withdrawalHistory.id(withdrawalId);
    if (!withdrawal || withdrawal.status !== 'pending') return res.status(400).json({ msg: 'Invalid withdrawal' });

    // Check if tasks completed
    if (!withdrawal.tasksCompleted) {
      return res.status(400).json({ msg: 'Tasks not completed' });
    }

    // Send via Tatum (placeholder - implement actual Tatum send)
    // const tx = await tatum.transaction.send({...});

    // For now, mark as completed
    withdrawal.status = 'completed';
    withdrawal.txHash = 'placeholder_tx_hash'; // Replace with actual tx hash
    user.balance -= withdrawal.amount;

    await user.save();

    res.json({ msg: 'Withdrawal completed', txHash: withdrawal.txHash });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Get user withdrawals
router.get('/', auth, async (req, res) => {
  try {
    const withdrawals = await Transaction.find({ user: req.user.id, type: 'withdrawal' }).sort({ createdAt: -1 });
    res.json(withdrawals);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
