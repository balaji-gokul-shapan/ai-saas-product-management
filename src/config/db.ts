import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI as string, {
      dbName: process.env.MONGODB_DB || "saas",
    });

    console.log("MongoDB Connected");
  } catch (error) {
    console.log("Database Error:", error);
  }
};

export default connectDB;