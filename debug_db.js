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
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const Message_1 = __importDefault(require("./models/Message"));
const Conversation_1 = __importDefault(require("./models/Conversation"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, "../.env") });
const debug = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield mongoose_1.default.connect(process.env.MONGODB_URI);
        console.log("Connected to DB");
        const conversations = yield Conversation_1.default.find();
        console.log("Conversations count:", conversations.length);
        console.log("Conversations sample:", conversations.slice(0, 2));
        const messages = yield Message_1.default.find();
        console.log("Messages count:", messages.length);
        console.log("Messages sample:", messages.slice(0, 2));
        yield mongoose_1.default.disconnect();
    }
    catch (error) {
        console.error("Debug error:", error);
    }
});
debug();
