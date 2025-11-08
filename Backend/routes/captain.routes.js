const express = require('express');
const router = express.Router();
const captainController = require('../controllers/captain.controller');
const { authCaptain } = require('../middlewares/auth.middleware');

router.post('/register', captainController.registerCaptain);
router.post('/login', captainController.loginCaptain);
router.get('/profile', authCaptain, captainController.getCaptainProfile);
router.post('/logout', authCaptain, captainController.logoutCaptain);

module.exports = router;
