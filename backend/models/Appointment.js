const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  date: {
    type: String, // format YYYY-MM-DD
    required: [true, 'Please specify an appointment date']
  },
  time: {
    type: String, // format e.g., '10:00 AM'
    required: [true, 'Please specify an appointment time slot']
  },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
    default: 'Pending'
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Paid', 'Failed'],
    default: 'Pending'
  },
  amount: {
    type: Number,
    required: true
  },
  notes: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Ensure uniqueness of doctor, date, and time slot to prevent double-booking
// Only enforce this for appointments that are not cancelled!
// Since MongoDB unique indexes apply to all documents, we can handle this programmatically in the controller instead to allow re-booking cancelled slots.

module.exports = mongoose.model('Appointment', AppointmentSchema);
