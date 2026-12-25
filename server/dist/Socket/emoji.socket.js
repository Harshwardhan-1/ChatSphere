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
Object.defineProperty(exports, "__esModule", { value: true });
exports.emojiOnMessages = void 0;
const emoji_controller_1 = require("../controllers/emoji.controller");
const emojiOnMessages = (socket, users, io) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        socket.on("set_emoji", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const updateMessage = yield (0, emoji_controller_1.emojiOnMessage)({ _id: data._id, senderId: data.senderId, receiverId: data.receiverId, emojiData: data.emojiData });
                socket.emit("emoji_updated", (updateMessage));
                const receiverSocketId = users[data.receiverId];
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit("emoji_updated", (updateMessage));
                }
            }
            catch (err) {
                throw new Error("failed to set Emoji");
            }
        }));
    }
    catch (err) {
        const error = err instanceof Error ? err.message : "Unknown Error";
        socket.emit("error_msg", error);
    }
});
exports.emojiOnMessages = emojiOnMessages;
