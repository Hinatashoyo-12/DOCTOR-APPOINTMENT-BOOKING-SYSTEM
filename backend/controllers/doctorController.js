const Doctor = require('../models/Doctor');
const fs = require('fs');
const path = require('path');

// @desc    Add a new doctor
// @route   POST /api/doctors
// @access  Private/Admin
exports.addDoctor = async (req, res, next) => {
  try {
    const { name, email, password, specialty, qualification, experience, fees, hospital, about, availability } = req.body;

    // Check if email already taken
    const existingDoctor = await Doctor.findOne({ email });
    if (existingDoctor) {
      return res.status(400).json({
        success: false,
        message: 'A doctor with this email already exists'
      });
    }

    let imagePath = '';
    if (req.file) {
      imagePath = `/uploads/${req.file.filename}`;
    }

    // Parse availability if it comes as a JSON string (typical for multipart/form-data)
    let parsedAvailability = availability;
    if (typeof availability === 'string') {
      try {
        parsedAvailability = JSON.parse(availability);
      } catch (err) {
        // Fallback to defaults
      }
    }

    const doctor = await Doctor.create({
      name,
      email,
      password,
      specialty,
      qualification,
      experience: Number(experience),
      fees: Number(fees),
      hospital,
      about,
      availability: parsedAvailability,
      image: imagePath
    });

    res.status(201).json({
      success: true,
      message: 'Doctor added successfully',
      data: doctor
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update doctor details
// @route   PUT /api/doctors/:id
// @access  Private (Admin or Doctor themselves)
exports.updateDoctor = async (req, res, next) => {
  try {
    let doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    // Allow if Admin OR the Doctor themselves
    if (req.user.role !== 'admin' && req.user._id.toString() !== doctor._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this doctor profile'
      });
    }

    const fieldsToUpdate = { ...req.body };

    // If password is being updated, save will trigger the encrypt pre-save middleware
    // If not, delete password field to avoid blank password hashing
    if (!fieldsToUpdate.password) {
      delete fieldsToUpdate.password;
    }

    if (req.file) {
      // Delete old image if it exists
      if (doctor.image) {
        const oldImagePath = path.join(__dirname, '..', doctor.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      fieldsToUpdate.image = `/uploads/${req.file.filename}`;
    }

    // Parse availability if needed
    if (typeof fieldsToUpdate.availability === 'string') {
      try {
        fieldsToUpdate.availability = JSON.parse(fieldsToUpdate.availability);
      } catch (err) {
        delete fieldsToUpdate.availability;
      }
    }

    // Update using findById and then save, to trigger password hashing pre-save if password is changed
    if (fieldsToUpdate.password) {
      doctor.password = fieldsToUpdate.password;
    }

    // Apply other updates
    Object.keys(fieldsToUpdate).forEach(key => {
      if (key !== 'password') {
        doctor[key] = fieldsToUpdate[key];
      }
    });

    await doctor.save();

    // Reload doctor profile
    const updatedDoctor = await Doctor.findById(doctor._id);

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedDoctor
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete doctor
// @route   DELETE /api/doctors/:id
// @access  Private/Admin
exports.deleteDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    // Delete profile image
    if (doctor.image) {
      const imagePath = path.join(__dirname, '..', doctor.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await Doctor.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Doctor profile deleted successfully'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all active doctors (with filters)
// @route   GET /api/doctors
// @access  Public
exports.getDoctors = async (req, res, next) => {
  try {
    // Standard query object
    let query = { isActive: true };

    // Filter by Specialty
    if (req.query.specialty) {
      query.specialty = { $regex: req.query.specialty, $options: 'i' };
    }

    // Filter by Min/Max Fees
    if (req.query.minFees || req.query.maxFees) {
      query.fees = {};
      if (req.query.minFees) query.fees.$gte = Number(req.query.minFees);
      if (req.query.maxFees) query.fees.$lte = Number(req.query.maxFees);
    }

    // Filter by Experience
    if (req.query.experience) {
      query.experience = { $gte: Number(req.query.experience) };
    }

    // Search (Text match on Name or Specialty or Hospital)
    if (req.query.search) {
      const searchRegex = { $regex: req.query.search, $options: 'i' };
      query.$or = [
        { name: searchRegex },
        { specialty: searchRegex },
        { hospital: searchRegex }
      ];
    }

    // Execute query
    const doctors = await Doctor.find(query);

    res.status(200).json({
      success: true,
      count: doctors.length,
      data: doctors
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single doctor by ID
// @route   GET /api/doctors/:id
// @access  Public
exports.getSingleDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    res.status(200).json({
      success: true,
      data: doctor
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle doctor active/inactive status
// @route   PATCH /api/doctors/:id/status
// @access  Private/Admin
exports.toggleDoctorStatus = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    doctor.isActive = !doctor.isActive;
    await doctor.save();

    res.status(200).json({
      success: true,
      message: `Doctor account has been ${doctor.isActive ? 'activated' : 'deactivated'}`,
      data: doctor
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get booked slots for a doctor on a specific date
// @route   GET /api/doctors/:id/booked-slots
// @access  Public
exports.getBookedSlots = async (req, res, next) => {
  try {
    const { date } = req.query;
    if (!date) {
      return res.status(400).json({ success: false, message: 'Please provide a date query parameter' });
    }

    const appointments = await require('../models/Appointment').find({
      doctorId: req.params.id,
      date,
      status: { $ne: 'Cancelled' }
    }).select('time');

    const bookedSlots = appointments.map(app => app.time);

    res.status(200).json({
      success: true,
      bookedSlots
    });
  } catch (err) {
    next(err);
  }
};

