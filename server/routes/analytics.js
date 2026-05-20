const express = require('express');
const router = express.Router();
const { getTransparencyData, getUserStats } = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

router.get('/transparency', getTransparencyData);
router.get('/user-stats', protect, getUserStats);

module.exports = router;



