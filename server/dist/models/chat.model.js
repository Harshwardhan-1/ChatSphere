"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.personalChat = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const chatSchema = new mongoose_1.default.Schema({
    senderId: {
        type: String,
        ref: "user",
        required: [true, 'senderId is missing'],
    },
    receiverId: {
        type: String,
        ref: "user",
        required: [true, 'receiverId is missing'],
    },
    message: {
        type: String,
        required: [true, 'message field cant be empty '],
        trim: true,
        minLength: [1, 'atleast have 1 characters'],
    },
    messageType: {
        type: String,
        required: true,
        default: "text",
    },
    mimetype: {
        type: String,
        default: "",
    },
    filename: {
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
    originalname: {
        type: String,
        default: "",
    },
    fileUrl: {
        type: String,
        default: null,
    },
    IsSend: {
        type: Boolean,
        default: false,
    },
    isSeen: {
        type: Boolean,
        default: false,
    },
    isDelivered: {
        type: Boolean,
        default: false,
    },
    docsId: {
        type: String,
        default: "",
    },
    hideIt: {
        type: [String],
        default: [],
    },
    isClear: {
        type: [String],
        default: [],
    },
    isEdited: {
        type: Boolean,
        default: false,
    },
    expiresAt: {
        type: Date,
        default: null,
    },
    notificationSound: {
        type: String,
        default: "off",
    },
    isPinned: {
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
                default: "",
            }
        },
    ],
    channelInvite: {
        type: String,
        default: "",
    },
}, { timestamps: true });
//expireAfterSecondsecond matlab itna samay baad delete kardo es document ko 
//mongodb internally check after every seconds whether to delete it or not
chatSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
exports.personalChat = mongoose_1.default.model("personalchat", chatSchema);
