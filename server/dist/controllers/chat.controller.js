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
exports.emitPendingCountToUser = exports.allGroupsOfSender = exports.totalPendingMessage = exports.markIsSeen = exports.user_open_chat = exports.user_online = exports.isDelivered = exports.isSend = exports.deleteForMe = exports.delete_from_me = exports.edit = exports.deleteFromEveryone = exports.delete_from_everyone = exports.userlastVisit = exports.prevChat = exports.PersonalChat = void 0;
const chat_model_1 = require("../models/chat.model");
const user_lastpresence_model_1 = require("../models/user.lastpresence.model");
const disappearing_message_model_1 = require("../models/disappearing.message.model");
const group_create_model_1 = require("../models/group.create.model");
const last_message_controller_1 = require("./last.message.controller");
const durationtoMs_1 = require("../helper/durationtoMs");
const mute_notification_model_1 = require("../models/mute.notification.model");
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
const PersonalChat = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        //this is for testing whether it is working correctly or not
        // throw new Error("Test Error");
        const duration = yield disappearingMessageDuration(data.senderId, data.receiverId);
        //check notification sound
        const sound = yield notificationSound(data.senderId, data.receiverId);
        const createIt = yield chat_model_1.personalChat.create({
            senderId: data.senderId,
            receiverId: data.receiverId,
            message: data.msg,
            messageType: data.messageType,
            docsId: data === null || data === void 0 ? void 0 : data.docsId,
            mimetype: data === null || data === void 0 ? void 0 : data.mimetype,
            filename: data === null || data === void 0 ? void 0 : data.filename,
            sizeInKb: data === null || data === void 0 ? void 0 : data.sizeInKb,
            sizeInMb: data === null || data === void 0 ? void 0 : data.sizeInMb,
            originalname: data === null || data === void 0 ? void 0 : data.originalname,
            expiresAt: duration ? new Date(Date.now() + duration) : null,
            notificationSound: sound,
            isPinned: false,
        });
        if (!createIt) {
            throw new Error("failed to send message");
        }
        return createIt;
    }
    catch (err) {
        console.log(err);
        throw new Error("error saving chat in db");
    }
});
exports.PersonalChat = PersonalChat;
const prevChat = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { senderId, receiverId } = req.body;
        if (!senderId || !receiverId) {
            res.status(400).json({
                success: false,
                message: "senderId or receiverId is missing",
            });
            return;
        }
        const getPrevChat = yield chat_model_1.personalChat.find({
            $or: [{
                    senderId: senderId,
                    receiverId: receiverId,
                }, {
                    senderId: receiverId,
                    receiverId: senderId,
                }],
            hideIt: {
                $nin: [senderId],
            },
            isClear: {
                $nin: [senderId],
            },
        }).sort({ createdAt: 1 });
        res.status(200).json({
            success: true,
            message: "got all chat",
            data: getPrevChat,
        });
        return;
    }
    catch (err) {
        next(err);
    }
});
exports.prevChat = prevChat;
const userlastVisit = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findIt = yield user_lastpresence_model_1.userlastpresence.findOne({ userId: data.userId });
        if (findIt) {
            findIt.date = new Date(Date.now()),
                yield findIt.save();
            return { userId: findIt.userId, updatedAt: findIt.date };
        }
        else {
            const createPresence = yield user_lastpresence_model_1.userlastpresence.create({
                userId: data.userId,
                date: new Date(Date.now()),
            });
            return { userId: createPresence.userId, updatedAt: createPresence.date };
        }
    }
    catch (err) {
        console.log(err);
        throw new Error("error saving last presence");
    }
});
exports.userlastVisit = userlastVisit;
//sender ones
const delete_from_everyone = (_id) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const check = yield chat_model_1.personalChat.findByIdAndDelete({ _id });
        if (!check) {
            throw new Error("cannot find message");
        }
        else {
            return;
        }
    }
    catch (err) {
        throw new Error("error in deleting");
    }
});
exports.delete_from_everyone = delete_from_everyone;
const deleteFromEveryone = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        for (let i = 0; i < data.msgIds.length; i++) {
            const msg = yield chat_model_1.personalChat.findById(data.msgIds[i]);
            if (!msg || msg.senderId !== data.senderId)
                continue;
            yield msg.deleteOne();
        }
        //chatlist update and emit
        const msg = yield chat_model_1.personalChat.find({
            $or: [
                { senderId: data.senderId, receiverId: data.receiverId },
                { senderId: data.receiverId, receiverId: data.senderId },
            ],
            hideIt: { $nin: [data.senderId] }
        });
        const chatList = yield (0, last_message_controller_1.update_chat_list)({ senderId: data.senderId, receiverId: data.receiverId });
        const receiverSocketId = users[data.receiverId];
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("multiple_msg_delete_personal_chat", (msg));
        }
        socket.emit("multiple_msg_delete_personal_chat", (msg));
        if (chatList) {
            io.to(receiverSocketId).emit("chat_list_update", (chatList));
            socket.emit("chat_list_update", (chatList));
        }
    }
    catch (err) {
        throw err;
    }
});
exports.deleteFromEveryone = deleteFromEveryone;
const edit = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const editIt = yield chat_model_1.personalChat.findByIdAndUpdate(data._id, { message: data.msg, isEdited: true }, { returnDocument: "after" });
        if (!editIt) {
            throw new Error("fail to edit message");
        }
        return editIt;
    }
    catch (err) {
        throw new Error("fail to edit message");
    }
});
exports.edit = edit;
const delete_from_me = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const markDeleted = yield chat_model_1.personalChat.findById(data._id);
        if (!markDeleted) {
            throw new Error("message not found");
        }
        else {
            markDeleted.hideIt.push(data.senderId);
            yield markDeleted.save();
            return;
        }
    }
    catch (err) {
        throw new Error("error in deleting");
    }
});
exports.delete_from_me = delete_from_me;
//this delete for me we will do it like user can delete multiple message like it hide multile 
//from user screen
//this is for one to one only 
const deleteForMe = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        for (let i = 0; i < data.msgIds.length; i++) {
            const msg = yield chat_model_1.personalChat.findById(data.msgIds[i]);
            if (!msg)
                continue;
            msg.hideIt.push(data.senderId);
            yield msg.save();
        }
        const messages = yield chat_model_1.personalChat.find({
            $or: [
                { senderId: data.senderId, receiverId: data.receiverId },
                { senderId: data.receiverId, receiverId: data.senderId },
            ],
            hideIt: { $nin: [data.senderId] }
        });
        socket.emit("msg_delete_from_user_side_personalChat", (messages));
    }
    catch (err) {
        throw err;
    }
});
exports.deleteForMe = deleteForMe;
//isSent isDelievered isSeen
const isSend = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const assignIsSend = yield chat_model_1.personalChat.findById({ _id: data._id });
        if (!assignIsSend) {
            throw new Error("something went wrong");
        }
        assignIsSend.IsSend = true;
        yield assignIsSend.save();
        return assignIsSend;
    }
    catch (err) {
        throw err;
    }
});
exports.isSend = isSend;
const isDelivered = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const assignItDelievered = yield chat_model_1.personalChat.findById({ _id: data._id });
        if (!assignItDelievered) {
            throw new Error("message not found");
        }
        assignItDelievered.IsSend = true;
        assignItDelievered.isDelivered = true;
        yield assignItDelievered.save();
        return assignItDelievered;
    }
    catch (err) {
        throw new Error("failed to delievered message");
    }
});
exports.isDelivered = isDelivered;
const user_online = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const messages = yield chat_model_1.personalChat.find({ receiverId: data.userId, isDelivered: false });
        for (const msg of messages) {
            msg.IsSend = true;
            msg.isDelivered = true;
            yield msg.save();
        }
        return messages;
    }
    catch (err) {
        throw new Error("something went wrong");
    }
});
exports.user_online = user_online;
const user_open_chat = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const messages = yield chat_model_1.personalChat.find({ senderId: data.receiverId, receiverId: data.senderId, isSeen: false }).select("_id");
        const markSeen = messages.map(msg => msg._id.toString());
        yield chat_model_1.personalChat.updateMany({
            senderId: data.receiverId, receiverId: data.senderId, isSeen: false
        }, {
            $set: {
                IsSend: true,
                isDelivered: true,
                isSeen: true,
            }
        });
        return markSeen;
    }
    catch (err) {
        throw err;
    }
});
exports.user_open_chat = user_open_chat;
const markIsSeen = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findIt = yield chat_model_1.personalChat.findOne({ _id: data._id });
        if (findIt) {
            findIt.IsSend = true;
            findIt.isDelivered = true;
            findIt.isSeen = true;
            yield findIt.save();
        }
        return findIt;
    }
    catch (err) {
        throw new Error("something went wrong");
    }
});
exports.markIsSeen = markIsSeen;
//total pending message
//basically it is sender Id mongo db pipeline
const totalPendingMessage = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const messages = yield chat_model_1.personalChat.aggregate([
            {
                $match: {
                    receiverId: data.userId,
                    isSeen: false,
                },
            },
            {
                $group: {
                    _id: "$senderId",
                    count: { $sum: 1 },
                },
            },
            {
                $project: {
                    _id: 0,
                    senderId: "$_id",
                    count: 1,
                }
            },
        ]);
        return messages;
    }
    catch (err) {
        throw new Error("fail to show pending message");
    }
});
exports.totalPendingMessage = totalPendingMessage;
const allGroupsOfSender = (senderId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.find({ peoplesId: senderId });
        return group;
    }
    catch (err) {
        throw err;
    }
});
exports.allGroupsOfSender = allGroupsOfSender;
const emitPendingCountToUser = (userId, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const receiverId = users[userId];
        if (!receiverId)
            return;
        const response = yield (0, exports.totalPendingMessage)({ userId });
        io.to(receiverId).emit("unseen_message_count", (response));
    }
    catch (err) {
        throw err;
    }
});
exports.emitPendingCountToUser = emitPendingCountToUser;
