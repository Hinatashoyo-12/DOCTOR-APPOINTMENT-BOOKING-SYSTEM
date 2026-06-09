const User = require('../models/User');
const fs = require('fs');
const path = require('path');

// @desc    Get all patient users
// @route   GET /api/patients
// @access  Private/Admin
exports.getPatients = async (req, res, next) => {
  try {
    let query = { role: 'patient' };

    // Search by Name or Email
    if (req.query.search) {
      const searchRegex = { $regex: req.query.search, $options: 'i' };
      query.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { phone: searchRegex }
      ];
    }

    const patients = await User.find(query);

    res.status(200).json({
      success: true,
      count: patients.length,
      data: patients
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle patient blocked status
// @route   PATCH /api/patients/:id/status
// @access  Private/Admin
exports.togglePatientStatus = async (req, res, next) => {
  try {
    const patient = await User.findById(req.params.id);
    if (!patient || patient.role === 'admin') {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    patient.isBlocked = !patient.isBlocked;
    await patient.save();

    res.status(200).json({
      success: true,
      message: `Patient account has been ${patient.isBlocked ? 'blocked' : 'unblocked'}`,
      data: patient
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete patient account
// @route   DELETE /api/patients/:id
// @access  Private/Admin
exports.deletePatient = async (req, res, next) => {
  try {
    const patient = await User.findById(req.params.id);
    if (!patient || patient.role === 'admin') {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    // Delete image if exists
    if (patient.profileImage) {
      const imagePath = path.join(__dirname, '..', patient.profileImage);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Patient account deleted successfully'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update patient profile
// @route   PUT /api/patients/profile
// @access  Private/Patient
exports.updatePatientProfile = async (req, res, next) => {
  try {
    const userId = req.user._id;
    let user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { name, phone, age, gender, address, medicalHistory } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (age) updateData.age = Number(age);
    if (gender) updateData.gender = gender;
    if (address) updateData.address = address;
    if (medicalHistory !== undefined) updateData.medicalHistory = medicalHistory;

    // Handle file upload
    if (req.file) {
      // Delete old profile image if exists
      if (user.profileImage) {
        const oldImagePath = path.join(__dirname, '..', user.profileImage);
        if (fs.existsSync(oldImagePath)) {
          try {
            fs.unlinkSync(oldImagePath);
          } catch (e) {
            // Ignore error
          }
        }
      }
      updateData.profileImage = `/uploads/${req.file.filename}`;
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser
    });
  } catch (err) {
    next(err);
  }
};
