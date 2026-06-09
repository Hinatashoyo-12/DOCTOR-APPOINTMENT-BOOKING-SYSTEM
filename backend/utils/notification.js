const Notification = require('../models/Notification');

/**
 * Creates a notification in the database.
 * @param {string} recipientId - The ID of the recipient user/doctor.
 * @param {string} recipientModel - 'User' or 'Doctor'.
 * @param {string} message - The message body.
 * @param {string} type - 'Booking' | 'Cancellation' | 'Reminder' | 'System'.
 */
const createNotification = async (recipientId, recipientModel, message, type = 'System') => {
  try {
    await Notification.create({
      recipientId,
      recipientModel,
      message,
      type
    });
    console.log(`Notification created for ${recipientModel} (${recipientId}): ${message}`);
  } catch (err) {
    console.error(`Failed to create notification: ${err.message}`);
  }
};

module.exports = createNotification;
