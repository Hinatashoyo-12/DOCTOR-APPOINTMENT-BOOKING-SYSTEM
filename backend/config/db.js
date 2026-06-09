const mongoose = require('mongoose');

const connectDB = async () => {
  const primaryUri = process.env.MONGO_URI;
  const fallbackUri = 'mongodb://127.0.0.1:27017/doctor_booking';

  if (primaryUri) {
    try {
      console.log('Attempting to connect to remote MongoDB...');
      const conn = await mongoose.connect(primaryUri, { serverSelectionTimeoutMS: 5000 });
      console.log(`MongoDB Connected (Remote): ${conn.connection.host}`);
      return;
    } catch (error) {
      console.error(`Warning: Failed to connect to remote MongoDB (${error.message})`);
    }
  }

  try {
    console.log('Falling back to local MongoDB...');
    const conn = await mongoose.connect(fallbackUri);
    console.log(`MongoDB Connected (Local): ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
