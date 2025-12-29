// routes/deposits.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { TatumSDK, Network } = require('@tatumio/tatum');

// Initialize Tatum SDK
const tatum = TatumSDK.init({
  apiKey: process.env.TATUM_API_KEY,
  network: Network.ETHEREUM_SEPOLIA, // Use testnet for now
});

// Middleware to verify JWT
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });

  try {
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Token is not valid' });
  }
};

// Get deposit address for user
router.get('/address/:chain', auth, async (req, res) => {
  try {
    const { chain } = req.params;
    const user = await User.findById(req.user.id);

    if (!user) return res.status(404).json({ msg: 'User not found' });

    // Check if address already exists for this chain
    if (user.walletAddresses && user.walletAddresses.get(chain)) {
      return res.json({
        address: user.walletAddresses.get(chain),
        chain
      });
    }

    // Generate new address using Tatum
    let network;
    switch (chain.toLowerCase()) {
      case 'ethereum':
      case 'eth':
        network = Network.ETHEREUM;
        break;
      case 'polygon':
        network = Network.POLYGON;
        break;
      case 'solana':
      case 'sol':
        network = Network.SOLANA;
        break;
      case 'bitcoin':
      case 'btc':
        network = Network.BITCOIN;
        break;
      case 'base':
        network = Network.BASE;
        break;
      case 'sui':
        network = Network.SUI;
        break;
      case 'hypertextevm':
        network = Network.HYPER_CHAIN; // Assuming this maps to HypertextEVM
        break;
      default:
        return res.status(400).json({ msg: 'Unsupported chain' });
    }

    // Create Tatum account if not exists
    let account;
    if (!user.tatumAccountId) {
      account = await tatum.account.create({
        currency: 'USDT',
        customer: { externalId: user._id.toString() }
      });
      user.tatumAccountId = account.id;
      await user.save();
    } else {
      account = await tatum.account.get(user.tatumAccountId);
    }

    // Generate deposit address
    const address = await tatum.address.generateDepositAddress(account.id, network);

    // Save address
    if (!user.walletAddresses) user.walletAddresses = new Map();
    user.walletAddresses.set(chain, address.address);
    await user.save();

    res.json({
      address: address.address,
      chain
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Webhook for deposit notifications
router.post('/webhook', async (req, res) => {
  try {
    const { accountId, amount, txId, currency } = req.body;

    // Find user by Tatum account ID
    const user = await User.findOne({ tatumAccountId: accountId });
    if (!user) return res.status(404).json({ msg: 'User not found' });

    // Convert amount to number (assuming USDT)
    const depositAmount = parseFloat(amount);

    // Check minimum deposit
    if (depositAmount < 100) {
      return res.status(400).json({ msg: 'Minimum deposit is $100' });
    }

    // Credit balance
    user.balance += depositAmount;
    user.lastDeposit = new Date();

    // Add to deposit history
    user.depositHistory.push({
      amount: depositAmount,
      chain: currency,
      txHash: txId,
      date: new Date(),
      status: 'confirmed'
    });

    await user.save();

    res.json({ msg: 'Deposit processed' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
