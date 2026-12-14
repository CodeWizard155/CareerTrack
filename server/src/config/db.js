import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.error('MongoDB connection error: MONGO_URI is not set');
    console.error(' - Add MONGO_URI to server/.env, e.g. MONGO_URI=mongodb://127.0.0.1:27017/careertrack');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`MongoDB connected: ${conn.connection.host}:${conn.connection.port}/${conn.connection.name}`);
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message}`);
    console.error(' - Check that MongoDB Compass is running at 127.0.0.1:27017 and careertrack database exists');
    process.exit(1);
  }
};

export default connectDB;