const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  appointmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
    required: true
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: [true, 'Please add a rating between 1 and 5']
  },
  comment: {
    type: String,
    required: [true, 'Please add a review comment']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate average rating and total ratings for a doctor
ReviewSchema.statics.getAverageRating = async function(doctorId) {
  const obj = await this.aggregate([
    {
      $match: { doctorId: doctorId }
    },
    {
      $group: {
        _id: '$doctorId',
        averageRating: { $avg: '$rating' },
        totalRatings: { $sum: 1 }
      }
    }
  ]);

  try {
    if (obj.length > 0) {
      await this.model('Doctor').findByIdAndUpdate(doctorId, {
        rating: Math.round(obj[0].averageRating * 10) / 10,
        totalRatings: obj[0].totalRatings
      });
    } else {
      await this.model('Doctor').findByIdAndUpdate(doctorId, {
        rating: 0,
        totalRatings: 0
      });
    }
  } catch (err) {
    console.error(`Error calculating average rating: ${err}`);
  }
};

// Recalculate rating after save
ReviewSchema.post('save', async function() {
  await this.constructor.getAverageRating(this.doctorId);
});

module.exports = mongoose.model('Review', ReviewSchema);
