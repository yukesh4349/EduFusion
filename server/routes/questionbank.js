const express = require('express');
const router = express.Router();
const questionBankController = require('../controllers/questionBankController');
const auth = require('../middleware/auth');
const multer = require('multer');

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

router.post('/generate', auth, upload.single('file'), questionBankController.generateQuestionBank);

module.exports = router;
