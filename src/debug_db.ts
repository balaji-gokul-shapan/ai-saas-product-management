import mongoose from "mongoose";
import dotenv from "dotenv";
import Message from "./models/Message";
import Conversation from "./models/Conversation";

import path from "path";
dotenv.config({ path: path.resolve(__dirname, "../.env") });


const debug = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI as string);
    console.log("Connected to DB");

    const conversations = await Conversation.find();
    console.log("Conversations count:", conversations.length);
    console.log("Conversations sample:", conversations.slice(0, 2));

    const messages = await Message.find();
    console.log("Messages count:", messages.length);
    console.log("Messages sample:", messages.slice(0, 2));

    await mongoose.disconnect();
  } catch (error) {
    console.error("Debug error:", error);
  }
};

debug();
