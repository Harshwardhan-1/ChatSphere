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
exports.forward_messages = void 0;
const group_create_model_1 = require("../models/group.create.model");
const group_message_model_1 = require("../models/group.message.model");
const chat_model_1 = require("../models/chat.model");
const last_message_controller_1 = require("./last.message.controller");
const group_message_controller_1 = require("./group.message.controller");
const disappearing_message_model_1 = require("../models/disappearing.message.model");
const mute_notification_model_1 = require("../models/mute.notification.model");
const durationtoMs_1 = require("../helper/durationtoMs");
const group_message_controller_2 = require("./group.message.controller");
const group_lastMessage_controller_1 = require("./group.lastMessage.controller");
const chat_controller_1 = require("./chat.controller");
const disappearingMessageDuration = (senderId, receiverId) => __awaiter(void 0, void 0, void 0, function* () {
    const disappearDuration = yield disappearing_message_model_1.disappearingModel.findOne({
        $or: [
            { senderId: senderId, receiverId: receiverId },
            { senderId: receiverId, receiverId: senderId },
        ]
    });
    if (disappearDuration) {
        const duration = (0, durationtoMs_1.durationtoMs)(disappearDuration === null || disappearDuration === void 0 ? void 0 : disappearDuration.duration);
        return duration;
    }
});
const notificationSound = (senderId, receiverId) => __awaiter(void 0, void 0, void 0, function* () {
    const sound = yield mute_notification_model_1.notification.findOne({
        senderId: receiverId,
        receiverId: senderId,
    });
    if (sound) {
        return sound.duration;
    }
    else {
        return "off";
    }
});
const forward_messages = (data, socket, io, users, activeChats, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const sourceType = data.sourceType === "personal" ? "personal" : "group";
        const originalMessages = sourceType === "personal"
            ? yield chat_model_1.personalChat.find({ _id: { $in: data.messageIds } })
            : yield group_message_model_1.groupMessage.find({ _id: { $in: data.messageIds } });
        if (originalMessages.length === 0)
            return;
        for (let i = 0; i < data.targets.length; i++) {
            const type = data.targets[i].type;
            const id = data.targets[i].id;
            if (type === 'user') {
                for (let j = 0; j < originalMessages.length; j++) {
                    const orignalMsg = originalMessages[j];
                    const duration = yield disappearingMessageDuration(data.senderId, id);
                    const sound = yield notificationSound(data.senderId, id);
                    const create = new chat_model_1.personalChat({
                        senderId: data.senderId,
                        receiverId: id,
                        message: orignalMsg.message,
                        messageType: orignalMsg.messageType,
                        fileUrl: orignalMsg === null || orignalMsg === void 0 ? void 0 : orignalMsg.fileUrl,
                        mimetype: orignalMsg === null || orignalMsg === void 0 ? void 0 : orignalMsg.mimetype,
                        filename: orignalMsg === null || orignalMsg === void 0 ? void 0 : orignalMsg.filename,
                        sizeInKb: orignalMsg === null || orignalMsg === void 0 ? void 0 : orignalMsg.sizeInKb,
                        sizeInMb: orignalMsg === null || orignalMsg === void 0 ? void 0 : orignalMsg.sizeInMb,
                        expiresAt: duration ? new Date(Date.now() + duration) : null,
                        notificationSound: sound,
                        isPinned: false,
                    });
                    const active = activeChats[id] === data.senderId;
                    const receiverSocketId = users[id];
                    if (active && receiverSocketId) {
                        create.IsSend = true;
                        create.isDelivered = true;
                        create.isSeen = true;
                    }
                    else if (receiverSocketId) {
                        create.IsSend = true;
                        create.isDelivered = true;
                    }
                    else {
                        create.IsSend = true;
                    }
                    yield create.save();
                    const chatListUpdate = yield (0, last_message_controller_1.storeLastMessageForwardMessage)({ senderId: data.senderId, receiverId: id });
                    if (receiverSocketId) {
                        io.to(receiverSocketId).emit("receive_message", (create));
                        io.to(receiverSocketId).emit("chat_list_update", (chatListUpdate));
                    }
                    socket.emit("receive_message", (create));
                    socket.emit("chat_list_update", (chatListUpdate));
                }
                if (activeChats[id] !== data.senderId) {
                    yield (0, chat_controller_1.emitPendingCountToUser)(id, io, users);
                }
            }
            else {
                for (let j = 0; j < originalMessages.length; j++) {
                    const msg = originalMessages[j];
                    const msgData = yield (0, group_message_controller_2.createMessage)({
                        _id: id.toString(),
                        senderId: data.senderId,
                        message: msg.message,
                        messageType: msg.messageType,
                        fileUrl: msg === null || msg === void 0 ? void 0 : msg.fileUrl,
                        mimetype: msg === null || msg === void 0 ? void 0 : msg.mimetype,
                        filename: msg === null || msg === void 0 ? void 0 : msg.filename,
                        sizeInKb: msg === null || msg === void 0 ? void 0 : msg.sizeInKb,
                        sizeInMb: msg === null || msg === void 0 ? void 0 : msg.sizeInMb,
                    });
                    //here we find group
                    const group = yield group_create_model_1.groupChatModel.findById(id);
                    if (!group)
                        continue;
                    yield (0, group_lastMessage_controller_1.storeGroupLastMessage)({
                        groupId: id.toString(),
                        senderId: data.senderId,
                        msgId: msgData._id.toString(),
                        message: msgData.message,
                        messageType: msgData.messageType,
                        orignalname: msgData.orignalname,
                        filename: msgData.filename,
                        mimetype: msgData.mimetype,
                    }, group);
                    yield (0, group_message_controller_1.emitMessageInGroup)({ _id: id, senderId: data.senderId }, msgData, users, activeGroupChats, socket, io);
                }
            }
        }
    }
    catch (err) {
        throw err;
    }
});
exports.forward_messages = forward_messages;
