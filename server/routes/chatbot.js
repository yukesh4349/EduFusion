const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/chatbotController');
const auth = require('../middleware/auth');

// Chatbot is available to all users (authenticated or not)
router.post('/query', chatbotController.queryChatbot);

module.exports = router;
