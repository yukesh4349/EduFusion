const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');

router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.get('/me', auth, authController.getMe);

// Settings routes
router.put('/update-name', auth, authController.updateName);
router.put('/change-password', auth, authController.changePassword);
router.put('/update-avatar', auth, authController.updateAvatar);
router.put('/update-education-profile', auth, authController.updateEducationProfile);
router.delete('/delete-account', auth, authController.deleteAccount);

module.exports = router;
