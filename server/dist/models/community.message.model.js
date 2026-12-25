"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.communityMsg = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const communityMessage = new mongoose_1.default.Schema({
    communityId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "community",
        required: [true, 'communityId is required'],
    },
    senderId: {
        type: String,
        required: [true, 'senderId is required'],
    },
    message: {
        type: String,
        required: [true, 'message field is required'],
        trim: true,
        minLength: [1, 'message field cannot be empty'],
    },
    messageType: {
        type: String,
        enum: ["text", "file", "system"],
        default: "text",
    },
    mimetype: {
        type: String,
        default: "",
    },
    orignalname: {
        type: String,
        default: "",
    },
    expiresAt: {
        type: Date,
        default: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
    isEdited: {
        type: Boolean,
        default: false,
    },
    reaction: [
        {
            userId: {
                type: mongoose_1.default.Schema.Types.ObjectId,
                ref: "user",
            },
            emoji: {
                type: String,
            },
        },
    ],
}, { timestamps: true });
exports.communityMsg = mongoose_1.default.model("communityMessageModel", communityMessage);
communityMessage.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
