const Notification = require('../models/Notification');

// @desc    Get notifications for logged-in user
// @route   GET /api/notifications
// @access  Private
exports.getNotifications = async (req, res, next) => {
  try {
    const recipientId = req.user._id;
    // Determine target collection model based on role
    const recipientModel = req.user.role === 'doctor' ? 'Doctor' : 'User';

    const notifications = await Notification.find({ recipientId, recipientModel })
      .sort({ createdAt: -1 })
      .limit(50); // Get latest 50

    res.status(200).json({
      success: true,
      count: notifications.length,
      data: notifications
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Mark notifications as read
// @route   PUT /api/notifications/read
// @access  Private
exports.markAsRead = async (req, res, next) => {
  try {
    const recipientId = req.user._id;
    const recipientModel = req.user.role === 'doctor' ? 'Doctor' : 'User';
    const { id } = req.body;

    if (id) {
      // Mark specific notification as read
      await Notification.findOneAndUpdate(
        { _id: id, recipientId, recipientModel },
        { isRead: true }
      );
    } else {
      // Mark all notifications as read
      await Notification.updateMany(
        { recipientId, recipientModel, isRead: false },
        { isRead: true }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Notifications marked as read'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete/Clear all notifications
// @route   DELETE /api/notifications
// @access  Private
exports.clearNotifications = async (req, res, next) => {
  try {
    const recipientId = req.user._id;
    const recipientModel = req.user.role === 'doctor' ? 'Doctor' : 'User';

    await Notification.deleteMany({ recipientId, recipientModel });

    res.status(200).json({
      success: true,
      message: 'All notifications cleared successfully'
    });
  } catch (err) {
    next(err);
  }
};
