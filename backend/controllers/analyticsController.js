const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

// @desc    Get system metrics for Admin dashboard
// @route   GET /api/analytics/admin
// @access  Private/Admin
exports.getAdminAnalytics = async (req, res, next) => {
  try {
    // Basic counts
    const totalUsers = await User.countDocuments({ role: 'patient' });
    const totalDoctors = await Doctor.countDocuments();
    const totalAppointments = await Appointment.countDocuments();

    // Calculate total revenue
    const revenueStats = await Appointment.aggregate([
      { $match: { paymentStatus: 'Paid' } },
      { $group: { _id: null, totalRevenue: { $sum: '$amount' } } }
    ]);
    const totalRevenue = revenueStats.length > 0 ? revenueStats[0].totalRevenue : 0;

    // Aggregate monthly bookings and revenue
    const monthlyStats = await Appointment.aggregate([
      { $group: {
          _id: { $substr: ['$date', 0, 7] }, // YYYY-MM
          appointments: { $sum: 1 },
          revenue: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'Paid'] }, '$amount', 0]
            }
          }
        }
      },
      { $sort: { _id: 1 } },
      { $limit: 12 }
    ]);

    // Format monthly data for charts
    const monthlyTrends = monthlyStats.map(item => ({
      month: item._id,
      appointments: item.appointments,
      revenue: item.revenue
    }));

    // Find top-performing (most booked) doctors
    const doctorStats = await Appointment.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      { $group: { _id: '$doctorId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Populate doctor names
    const populatedDoctorStats = await Promise.all(
      doctorStats.map(async (item) => {
        const doc = await Doctor.findById(item._id).select('name specialty image');
        return {
          doctor: doc,
          bookingsCount: item.count
        };
      })
    );

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalDoctors,
          totalAppointments,
          totalRevenue
        },
        monthlyTrends,
        topDoctors: populatedDoctorStats
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get earnings and appointment trends for Doctor dashboard
// @route   GET /api/analytics/doctor
// @access  Private/Doctor
exports.getDoctorAnalytics = async (req, res, next) => {
  try {
    const doctorId = req.user._id;

    // Basic counts for this doctor
    const totalAppointments = await Appointment.countDocuments({ doctorId });
    const pendingAppointments = await Appointment.countDocuments({ doctorId, status: 'Pending' });
    const completedAppointments = await Appointment.countDocuments({ doctorId, status: 'Completed' });
    const cancelledAppointments = await Appointment.countDocuments({ doctorId, status: 'Cancelled' });

    // Calculate doctor total earnings
    const earningsStats = await Appointment.aggregate([
      { $match: { doctorId: doctorId, paymentStatus: 'Paid' } },
      { $group: { _id: null, totalEarnings: { $sum: '$amount' } } }
    ]);
    const totalEarnings = earningsStats.length > 0 ? earningsStats[0].totalEarnings : 0;

    // Monthly stats for this doctor
    const monthlyStats = await Appointment.aggregate([
      { $match: { doctorId: doctorId } },
      { $group: {
          _id: { $substr: ['$date', 0, 7] }, // YYYY-MM
          appointments: { $sum: 1 },
          earnings: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'Paid'] }, '$amount', 0]
            }
          }
        }
      },
      { $sort: { _id: 1 } },
      { $limit: 12 }
    ]);

    const monthlyTrends = monthlyStats.map(item => ({
      month: item._id,
      appointments: item.appointments,
      earnings: item.earnings
    }));

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalAppointments,
          pendingAppointments,
          completedAppointments,
          cancelledAppointments,
          totalEarnings
        },
        monthlyTrends
      }
    });
  } catch (err) {
    next(err);
  }
};
