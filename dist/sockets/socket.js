"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupSocket = void 0;
const Message_1 = __importDefault(require("../models/Message"));
const Conversation_1 = __importDefault(require("../models/Conversation"));
const setupSocket = (io) => {
    io.on("connection", (socket) => {
        console.log(`User connected: ${socket.id}`);
        // Join a conversation room
        socket.on("join_conversation", (conversationId) => {
            socket.join(conversationId);
            console.log(`User joined room: ${conversationId}`);
        });
        // Handle sending messages
        socket.on("send_message", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const { conversationId, senderId, text } = data;
                // 1. Save message to database
                const newMessage = yield Message_1.default.create({
                    conversationId,
                    senderId,
                    text,
                });
                // 2. Update last message in conversation
                yield Conversation_1.default.findByIdAndUpdate(conversationId, {
                    lastMessage: newMessage._id,
                });
                // 3. Emit to everyone in the room (including sender for confirmation)
                io.to(conversationId).emit("receive_message", newMessage);
            }
            catch (error) {
                console.error("Socket error:", error);
            }
        }));
        socket.on("disconnect", () => {
            console.log("User disconnected");
        });
    });
};
exports.setupSocket = setupSocket;
