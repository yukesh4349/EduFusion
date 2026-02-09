const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const tasksController = require('../controllers/tasksController');

// @route   GET /api/tasks/upcoming
// @desc    Get dynamic upcoming tasks based on user activity
// @access  Private
router.get('/upcoming', auth, tasksController.getUpcomingTasks);

// @route   POST /api/tasks/complete
// @desc    Mark task as completed and award XP
// @access  Private
router.post('/complete', auth, tasksController.completeTask);

module.exports = router;
