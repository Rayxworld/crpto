const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['follow_x', 'post_x', 'invite_1', 'invite_3', 'invite_10'], required: true },
  completed: { type: Boolean, default: false },
  withdrawalLevel: { type: Number, enum: [1, 2, 3, 4], required: true }, // 1st, 2nd, 3rd, 4th withdrawal
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Task', taskSchema);
