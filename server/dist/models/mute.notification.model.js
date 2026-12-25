"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.muteGroupNotificationModel = exports.notification = exports.notificationSchema = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
;
exports.notificationSchema = new mongoose_1.default.Schema({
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
        enum: ["8hrs", "1week", "always", "off"],
        default: "off",
    },
    mutedUntil: {
        type: Date,
        default: null,
    },
}, {
    timestamps: true,
});
exports.notification = mongoose_1.default.model("notification", exports.notificationSchema);
const muteGroupNotification = new mongoose_1.default.Schema({
    groupId: {
        type: String,
        required: [true, 'groupId is required'],
    },
    senderId: {
        type: String,
        required: [true, 'senderId is required'],
    },
    duration: {
        type: String,
        enum: ["off", "8hrs", "1week", "always"],
        default: "off",
    },
    mutedUntil: {
        type: Date,
        default: null,
    },
}, { timestamps: true });
exports.muteGroupNotificationModel = mongoose_1.default.model("group_mute_notification", muteGroupNotification);
