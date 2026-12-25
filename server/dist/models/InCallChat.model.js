"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.callChat = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const callChatSchema = new mongoose_1.default.Schema({
    callId: {
        type: String,
        required: [true, 'callId is required'],
    },
    groupId: {
        type: String,
        required: [true, 'groupId is required'],
    },
    message: {
        type: String,
        required: [true, 'message field is required'],
        trim: true,
        minLength: [1, 'message field cannot be empty'],
    },
    senderId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "user",
        required: [true, 'senderId is required'],
    },
    parentReply: [
        {
            parentId: {
                type: mongoose_1.default.Schema.Types.ObjectId,
                ref: "group__messages",
            },
            message: {
                type: String,
            },
            senderId: {
                type: String,
            },
        },
    ],
    toggleLike: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "user",
        },
    ],
    viewedBy: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "user",
        },
    ],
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
    // expiresAt:{
    //     type:Date,
    //     defaut:new Date(Date.now()+24*60*60*1000)
    // },
});
exports.callChat = mongoose_1.default.model("inCallChat", callChatSchema);
