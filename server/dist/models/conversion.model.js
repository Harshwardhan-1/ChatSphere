"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.lastMessage = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const lastmessage = new mongoose_1.default.Schema({
    lastMessageId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
    },
    senderId: {
        type: String,
        required: [true, 'senderId is missing'],
    },
    receiverId: {
        type: String,
        required: [true, 'receiverId is missing'],
    },
    lastmessage: {
        type: String,
        default: "",
    },
    messageType: {
        type: String,
        required: [true, 'message type is missing'],
    },
    createdAt: {
        type: Date,
    },
    updatedAt: {
        type: Date,
    },
    image: {
        type: String,
        default: null,
    },
    video: {
        type: String,
        default: null,
    },
    clearBy: {
        type: [String],
        default: [],
    },
}, { timestamps: true });
exports.lastMessage = mongoose_1.default.model("last_message", lastmessage);
