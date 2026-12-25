"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.groupLastMessage = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const groupConversion = new mongoose_1.default.Schema({
    groupId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "group_create",
        required: [true, 'groupId is missing'],
    },
    senderId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "user",
        required: [true, 'unauthorized login again'],
    },
    msgId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "group_messages",
        required: [true, 'msgId is missing'],
    },
    message: {
        type: String,
        required: [true, 'messageField is mandatory'],
    },
    messageType: {
        type: String,
        required: [true, 'messageType is required'],
    },
    orignalname: {
        type: String,
        default: "",
    },
    filename: {
        type: String,
        default: "",
    },
    mimetype: {
        type: String,
        default: "",
    },
}, { timestamps: true });
exports.groupLastMessage = mongoose_1.default.model("group_last_message", groupConversion);
