"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.docsMessage = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const docsMessageSchema = new mongoose_1.default.Schema({
    docsId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "docs",
        required: [true, 'docs id is required'],
    },
    senderId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        required: [true, 'senderId is required'],
        ref: "user",
    },
    message: {
        type: String,
        trim: true,
        required: [true, 'message field cannot be empty'],
        minLength: [1, 'message field should have atleast one character'],
    },
    viewedBy: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "user",
        },
    ],
    toggleLike: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "user",
        },
    ],
    reply: [
        {
            parentId: {
                type: mongoose_1.default.Schema.Types.ObjectId,
            },
            senderId: {
                type: mongoose_1.default.Schema.Types.ObjectId,
                ref: "user",
            },
            message: {
                type: String,
            },
        },
    ],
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
exports.docsMessage = mongoose_1.default.model("docsMessage", docsMessageSchema);
