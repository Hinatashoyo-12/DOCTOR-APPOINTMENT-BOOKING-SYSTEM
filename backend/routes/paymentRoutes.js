const express = require('express');
const router = express.Router();
const { createOrder, verifyPayment, getTransactionHistory } = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/order', protect, authorize('patient'), createOrder);
router.post('/verify', protect, authorize('patient'), verifyPayment);
router.get('/history', protect, authorize('patient', 'admin'), getTransactionHistory);

module.exports = router;
