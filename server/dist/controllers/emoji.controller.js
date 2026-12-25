"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.emojiOnMessage = void 0;
const chat_model_1 = require("../models/chat.model");
const mongoose_1 = __importDefault(require("mongoose"));
const emojiOnMessage = (data) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    try {
        const findMsg = yield chat_model_1.personalChat.findById(data._id);
        if (!findMsg) {
            throw new Error("msg not exist to apply emoji");
        }
        const AlreadyMark = (_a = findMsg.reaction) === null || _a === void 0 ? void 0 : _a.find((ids) => ids.userId.toString() === data.senderId);
        if (AlreadyMark) {
            if (AlreadyMark.emoji === data.emojiData) {
                //filter
                findMsg.reaction = (_b = findMsg.reaction) === null || _b === void 0 ? void 0 : _b.filter((id) => id.userId.toString() !== data.senderId);
            }
            else {
                AlreadyMark.emoji = data.emojiData;
            }
            yield findMsg.save();
            return findMsg;
        }
        const id = new mongoose_1.default.Types.ObjectId(data.senderId);
        (_c = findMsg.reaction) === null || _c === void 0 ? void 0 : _c.push({ userId: id, emoji: data.emojiData });
        yield findMsg.save();
        return findMsg;
    }
    catch (err) {
        throw new Error("failed to apply emoji on message");
    }
});
exports.emojiOnMessage = emojiOnMessage;
