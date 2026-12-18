const mongoose = require('mongoose');

/**
 * Connects the Express application to MongoDB using Mongoose.
 * @param {string} mongoUri - The MongoDB connection string from .env
 */
const connectDB = async (mongoUri) => {
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};

module.exports = connectDB;
