"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.disappearingMessageValidator = void 0;
const zod_1 = __importDefault(require("zod"));
exports.disappearingMessageValidator = zod_1.default.object({
    senderId: zod_1.default.string().nonempty("senderId is missing"),
    receiverId: zod_1.default.string().nonempty('receiverId is missing'),
    duration: zod_1.default.enum(["24hrs", "7days", "90days", "off"])
});
