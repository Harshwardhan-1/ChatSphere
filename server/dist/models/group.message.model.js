"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.groupMessage = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const groupChatSchema = new mongoose_1.default.Schema({
    groupId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        required: [true, 'groupId is required'],
        index: true,
    },
    callId: {
        type: String,
        default: "",
    },
    senderId: {
        type: String,
        ref: "user",
        required: [true, 'senderId is missing'],
    },
    message: {
        type: String,
        required: [true, 'message is missing'],
        minLength: [1, 'message field should not be empty'],
    },
    parentReply: [
        {
            messageId: {
                type: mongoose_1.Types.ObjectId,
                ref: "group_message",
            },
            userId: {
                type: mongoose_1.Types.ObjectId,
                ref: "user",
            },
            message: {
                type: String,
            },
            messageType: {
                type: String,
                default: "text",
            },
            default: [],
        },
    ],
    messageType: {
        type: String,
        enum: ["text", "file", "system", "poll", "call"],
        required: [true, 'message type is missing'],
    },
    fileUrl: {
        type: String,
        default: "",
    },
    filename: {
        type: String,
        default: "",
    },
    orignalname: {
        type: String,
        default: "",
    },
    mimetype: {
        type: String,
        default: "",
    },
    sizeInKb: {
        type: Number,
        default: 0
    },
    sizeInMb: {
        type: Number,
        default: 0,
    },
    isPinned: {
        type: Boolean,
        default: false,
    },
    isEdited: {
        type: Boolean,
        default: false,
    },
    isSend: {
        type: Boolean,
        default: false,
    },
    isDelivered: {
        type: Boolean,
        default: false,
    },
    isSeen: {
        type: Boolean,
        default: false,
    },
    deliveredTo: [
        {
            type: mongoose_1.Types.ObjectId,
            ref: "user",
        },
    ],
    seenBy: [
        {
            type: mongoose_1.Types.ObjectId,
            ref: "user",
        },
    ],
    hideIt: {
        type: [String],
        default: [],
    },
    isClear: {
        type: [String],
        default: [],
    },
    expiresAt: {
        type: Date,
        default: null,
    },
    notificationSound: {
        type: String,
        default: "off",
    },
    reaction: [
        {
            userId: {
                type: mongoose_1.default.Schema.Types.ObjectId,
                ref: "user"
            },
            emoji: {
                type: String,
                default: "",
            },
        },
    ],
    callStatus: [
        {
            userId: {
                type: mongoose_1.default.Schema.Types.ObjectId,
                ref: "user",
            },
            status: {
                type: String,
                default: "",
            },
        },
    ],
}, { timestamps: true });
groupChatSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
exports.groupMessage = mongoose_1.default.model("group__messages", groupChatSchema);
