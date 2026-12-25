"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.channelLastMessage = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const chatlistSchema = new mongoose_1.default.Schema({
    channelId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "channels",
        required: [true, 'channelId is required'],
    },
    senderId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "user",
        required: [true, 'senderId is missing'],
    },
    msgId: {
        type: String,
        required: [true, 'messageId is required'],
    },
    message: {
        type: String,
        required: [true, 'message is required'],
    },
    messageType: {
        type: String,
        enum: ["text", "file", "system"],
        default: "text",
    },
    orignalname: {
        type: String,
        default: "",
    },
    mimetype: {
        type: String,
        default: "",
    },
    sizeInKb: {
        type: Number,
        default: 0,
    },
    sizeInMb: {
        type: Number,
        default: 0,
    },
}, { timestamps: true });
exports.channelLastMessage = mongoose_1.default.model("channelChatlist", chatlistSchema);
