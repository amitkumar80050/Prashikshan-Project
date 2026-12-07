const mongoose = require('mongoose');
const logger = require('./logger');
const env = require('./env');

async function connectDB() {
  try {
    if (
      env.nodeEnv === 'production' &&
      (!env.mongoUri || /localhost|127\.0\.0\.1/.test(env.mongoUri))
    ) {
      throw new Error(
        'MONGO_URI points to localhost/127.0.0.1 in production. Set MONGO_URI in Render Environment Variables to your MongoDB Atlas mongodb+srv:// connection string.'
      );
    }
    mongoose.set('strictQuery', true);
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 10000 });
    logger.info(`MongoDB connected: ${mongoose.connection.host}`);
  } catch (err) {
    logger.error(`MongoDB connection failed: ${err.message}`);
    process.exit(1);
  }

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
  });
}

module.exports = connectDB;
