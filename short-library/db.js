const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Looks at .env file for MONGO_URI
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1); // Error code just in case
  }
};

module.exports = connectDB;