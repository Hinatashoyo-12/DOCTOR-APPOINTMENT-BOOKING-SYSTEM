const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const createNotification = require('../utils/notification');

// @desc    Book an appointment
// @route   POST /api/appointments
// @access  Private/Patient
exports.bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, time, notes } = req.body;

    if (!doctorId || !date || !time) {
      return res.status(400).json({
        success: false,
        message: 'Please provide doctorId, date, and time slot'
      });
    }

    // 1. Check if doctor exists and is active
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found or is currently inactive'
      });
    }

    // 2. Prevent booking in past dates
    const todayStr = new Date().toISOString().split('T')[0];
    if (date < todayStr) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book appointments for past dates'
      });
    }

    // 3. Verify slot availability with doctor schedule
    const [year, month, day] = date.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day);
    const dayOfWeek = dateObj.toLocaleDateString('en-US', { weekday: 'long' });

    if (!doctor.availability.days.includes(dayOfWeek)) {
      return res.status(400).json({
        success: false,
        message: `Dr. ${doctor.name} is not available on ${dayOfWeek}s`
      });
    }

    if (!doctor.availability.slots.includes(time)) {
      return res.status(400).json({
        success: false,
        message: `Time slot ${time} is not available for Dr. ${doctor.name}`
      });
    }

    // 4. Prevent double-booking (check for any existing active bookings)
    const existingBooking = await Appointment.findOne({
      doctorId,
      date,
      time,
      status: { $ne: 'Cancelled' }
    });

    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message: 'This time slot has already been booked'
      });
    }

    // 5. Create appointment
    const appointment = await Appointment.create({
      patientId: req.user._id,
      doctorId,
      date,
      time,
      amount: doctor.fees,
      notes,
      status: 'Pending',
      paymentStatus: 'Pending'
    });

    // 6. Notify doctor
    await createNotification(
      doctorId,
      'Doctor',
      `New appointment request booked by ${req.user.name} for ${date} at ${time}.`,
      'Booking'
    );

    // 7. Notify patient
    await createNotification(
      req.user._id,
      'User',
      `Your appointment with Dr. ${doctor.name} on ${date} at ${time} is booked. Status: Pending.`,
      'Booking'
    );

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      data: appointment
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Cancel appointment
// @route   PATCH /api/appointments/:id/cancel
// @access  Private
exports.cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    const doctor = await Doctor.findById(appointment.doctorId);
    const patient = await User.findById(appointment.patientId);

    // Authorization checks
    // Patients can cancel their own, Doctors can cancel their own, Admins can cancel any
    if (req.user.role === 'patient' && appointment.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this appointment' });
    }

    if (req.user.role === 'doctor' && appointment.doctorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this appointment' });
    }

    if (appointment.status === 'Completed') {
      return res.status(400).json({ success: false, message: 'Cannot cancel a completed appointment' });
    }

    appointment.status = 'Cancelled';
    await appointment.save();

    // Notify patient
    if (patient) {
      await createNotification(
        patient._id,
        'User',
        `Your appointment with Dr. ${doctor ? doctor.name : 'Doctor'} on ${appointment.date} has been cancelled.`,
        'Cancellation'
      );
    }

    // Notify doctor
    if (doctor) {
      await createNotification(
        doctor._id,
        'Doctor',
        `Appointment with patient ${patient ? patient.name : 'Patient'} on ${appointment.date} has been cancelled.`,
        'Cancellation'
      );
    }

    res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: appointment
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update appointment status (accept, complete)
// @route   PATCH /api/appointments/:id/status
// @access  Private (Doctor/Admin)
exports.updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body; // Confirmed, Completed, Cancelled

    if (!['Confirmed', 'Completed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment status' });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Only Doctor or Admin can edit this status
    if (req.user.role === 'doctor' && appointment.doctorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this appointment' });
    }

    if (appointment.status === 'Cancelled' || appointment.status === 'Completed') {
      return res.status(400).json({
        success: false,
        message: `Cannot change status of an appointment that is already ${appointment.status.toLowerCase()}`
      });
    }

    appointment.status = status;
    await appointment.save();

    // Notify Patient
    const doctor = await Doctor.findById(appointment.doctorId);
    await createNotification(
      appointment.patientId,
      'User',
      `Your appointment with Dr. ${doctor ? doctor.name : 'Doctor'} on ${appointment.date} has been ${status.toLowerCase()}.`,
      'Booking'
    );

    res.status(200).json({
      success: true,
      message: `Appointment marked as ${status.toLowerCase()}`,
      data: appointment
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get logged in patient's appointments
// @route   GET /api/appointments/patient
// @access  Private/Patient
exports.getPatientAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user._id })
      .populate('doctorId', 'name specialty qualification experience fees hospital image rating')
      .sort({ date: -1, time: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get logged in doctor's appointments
// @route   GET /api/appointments/doctor
// @access  Private/Doctor
exports.getDoctorAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ doctorId: req.user._id })
      .populate('patientId', 'name email phone age gender profileImage medicalHistory')
      .sort({ date: -1, time: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all appointments (Admin)
// @route   GET /api/appointments
// @access  Private/Admin
exports.getAllAppointments = async (req, res, next) => {
  try {
    let query = {};

    // Filter by Date
    if (req.query.date) {
      query.date = req.query.date;
    }

    // Filter by Doctor
    if (req.query.doctorId) {
      query.doctorId = req.query.doctorId;
    }

    // Filter by Status
    if (req.query.status) {
      query.status = req.query.status;
    }

    const appointments = await Appointment.find(query)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialty fees')
      .sort({ date: -1, time: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (err) {
    next(err);
  }
};
