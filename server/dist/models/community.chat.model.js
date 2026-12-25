"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.community = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const communitySchema = new mongoose_1.default.Schema({
    creatorId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "user",
        required: [true, 'creatorId is missing'],
    },
    communityName: {
        type: String,
        required: [true, 'community name is required'],
        minLength: [3, 'name must be atleast of 3 characters'],
        maxLength: [50, 'name cannot excced more than 50 characters'],
    },
    searchRadius: {
        type: String,
        enum: ["5km", "10km", "15km", "20km", "30km"],
        default: "5km"
    },
    communityImage: {
        type: String,
        default: "./default.webp",
    },
    location: {
        type: {
            type: String,
            enum: ["Point"],
            default: "Point",
        },
        coordinates: {
            type: [Number],
            required: [true, 'coordinates are required'],
        },
    },
    members: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "user",
        },
    ],
    expiresAt: {
        type: Date,
        default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
    joinTime: [
        {
            userId: {
                type: mongoose_1.default.Schema.Types.ObjectId,
                ref: "user",
            },
            date: {
                type: Date,
            },
        },
    ],
}, {
    timestamps: true,
});
exports.community = mongoose_1.default.model("community", communitySchema);
communitySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
communitySchema.index({ location: "2dsphere" });
