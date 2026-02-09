const express = require('express');
const router = express.Router();
const deepDiveController = require('../controllers/deepDiveController');
const auth = require('../middleware/auth');

router.post('/', auth, deepDiveController.generateDeepDive);

module.exports = router;
