const express = require('express');
const router = express.Router();
const { getAdminAnalytics, getDoctorAnalytics } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/admin', protect, authorize('admin'), getAdminAnalytics);
router.get('/doctor', protect, authorize('doctor'), getDoctorAnalytics);

module.exports = router;
