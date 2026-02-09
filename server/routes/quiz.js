const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');
const auth = require('../middleware/auth');

router.post('/generate', auth, quizController.generateQuiz);
router.post('/save', auth, quizController.saveQuizResult);
router.get('/history', auth, quizController.getHistory);

module.exports = router;
