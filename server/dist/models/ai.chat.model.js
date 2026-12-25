"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiChatList = exports.aiChat = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const chat = new mongoose_1.default.Schema({
    senderId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "user",
        required: [true, 'senderId is required'],
    },
    chatId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "aiChatList",
        required: [true, 'chatId is required'],
    },
    message: {
        type: String,
        trim: true,
        required: [true, 'message field is required'],
        minLength: [1, 'message should be atleast consist of 1 character'],
    },
    role: {
        type: String,
        enum: ["user", "ai"],
        default: "user",
    },
    emoji: {
        type: String,
        default: "",
    },
}, { timestamps: true });
exports.aiChat = mongoose_1.default.model("ai_chat", chat);
const chatlist = new mongoose_1.default.Schema({
    userId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        required: [true, 'userId is required'],
    },
    message: {
        type: String,
        required: [true, 'chatlist message is required'],
    },
}, { timestamps: true });
exports.aiChatList = mongoose_1.default.model("aiChatList", chatlist);
