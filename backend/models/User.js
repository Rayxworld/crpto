// Import Mongoose for MongoDB object modeling
const mongoose = require('mongoose');

// Define the User schema for storing user information in the database
const userSchema = new mongoose.Schema({
  // Basic user authentication fields
  username: { type: String, required: true, unique: true }, // Unique username for login
  email: { type: String, required: true, unique: true }, // Unique email address
  password: { type: String, required: true }, // Hashed password for authentication

  // Financial fields
  balance: { type: Number, default: 0 }, // Current USDT balance in the system

  // Referral system fields
  referralCode: { type: String, unique: true }, // Unique code for referral tracking
  referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Reference to referrer
  invitedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Array of referred users

  // Withdrawal system fields
  withdrawalLevel: { type: Number, default: 0 }, // Current withdrawal level (0-4)
  lastWithdrawalDate: { type: Date }, // Date of last withdrawal for time locks

  // Task completion tracking
  tasksCompleted: [{
    taskId: String, // ID of the completed task
    completedAt: Date, // Timestamp of completion
    verified: { type: Boolean, default: false } // Whether task was verified by admin
  }],

  // Deposit tracking
  lastDeposit: { type: Date }, // Date of last deposit

  // Wallet integration fields
  walletAddresses: { type: Map, of: String }, // Map of blockchain -> deposit address
  tatumAccountId: { type: String }, // Tatum account ID for blockchain operations

  // Transaction history arrays
  depositHistory: [{
    amount: Number, // Deposit amount in USDT
    chain: String, // Blockchain network (e.g., 'ETH', 'BSC')
    txHash: String, // Transaction hash on blockchain
    date: Date, // Deposit timestamp
    status: String // Status: 'pending', 'confirmed', 'failed'
  }],
  withdrawalHistory: [{
    amount: Number, // Withdrawal amount in USDT
    chain: String, // Blockchain network
    address: String, // Destination wallet address
    txHash: String, // Transaction hash on blockchain
    date: Date, // Withdrawal timestamp
    status: String, // Status: 'pending', 'processing', 'completed', 'failed'
    level: Number, // Withdrawal level at time of request
    tasksCompleted: Boolean, // Whether required tasks were completed
    timeLockExpiry: Date // When time lock expires for processing
  }],

  // Metadata
  createdAt: { type: Date, default: Date.now } // Account creation timestamp
});

// Export the User model for use in other parts of the application
module.exports = mongoose.model('User', userSchema);
