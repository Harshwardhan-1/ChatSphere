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
exports.groupChatModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const groupChat = new mongoose_1.default.Schema({
    //this one is for qr login only
    inviteToken: {
        type: String,
        required: [true, 'invitetoken is required'],
        unique: [true, 'invite token must be unique'],
        default: "",
    },
    groupName: {
        type: String,
        required: [true, 'groupName is required'],
        // unique:[true,'groupName must be unique'],
        trim: true,
        minLength: [3, "groupName must be atleast 3 characters"],
        maxLength: [100, 'groupName should not be greater than 100 characters'],
    },
    callStatus: {
        type: String,
        enum: ["busy", "free"],
        default: "",
    },
    groupCreatorId: {
        type: mongoose_1.Types.ObjectId,
        ref: "user",
        required: [true, 'group id is missing'],
    },
    peoplesId: [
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
        },
    ],
    removedMembers: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "user",
            default: [],
        },
    ],
    exitAndDelete: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "user",
            default: [],
        },
    ],
    groupImage: {
        type: String,
        default: "",
    },
    canChangeGroupName: {
        type: Boolean,
        default: false,
    },
    canChangeGroupImage: {
        type: Boolean,
        default: false,
    },
    canAddGroupMembers: {
        type: Boolean,
        default: false,
    },
    canRemoveGroupMembers: {
        type: Boolean,
        default: false,
    },
    changeDisappearingMessageSetting: {
        type: Boolean,
        default: false,
    },
    onlyAdminSendMessage: {
        type: Boolean,
        default: false,
    },
    groupPermission: {
        type: Boolean,
        default: false,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    isGroupDeleted: {
        type: Boolean,
        default: false,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
}, { timestamps: true });
exports.groupChatModel = mongoose_1.default.model("create_group", groupChat);
