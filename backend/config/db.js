const mongoose = require("mongoose");

const connectDB = async () => {
  // Support both names so older .env files continue to work.
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!uri) {
    throw new Error(
      "MongoDB connection string is missing. Create backend/.env and set MONGO_URI=your_connection_string"
    );
  }

  try {
    await mongoose.connect(uri);
    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ MongoDB Connection Failed:", error.message);
    throw error;
  }
};

module.exports = connectDB;
