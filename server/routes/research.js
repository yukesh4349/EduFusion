const express = require('express');
const router = express.Router();
const researchController = require('../controllers/researchController');
const auth = require('../middleware/auth');

router.post('/deep-search', auth, researchController.deepSearch);
router.post('/download', auth, researchController.downloadSyllabus);

module.exports = router;
