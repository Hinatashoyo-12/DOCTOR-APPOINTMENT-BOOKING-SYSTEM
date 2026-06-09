const express = require('express');
const router = express.Router();
const { addDoctor, updateDoctor, deleteDoctor, getDoctors, getSingleDoctor, toggleDoctorStatus, getBookedSlots } = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public routes
router.get('/', getDoctors);
router.get('/:id', getSingleDoctor);
router.get('/:id/booked-slots', getBookedSlots);

// Admin-only: Add and manage doctors
router.post('/', protect, authorize('admin'), upload.single('image'), addDoctor);
router.delete('/:id', protect, authorize('admin'), deleteDoctor);
router.patch('/:id/status', protect, authorize('admin'), toggleDoctorStatus);

// Doctor or Admin: Update profile
router.put('/:id', protect, upload.single('image'), updateDoctor);

module.exports = router;
