"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.docs = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const docsSchema = new mongoose_1.default.Schema({
    creatorId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "user",
        required: [true, 'creator Id is missing']
    },
    docsName: {
        type: String,
        required: [true, 'docs name is required'],
        minLength: [3, 'name must be atleast 3 characters'],
        maxLength: [100, 'name cannot be more than 100 characters'],
    },
    docsData: {
        type: Buffer,
    },
    editPermission: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "user",
        },
    ],
    viewPermission: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "user",
        },
    ],
    requestToEdit: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "user",
        },
    ],
    download: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "user",
        },
    ],
}, { timestamps: true });
exports.docs = mongoose_1.default.model("docs", docsSchema);
