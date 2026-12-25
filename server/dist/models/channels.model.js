"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.channels = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
;
const channelsSchema = new mongoose_1.default.Schema({
    name: {
        type: String,
        required: [true, 'channel name is required'],
        minLength: [3, 'channel name must be atleast 3 characters'],
        maxLength: [100, 'channel name cannot be greater than 100 characters'],
    },
    channelCreator: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "user",
        required: [true, 'channel creator id is missing'],
    },
    description: {
        type: String,
        minLength: [10, 'description must be atleast 10 charcters'],
        maxLength: [100, 'description cannot be greater than 100 characters'],
    },
    profilePic: {
        type: String,
        default: "/default.webp",
    },
    followers: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "user",
            default: [],
        },
    ],
    admin: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "user",
            default: [],
        }
    ],
    category: {
        type: String,
        enum: ["sports", "entertainment", "technology", "news", "education", "business", "other"],
        default: "other",
    },
    hideIt: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "user",
        },
    ],
    muteNotification: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "user",
        },
    ],
}, { timestamps: true });
exports.channels = mongoose_1.default.model("channels", channelsSchema);
