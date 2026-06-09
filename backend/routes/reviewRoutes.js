const express = require('express');
const router = express.Router();
const { addReview, getDoctorReviews } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('patient'), addReview);
router.get('/doctor/:doctorId', getDoctorReviews);

module.exports = router;
