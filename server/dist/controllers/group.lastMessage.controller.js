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
exports.allGroupsUserJoined = exports.updateGroupChatListEdit = exports.update_group_chatlist_delete = exports.storeGroupLastMessage = void 0;
const group_create_model_1 = require("../models/group.create.model");
const group_message_model_1 = require("../models/group.message.model");
const group_conversion_model_1 = require("../models/group.conversion.model");
const mongoose_1 = __importDefault(require("mongoose"));
const socket_1 = require("../Socket/socket");
const group_message_controller_1 = require("./group.message.controller");
const storeGroupLastMessage = (data, group) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (data.messageType === "system")
            return;
        const lastMessage = yield group_conversion_model_1.groupLastMessage.findOne({ groupId: data.groupId });
        if (lastMessage) {
            lastMessage.senderId = (new mongoose_1.default.Types.ObjectId(data.senderId));
            lastMessage.msgId = (new mongoose_1.default.Types.ObjectId(data.msgId));
            lastMessage.message = data.message;
            lastMessage.messageType = data.messageType;
            lastMessage.orignalname = data === null || data === void 0 ? void 0 : data.orignalname;
            lastMessage.filename = data === null || data === void 0 ? void 0 : data.filename;
            lastMessage.mimetype = data === null || data === void 0 ? void 0 : data.mimetype;
            yield lastMessage.save();
            for (let i = 0; i < group.peoplesId.length; i++) {
                const id = group.peoplesId[i].toString();
                const receiverSocketId = socket_1.users[id];
                if (receiverSocketId) {
                    socket_1.io.to(receiverSocketId).emit("group_chat_list_update", (lastMessage));
                }
                // naya message aaya - sabko (sender ke alawa) unka fresh unread count bhi bhejo
                if (id !== data.senderId.toString()) {
                    yield (0, group_message_controller_1.emitPendingCountToUser)(id, socket_1.io, socket_1.users);
                }
            }
        }
        else {
            const create = yield group_conversion_model_1.groupLastMessage.create({
                groupId: data.groupId,
                senderId: data.senderId,
                msgId: data.msgId,
                message: data.message,
                messageType: data.messageType,
                filename: data === null || data === void 0 ? void 0 : data.filename,
                orignalname: data === null || data === void 0 ? void 0 : data.orignalname,
                mimetype: data === null || data === void 0 ? void 0 : data.mimetype,
            });
            if (!create) {
                throw new Error("last message store failed");
            }
            for (let i = 0; i < group.peoplesId.length; i++) {
                const id = group.peoplesId[i].toString();
                const receiverSocketId = socket_1.users[id];
                if (receiverSocketId) {
                    socket_1.io.to(receiverSocketId).emit("group_chat_list_update", (create));
                }
                if (id !== data.senderId.toString()) {
                    yield (0, group_message_controller_1.emitPendingCountToUser)(id, socket_1.io, socket_1.users);
                }
            }
        }
    }
    catch (err) {
        throw err;
    }
});
exports.storeGroupLastMessage = storeGroupLastMessage;
//delete for evryone 
const update_group_chatlist_delete = (data, socket, io, users, group) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lastMessage = yield group_message_model_1.groupMessage.findOne({ groupId: data._id, messageType: { $ne: "system" } }).sort({ createdAt: -1 });
        const chatlistLastMessage = yield group_conversion_model_1.groupLastMessage.findOne({ groupId: data._id });
        if (!chatlistLastMessage) {
            return;
        }
        if (lastMessage) {
            chatlistLastMessage.groupId = lastMessage.groupId;
            chatlistLastMessage.senderId = new mongoose_1.default.Types.ObjectId(lastMessage.senderId);
            chatlistLastMessage.msgId = lastMessage._id;
            chatlistLastMessage.message = lastMessage.message;
            chatlistLastMessage.messageType = lastMessage.messageType;
            chatlistLastMessage.orignalname = lastMessage === null || lastMessage === void 0 ? void 0 : lastMessage.orignalname;
            chatlistLastMessage.filename = lastMessage === null || lastMessage === void 0 ? void 0 : lastMessage.filename;
            chatlistLastMessage.mimetype = lastMessage === null || lastMessage === void 0 ? void 0 : lastMessage.mimetype;
            yield chatlistLastMessage.save();
            const totalPendingMessage = yield (0, group_message_controller_1.allPendingMessage)(data.senderId, socket);
            for (let i = 0; i < group.peoplesId.length; i++) {
                const id = group.peoplesId[i].toString();
                const receiverSocketId = users[id];
                if (id === data.senderId.toString())
                    continue;
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit("group_chat_list_update", (chatlistLastMessage));
                    yield (0, group_message_controller_1.emitPendingCountToUser)(id, io, users);
                }
            }
            socket.emit("group_chat_list_messgae", (chatlistLastMessage));
            socket.emit("totalPendingMessage", (totalPendingMessage));
        }
    }
    catch (err) {
        throw err;
    }
});
exports.update_group_chatlist_delete = update_group_chatlist_delete;
//edit message
const updateGroupChatListEdit = (data, socket, io, users, group) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lastMessage = yield group_message_model_1.groupMessage.findOne({ groupId: data._id, messageType: { $ne: "system" } }).sort({ createdAt: -1 });
        const chatlistLastMessage = yield group_conversion_model_1.groupLastMessage.findOne({ groupId: data._id });
        if (!chatlistLastMessage) {
            return;
        }
        if (lastMessage) {
            if (lastMessage._id.toString() !== data._id.toString())
                return;
            chatlistLastMessage.groupId = lastMessage.groupId;
            chatlistLastMessage.senderId = new mongoose_1.default.Types.ObjectId(lastMessage.senderId);
            chatlistLastMessage.msgId = lastMessage._id;
            chatlistLastMessage.message = lastMessage.message;
            chatlistLastMessage.messageType = lastMessage.messageType;
            chatlistLastMessage.orignalname = lastMessage === null || lastMessage === void 0 ? void 0 : lastMessage.orignalname;
            chatlistLastMessage.filename = lastMessage === null || lastMessage === void 0 ? void 0 : lastMessage.filename;
            chatlistLastMessage.mimetype = lastMessage === null || lastMessage === void 0 ? void 0 : lastMessage.mimetype;
            yield chatlistLastMessage.save();
        }
        for (let i = 0; i < group.peoplesId.length; i++) {
            const id = group.peoplesId[i].toString();
            const receiverSocketId = users[id];
            if (id === data.senderId)
                continue;
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("group_chat_list_update", (chatlistLastMessage));
            }
        }
        socket.emit("group_chat_list_update", (chatlistLastMessage));
    }
    catch (err) {
        throw err;
    }
});
exports.updateGroupChatListEdit = updateGroupChatListEdit;
//user joined group last messages
const allGroupsUserJoined = (senderId, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let response = [];
        const groups = yield group_create_model_1.groupChatModel.find({ peoplesId: senderId });
        for (let i = 0; i < groups.length; i++) {
            const groupId = groups[i]._id.toString();
            const lastMessageOfGroup = yield group_conversion_model_1.groupLastMessage.findOne({ groupId: groupId });
            if (lastMessageOfGroup) {
                response.push({ groupId, lastMessageOfGroup });
            }
        }
        socket.emit("allLastMessageOfGroups", (response));
    }
    catch (err) {
        throw err;
    }
});
exports.allGroupsUserJoined = allGroupsUserJoined;
