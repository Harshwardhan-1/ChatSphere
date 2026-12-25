"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.stories = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
;
const storiesSchema = new mongoose_1.default.Schema({
    senderId: {
        type: String,
        required: [true, 'senderId is required'],
    },
    storyLink: {
        type: String,
        required: [true, 'storyLink is missing'],
    },
    storyType: {
        type: String,
        enum: ["image", "video"],
        required: [true, 'supports only images and video'],
    },
    message: {
        type: String,
        default: "",
    },
    createdBy: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        //basically it is sender id only which is help to 
        required: [true, 'userId is missing'],
        ref: "user",
    },
    likes: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "user",
            default: [],
        },
    ],
    viewedBy: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "user",
            default: [],
        },
    ],
    replyBy: [
        {
            userId: {
                type: mongoose_1.default.Schema.Types.ObjectId,
                ref: "user",
            },
            message: {
                type: String,
                default: "",
            },
            replyTo: {
                type: mongoose_1.default.Schema.Types.ObjectId,
                ref: "user",
                default: null,
            },
            likes: [
                {
                    type: mongoose_1.default.Schema.Types.ObjectId,
                    default: [],
                },
            ],
        }
    ],
    expiresAt: {
        type: Date,
        default: null,
    },
}, { timestamps: true });
storiesSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
exports.stories = mongoose_1.default.model("stories", storiesSchema);
