const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const downloadController = require('../controllers/downloadController');

// @route   POST /api/download/docx
// @desc    Generate and download DOCX document
// @access  Private
router.post('/docx', auth, downloadController.generateDOCX);

// @route   POST /api/download/pdf  
// @desc    Generate and download PDF document
// @access  Private
router.post('/pdf', auth, downloadController.generatePDF);

module.exports = router;
