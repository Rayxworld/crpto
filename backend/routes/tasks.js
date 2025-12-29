// Import required modules for task management routes
const express = require('express'); // Web framework for handling HTTP requests
const jwt = require('jsonwebtoken'); // Library for JSON Web Token verification
const Task = require('../models/Task'); // Task model for database operations
const User = require('../models/User'); // User model for user-related operations

// Create Express router instance for task routes
const router = express.Router();

// Middleware function to authenticate and verify JWT tokens
// This ensures only authenticated users can access protected task endpoints
const auth = (req, res, next) => {
  // Extract token from request headers
  const token = req.header('x-auth-token');
  // Return error if no token provided
  if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });

  try {
    // Verify and decode the JWT token using secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    // Attach decoded user information to request object
    req.user = decoded.user;
    // Proceed to next middleware/route handler
    next();
  } catch (err) {
    // Return error for invalid tokens
    res.status(401).json({ msg: 'Token is not valid' });
  }
};

// Get user tasks
router.get('/', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Complete task
router.put('/:id/complete', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ msg: 'Task not found' });

    if (task.user.toString() !== req.user.id) return res.status(401).json({ msg: 'Not authorized' });

    task.completed = true;
    await task.save();

    res.json(task);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Create tasks for withdrawal level
router.post('/create/:level', auth, async (req, res) => {
  try {
    const level = parseInt(req.params.level);
    let tasks = [];

    if (level === 2) {
      tasks = [
        { type: 'follow_x', withdrawalLevel: 2 },
        { type: 'post_x', withdrawalLevel: 2 },
        { type: 'invite_1', withdrawalLevel: 2 }
      ];
    } else if (level === 3) {
      tasks = [
        { type: 'post_x', withdrawalLevel: 3 },
        { type: 'invite_3', withdrawalLevel: 3 }
      ];
    } else if (level === 4) {
      tasks = [
        { type: 'invite_10', withdrawalLevel: 4 }
      ];
    }

    const createdTasks = [];
    for (const taskData of tasks) {
      const task = new Task({
        user: req.user.id,
        ...taskData
      });
      await task.save();
      createdTasks.push(task);
    }

    res.json(createdTasks);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
