const express = require('express');
const router = express.Router();
const studyPlanController = require('../controllers/studyPlanController');
const auth = require('../middleware/auth');

router.post('/generate', auth, studyPlanController.generateStudyPlan);

module.exports = router;
