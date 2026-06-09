const express = require('express');
const router = express.Router();
const { getPatients, togglePatientStatus, deletePatient, updatePatientProfile } = require('../controllers/patientController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Patient profile update
router.put('/profile', protect, authorize('patient'), upload.single('profileImage'), updatePatientProfile);

// Admin-only user management
router.get('/', protect, authorize('admin'), getPatients);
router.patch('/:id/status', protect, authorize('admin'), togglePatientStatus);
router.delete('/:id', protect, authorize('admin'), deletePatient);

module.exports = router;
