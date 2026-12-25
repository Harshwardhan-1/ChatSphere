"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.channelMessage = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const message = new mongoose_1.default.Schema({
    channelId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "channels",
        required: [true, 'channel id is required'],
    },
    senderId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "user",
        required: [true, 'senderId is required'],
    },
    message: {
        type: String,
        required: [true, 'message field cannot empty'],
    },
    messageType: {
        type: String,
        enum: ["text", "file", "system", "poll"],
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
    isEdited: {
        type: Boolean,
        default: false,
    },
    hideIt: {
        type: [String],
        default: [],
    },
    reaction: [
        {
            userId: {
                type: mongoose_1.default.Schema.Types.ObjectId,
                ref: "user",
            },
            emoji: {
                type: String,
                default: "",
            },
        },
    ],
    seenBy: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "user",
        },
    ],
    expiresAt: {
        type: Date,
        required: [true, 'expires At is missing'],
    },
}, { timestamps: true });
message.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
exports.channelMessage = mongoose_1.default.model("channel_message", message);
