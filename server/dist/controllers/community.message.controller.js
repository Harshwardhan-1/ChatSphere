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
exports.groupEmoji = exports.handleEmoji = exports.showMsg = exports.updateMsg = exports.deleteMsg = exports.createMsg = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const community_message_model_1 = require("../models/community.message.model");
const community_chat_model_1 = require("../models/community.chat.model");
//create
const createMsg = (data, socket, io, users, communityRecord) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const c = yield community_chat_model_1.community.findById(data.communityId);
        if (!c) {
            throw new Error("community not found");
        }
        const now = Date.now();
        if (now >= c.expiresAt.getTime()) {
            throw new Error("cannot send message as it is");
        }
        const create = yield community_message_model_1.communityMsg.create({
            communityId: data.communityId,
            senderId: data.senderId,
            message: data.message,
            messageType: data.messageType,
            mimetype: data === null || data === void 0 ? void 0 : data.mimetype,
            orignalname: data === null || data === void 0 ? void 0 : data.orignalname,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
        });
        if (!create) {
            throw new Error("fail to create Msg");
        }
        //sabhi online members ko hamesha deliver karo - "active chat" tracking sirf
        //extra features (jaise seen) ke liye hai, message delivery ke liye nahi.
        //frontend khud check kar leta hai ki abhi konsi community khuli hai.
        for (let i = 0; i < c.members.length; i++) {
            const id = c.members[i].toString();
            if (id === data.senderId.toString())
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("receive_community_message", (create));
            }
        }
        socket.emit("receive_community_message", (create));
    }
    catch (err) {
        throw err;
    }
});
exports.createMsg = createMsg;
//delete msg
const deleteMsg = (data, socket, io, users, activeRecord) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [c, msg] = yield Promise.all([
            community_chat_model_1.community.findById(data.communityId),
            community_message_model_1.communityMsg.findById(data.msgId),
        ]);
        if (!c) {
            throw new Error("community not found");
        }
        const now = Date.now();
        if (now >= c.expiresAt.getTime()) {
            throw new Error("community doesn't exist");
        }
        if (!msg) {
            throw new Error("msg not found");
        }
        if (msg.senderId !== data.senderId) {
            throw new Error("don't have access to delete the message");
        }
        yield msg.deleteOne();
        for (let i = 0; i < c.members.length; i++) {
            const id = c.members[i].toString();
            if (id === data.senderId)
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("community_msg_deleted", (data));
            }
        }
        socket.emit("community_msg_deleted", (data));
    }
    catch (err) {
        throw err;
    }
});
exports.deleteMsg = deleteMsg;
const updateMsg = (data, socket, io, users, communityRecord) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [c, msg] = yield Promise.all([
            community_chat_model_1.community.findById(data.communityId),
            community_message_model_1.communityMsg.findById(data.msgId)
        ]);
        const now = Date.now();
        if (!c || now >= c.expiresAt.getTime()) {
            throw new Error("community not found");
        }
        if (!msg) {
            throw new Error("msg not found");
        }
        if (msg.senderId.toString() !== data.senderId.toString()) {
            throw new Error("msg not found");
        }
        msg.message = data.message;
        msg.isEdited = true;
        yield msg.save();
        for (let i = 0; i < c.members.length; i++) {
            const id = c.members[i].toString();
            if (id === data.senderId)
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("communityMsgUpdated", (msg));
            }
        }
        socket.emit("communityMsgUpdated", (msg));
    }
    catch (err) {
        throw err;
    }
});
exports.updateMsg = updateMsg;
const showMsg = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const c = yield community_chat_model_1.community.findById(data.communityId);
        if (!c) {
            throw new Error("community not found");
        }
        const now = Date.now();
        if (now >= c.expiresAt.getTime()) {
            throw new Error("this community no longer exist");
        }
        //here we will check the joining time and at which time user join we will show only
        //those message from after it
        const t = c.joinTime.find((id) => id.userId.toString() === data.senderId.toString());
        if (!t) {
            throw new Error("join the community again");
        }
        const time = t.date;
        const findMsg = yield community_message_model_1.communityMsg.find({ communityId: data.communityId, createdAt: { $gt: time } }).sort({ createdAt: 1 });
        if (findMsg.length === 0) {
            return;
        }
        socket.emit("prev_community_message", (findMsg));
    }
    catch (err) {
        throw err;
    }
});
exports.showMsg = showMsg;
const handleEmoji = (data, socket, io, users, communityRecord) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const c = yield community_chat_model_1.community.findById(data.communityId);
        const now = Date.now();
        if (!c || now >= c.expiresAt.getTime()) {
            throw new Error("community not found");
        }
        const m = yield community_message_model_1.communityMsg.findById(data.msgId);
        if (!m) {
            throw new Error("msg not found");
        }
        //we first check if it is the same emoji that user already have then we remove it 
        const findIt = m.reaction.find((id) => (id === null || id === void 0 ? void 0 : id.userId.toString()) === data.senderId.toString());
        if (findIt) {
            if (findIt.emoji === data.emoji) {
                m.reaction.pull({ _id: findIt._id });
            }
            else {
                findIt.emoji = data.emoji;
            }
        }
        else {
            const userId = new mongoose_1.default.Types.ObjectId(data.senderId);
            m.reaction.push({ userId, emoji: data.emoji });
        }
        yield m.save();
        for (let i = 0; i < c.members.length; i++) {
            const id = c.members[i].toString();
            if (id === data.senderId.toString())
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("community_emoji_updated", (m));
            }
        }
        socket.emit("community_emoji_updated", (m));
    }
    catch (err) {
        throw err;
    }
});
exports.handleEmoji = handleEmoji;
const groupEmoji = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const c = yield community_chat_model_1.community.findById(data.communityId);
        if (!c || Date.now() >= c.expiresAt.getTime()) {
            throw new Error("community not found");
        }
        const m = yield community_message_model_1.communityMsg.findById(data.msgId);
        if (!m) {
            throw new Error("msg not found");
        }
        const map = {};
        for (let i = 0; i < m.reaction.length; i++) {
            const { emoji } = m.reaction[i];
            if (!emoji)
                continue;
            if (!map[emoji]) {
                map[emoji] = { emoji, count: 1 };
            }
            else {
                map[emoji].count++;
            }
        }
        const react = Object.values(map);
        socket.emit("community_group_emoji", ({ msgId: data.msgId, react }));
    }
    catch (err) {
        throw err;
    }
});
exports.groupEmoji = groupEmoji;
