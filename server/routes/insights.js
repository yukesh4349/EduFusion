const express = require('express');
const router = express.Router();
const insightsController = require('../controllers/insightsController');

// @route   GET /api/insights/daily
// @desc    Get daily rotating insight
// @access  Public (anyone can get motivation)
router.get('/daily', insightsController.getDailyInsight);

module.exports = router;
