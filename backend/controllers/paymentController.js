const crypto = require('crypto');
const Razorpay = require('razorpay');
const Appointment = require('../models/Appointment');
const Payment = require('../models/Payment');
const createNotification = require('../utils/notification');

// Check if Razorpay keys are configured
const isRazorpayConfigured = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  return keyId && keySecret && keyId !== 'rzp_test_placeholder' && keySecret !== 'placeholder_secret';
};

// @desc    Create Razorpay Order
// @route   POST /api/payments/order
// @access  Private/Patient
exports.createOrder = async (req, res, next) => {
  try {
    const { appointmentId } = req.body;

    if (!appointmentId) {
      return res.status(400).json({ success: false, message: 'Please provide appointmentId' });
    }

    const appointment = await Appointment.findById(appointmentId).populate('doctorId', 'name');
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    const amountInPaise = appointment.amount * 100; // Razorpay processes in paise (cents)

    // Check if we are running in simulated mode
    if (!isRazorpayConfigured()) {
      console.log('--- Razorpay running in Sandbox/Simulated mode ---');
      return res.status(200).json({
        success: true,
        isSimulated: true,
        order: {
          id: `order_mock_${Date.now()}_${Math.random().toString(36).substring(7)}`,
          amount: amountInPaise,
          currency: 'INR',
          receipt: appointmentId.toString()
        },
        keyId: 'rzp_test_placeholder'
      });
    }

    // Initialize Razorpay SDK
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });

    const options = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: appointmentId.toString()
    };

    const order = await razorpay.orders.create(options);

    res.status(200).json({
      success: true,
      isSimulated: false,
      order,
      keyId: process.env.RAZORPAY_KEY_ID
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Verify Razorpay Payment Signature
// @route   POST /api/payments/verify
// @access  Private/Patient
exports.verifyPayment = async (req, res, next) => {
  try {
    const { appointmentId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!appointmentId || !razorpay_order_id || !razorpay_payment_id) {
      return res.status(400).json({
        success: false,
        message: 'Missing payment details (appointmentId, razorpay_order_id, razorpay_payment_id)'
      });
    }

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // 1. Verify payment signature
    let isSignatureValid = false;

    if (!isRazorpayConfigured()) {
      // Sandbox mode: Always validate
      isSignatureValid = true;
    } else {
      // Live HMAC check
      const text = `${razorpay_order_id}|${razorpay_payment_id}`;
      const generated_signature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(text)
        .digest('hex');

      isSignatureValid = generated_signature === razorpay_signature;
    }

    if (!isSignatureValid) {
      appointment.paymentStatus = 'Failed';
      await appointment.save();

      return res.status(400).json({
        success: false,
        message: 'Payment verification failed. Invalid signature.'
      });
    }

    // 2. Log transaction in Payment Collection
    const payment = await Payment.create({
      appointmentId,
      amount: appointment.amount,
      transactionId: razorpay_payment_id,
      paymentStatus: 'Paid'
    });

    // 3. Update appointment status
    appointment.paymentStatus = 'Paid';
    // Automatically confirm appointment once paid
    appointment.status = 'Confirmed';
    await appointment.save();

    // 4. Send Notifications
    await createNotification(
      appointment.patientId,
      'User',
      `Payment of ₹${appointment.amount} verified successfully for your appointment on ${appointment.date}. Status: Confirmed.`,
      'Booking'
    );

    await createNotification(
      appointment.doctorId,
      'Doctor',
      `Payment of ₹${appointment.amount} completed by patient for the appointment on ${appointment.date}.`,
      'Booking'
    );

    res.status(200).json({
      success: true,
      message: 'Payment verified and appointment confirmed.',
      data: payment
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get Transaction History
// @route   GET /api/payments/history
// @access  Private (Patient/Admin)
exports.getTransactionHistory = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role === 'patient') {
      // Get payment records where appointment patientId equals current user
      const appointments = await Appointment.find({ patientId: req.user._id });
      const appointmentIds = appointments.map(app => app._id);
      query.appointmentId = { $in: appointmentIds };
    }

    // Admin sees all payments
    const payments = await Payment.find(query)
      .populate({
        path: 'appointmentId',
        populate: [
          { path: 'patientId', select: 'name email' },
          { path: 'doctorId', select: 'name specialty' }
        ]
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments
    });
  } catch (err) {
    next(err);
  }
};
