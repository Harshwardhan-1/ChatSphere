"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pollModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const pollSchema = new mongoose_1.default.Schema({
    channelId: {
        type: mongoose_1.default.SchemaTypes.ObjectId,
        ref: "channels",
    },
    title: {
        type: String,
        required: [true, 'title is missing for pole'],
    },
    senderId: {
        type: String,
        required: [true, 'senderId is required'],
    },
    canSelectMultiple: {
        type: Boolean,
        default: false,
    },
    options: [
        {
            msg: {
                type: String,
                required: [true, 'message is required'],
            },
            peoplesId: [
                {
                    type: mongoose_1.default.Schema.Types.ObjectId,
                    ref: "user",
                },
            ],
            default: [],
        },
    ],
}, { timestamps: true });
exports.pollModel = mongoose_1.default.model("poll", pollSchema);
