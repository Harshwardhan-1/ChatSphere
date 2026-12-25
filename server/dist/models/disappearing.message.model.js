"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.groupDisappearingMessageModel = exports.disappearingModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
;
const disappearingSchema = new mongoose_1.default.Schema({
    senderId: {
        type: String,
        required: [true, 'senderId is missing'],
    },
    receiverId: {
        type: String,
        required: [true, 'receiverId is missing'],
    },
    duration: {
        type: String,
        enum: ["off", "24hrs", "7days", "90days"],
        default: "off",
    }
}, { timestamps: true });
exports.disappearingModel = mongoose_1.default.model("disappering", disappearingSchema);
const groupDisappearingMessage = new mongoose_1.default.Schema({
    groupId: {
        type: String,
        required: [true, 'group id is required'],
    },
    senderId: {
        type: String,
        ref: "user",
        required: [true, 'senderId is required'],
    },
    duration: {
        type: String,
        default: "off",
    },
}, { timestamps: true });
exports.groupDisappearingMessageModel = mongoose_1.default.model("groupDisappeingMessage", groupDisappearingMessage);
