const express = require('express');
const router = express.Router();
const doubtController = require('../controllers/doubtController');
const auth = require('../middleware/auth');
const multer = require('multer');

// Configure multer for temporary file storage
const upload = multer({
    dest: 'uploads/temp/',
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
        // Accept images only
        if (!file.mimetype.startsWith('image/')) {
            cb(new Error('Only image files are allowed!'), false);
            return;
        }
        cb(null, true);
    }
});

router.post('/solve', auth, upload.single('image'), doubtController.solveDoubt);

module.exports = router;
