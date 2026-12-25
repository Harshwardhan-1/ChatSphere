"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.groupFavourites = exports.favourites = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const favouritesSchema = new mongoose_1.default.Schema({
    senderId: {
        type: String,
        required: [true, 'senderId is missing'],
    },
    receiverId: {
        type: String,
        required: [true, 'receiverId is missing'],
    },
    IsMarkedAsFavourites: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });
exports.favourites = mongoose_1.default.model("favourites", favouritesSchema);
const groupFavouritesSchema = new mongoose_1.default.Schema({
    groupId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        required: [true, 'group id is required'],
    },
    senderId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "user",
        required: [true, 'senderId is required'],
    },
    isMarkedAsFavourites: {
        type: Boolean,
        default: false,
    }
}, { timestamps: true });
exports.groupFavourites = mongoose_1.default.model("group_Favourites", groupFavouritesSchema);
