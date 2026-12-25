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
exports.allChatList = exports.allMsg = exports.reaction = exports.renameChatListItem = exports.deleteChatListItem = exports.deleteMsg = exports.create = exports.createChatListMessage = void 0;
const ai_chat_model_1 = require("../models/ai.chat.model");
const ai_chat_model_2 = require("../models/ai.chat.model");
const generate_title_prompt_1 = require("../prompts/generate.title.prompt");
const chat_prompt_1 = require("../prompts/chat.prompt");
const createChatListMessage = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        let msg = (_a = (yield (0, generate_title_prompt_1.generateChatTitle)(data.message))) === null || _a === void 0 ? void 0 : _a.trim();
        if (!msg || /^new chat$/i.test(msg)) {
            const text = data.message.trim();
            msg = text.length > 40 ? text.slice(0, 40) + "…" : text;
        }
        const create = yield ai_chat_model_2.aiChatList.create({
            userId: data.senderId,
            message: msg,
        });
        if (!create) {
            throw new Error("failed to create msg");
        }
        socket.emit("prompt_chat_list_msg", (create));
    }
    catch (err) {
        throw err;
    }
});
exports.createChatListMessage = createChatListMessage;
const create = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (data.message.trim().length === 0) {
            throw new Error("message field cannot be empty");
        }
        const chatItem = yield ai_chat_model_2.aiChatList.findOneAndUpdate({ _id: data.chatId, userId: data.senderId }, { $set: { updatedAt: new Date() } }, { returnDocument: "after" });
        let createMsg = yield ai_chat_model_1.aiChat.create({
            senderId: data.senderId,
            chatId: data.chatId,
            message: data.message,
            role: "user",
        });
        if (!createMsg) {
            throw new Error("failed to create Msg");
        }
        socket.emit("msg_created", (createMsg));
        socket.emit("chat_list_moved_up", (chatItem));
        const aiMessage = yield (0, chat_prompt_1.chatWithAI)(data.message);
        createMsg = yield ai_chat_model_1.aiChat.create({
            senderId: data.senderId,
            chatId: data.chatId,
            message: aiMessage,
            role: "ai",
        });
        if (!createMsg) {
            throw new Error("failed to create ai Message");
        }
        socket.emit("msg_created", (createMsg));
    }
    catch (err) {
        throw err;
    }
});
exports.create = create;
const deleteMsg = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const msg = yield ai_chat_model_1.aiChat.findById(data.msgId);
        if (!msg) {
            throw new Error("msg not found");
        }
        if (msg.senderId.toString() !== data.senderId.toString()) {
            throw new Error("msg not found");
        }
        yield msg.deleteOne();
        socket.emit("prompt_msg_deleted", (data));
    }
    catch (err) {
        throw err;
    }
});
exports.deleteMsg = deleteMsg;
//here we will delete on chat list that user clicks to delete
//if user on same chat we move user to one above chat
const deleteChatListItem = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const cl = yield ai_chat_model_2.aiChatList.findById(data.chatlistId);
        if (!cl) {
            throw new Error("chat list not found");
        }
        if (cl.userId.toString() !== data.senderId.toString()) {
            throw new Error("don't have access to delete this chat list");
        }
        yield cl.deleteOne();
        socket.emit("chat_list_item_deleted", (data));
        yield ai_chat_model_1.aiChat.deleteMany({ chatId: data.chatlistId });
    }
    catch (err) {
        throw err;
    }
});
exports.deleteChatListItem = deleteChatListItem;
const renameChatListItem = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const cl = yield ai_chat_model_2.aiChatList.findById(data.chatListId);
        if (!cl) {
            throw new Error("cl not found");
        }
        if (cl.userId.toString() !== data.senderId.toString()) {
            throw new Error("don't have access to rename the chatlist item");
        }
        cl.message = data.name;
        yield cl.save();
        socket.emit("chat_list_item_renamed", (data));
    }
    catch (err) {
        throw err;
    }
});
exports.renameChatListItem = renameChatListItem;
const reaction = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const msg = yield ai_chat_model_1.aiChat.findById(data.msgId);
        if (!msg) {
            throw new Error("msg not found");
        }
        if (msg.emoji === "") {
            msg.emoji = data.emoji;
        }
        else if (msg.emoji === data.emoji) {
            msg.emoji = "";
        }
        else {
            msg.emoji = data.emoji;
        }
        yield msg.save();
        socket.emit("ai_chat_reaction", (msg));
    }
    catch (err) {
        throw err;
    }
});
exports.reaction = reaction;
const allMsg = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const allMsg = yield ai_chat_model_1.aiChat.find({ chatId: data.chatId }).sort({ createdAt: 1 });
        socket.emit("all_chat_message", (allMsg));
    }
    catch (err) {
        throw err;
    }
});
exports.allMsg = allMsg;
const allChatList = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const allList = yield ai_chat_model_2.aiChatList.find({ userId: data.senderId }).sort({ updatedAt: -1 });
        socket.emit("all_chat_list_title", (allList));
    }
    catch (err) {
        throw err;
    }
});
exports.allChatList = allChatList;
