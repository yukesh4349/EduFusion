const express = require('express');
const router = express.Router();
const mindmapController = require('../controllers/mindmapController');
const auth = require('../middleware/auth');

router.post('/generate', auth, mindmapController.generateMindmap);
router.get('/:id', auth, mindmapController.getMindmap);

module.exports = router;
