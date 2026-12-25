"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createChannelValidate = void 0;
const zod_1 = __importDefault(require("zod"));
exports.createChannelValidate = zod_1.default.object({
    name: zod_1.default.string()
        .min(3, 'name cannot be less than 3 characters')
        .max(100, 'name cannot be greater than 100 characters'),
    description: zod_1.default.string()
        .min(10, 'channel description must be atleast 10 characters')
        .max(100, 'channl description cannot be more rhan 100 characters')
        .optional(),
    profilePic: zod_1.default.string().optional(),
    category: zod_1.default.enum(["sports", "entertainment", "technology", "news", "education", "business", "other"]),
});
