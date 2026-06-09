const express = require('express');
const router = express.Router();
const { bookAppointment, cancelAppointment, updateAppointmentStatus, getPatientAppointments, getDoctorAppointments, getAllAppointments } = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Book a new appointment
router.post('/', protect, authorize('patient'), bookAppointment);

// Cancel an appointment (Patient, Doctor, or Admin)
router.patch('/:id/cancel', protect, cancelAppointment);

// Update status (Accept/Complete) - Doctor or Admin
router.patch('/:id/status', protect, authorize('doctor', 'admin'), updateAppointmentStatus);

// Role-based retrieval
router.get('/patient', protect, authorize('patient'), getPatientAppointments);
router.get('/doctor', protect, authorize('doctor'), getDoctorAppointments);

// Admin-only global list
router.get('/', protect, authorize('admin'), getAllAppointments);

module.exports = router;
