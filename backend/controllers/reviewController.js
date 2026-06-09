const Review = require('../models/Review');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

// @desc    Add a review for a doctor
// @route   POST /api/reviews
// @access  Private/Patient
exports.addReview = async (req, res, next) => {
  try {
    const { doctorId, appointmentId, rating, comment } = req.body;

    if (!doctorId || !appointmentId || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: 'Please provide doctorId, appointmentId, rating, and comment'
      });
    }

    // Check if appointment exists, belongs to patient, and is completed
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (appointment.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only review doctors for appointments you scheduled'
      });
    }

    if (appointment.status !== 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'You can only review a doctor after the appointment is marked completed'
      });
    }

    // Check if review already exists for this appointment
    const reviewExists = await Review.findOne({ appointmentId });
    if (reviewExists) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this appointment'
      });
    }

    // Create review
    const review = await Review.create({
      userId: req.user._id,
      doctorId,
      appointmentId,
      rating: Number(rating),
      comment
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: review
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get reviews for a doctor
// @route   GET /api/reviews/doctor/:doctorId
// @access  Public
exports.getDoctorReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ doctorId: req.params.doctorId })
      .populate('userId', 'name profileImage')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (err) {
    next(err);
  }
};
