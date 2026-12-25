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
exports.clearSomePendingMessage = exports.emitPendingCountToUser = exports.allPendingMessage = exports.showAllMessage = exports.emoji = exports.replyToParent = exports.emitMessageInGroup = exports.allLinks = exports.allDocs = exports.allMedia = exports.getDuationgMessage = exports.changeGroupDisappearingMessageSetting = exports.canChange = exports.changedMuteNotificationSetting = exports.muteNotificattion = exports.showFavourites = exports.addToFavourites = exports.allNotSeenMessage = exports.delieveredTo = exports.seenByy = exports.messageInfo = exports.clearChat = exports.delete_from_me = exports.deleteFromMe = exports.editGroupMessage = exports.delete_msg_from_everyone = exports.deleteMessageFromEveryone = exports.createMessage = void 0;
const group_message_model_1 = require("../models/group.message.model");
const disappearing_message_model_1 = require("../models/disappearing.message.model");
const durationtoMs_1 = require("../helper/durationtoMs");
const mute_notification_model_1 = require("../models/mute.notification.model");
const group_create_model_1 = require("../models/group.create.model");
const favourites_model_1 = require("../models/favourites.model");
const AppError_1 = require("../helper/AppError");
const mongoose_1 = __importDefault(require("mongoose"));
const durationtoMs_2 = require("../helper/durationtoMs");
const group_lastMessage_controller_1 = require("./group.lastMessage.controller");
//group message is which we send message to person ok
//here _id is the group id 
const createMessage = (data) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const [group, checkDuration, muteGroupNotification] = yield Promise.all([
            group_create_model_1.groupChatModel.findById(data._id),
            disappearing_message_model_1.groupDisappearingMessageModel.findById(data._id),
            mute_notification_model_1.muteGroupNotificationModel.findOne({ groupId: data._id, senderId: data.senderId })
        ]);
        if (!group) {
            throw new Error("group not find");
        }
        if (group.onlyAdminSendMessage) {
            //here check if it is admin or not
            //because if admin turn on only admin can send message option we have to decline this
            const isAdmin = group.admin.some((id) => id.toString() === data.senderId.toString());
            if (!isAdmin) {
                (0, AppError_1.fail)("only admin can send message");
            }
        }
        let duration = null;
        if (checkDuration) {
            duration = (0, durationtoMs_1.durationtoMs)(checkDuration.duration);
        }
        const createGroupMessage = yield group_message_model_1.groupMessage.create({
            groupId: group._id,
            senderId: data.senderId,
            message: data.message,
            messageType: data.messageType,
            fileUrl: data === null || data === void 0 ? void 0 : data.fileUrl,
            mimetype: data === null || data === void 0 ? void 0 : data.mimetype,
            filename: data === null || data === void 0 ? void 0 : data.filename,
            orignalname: data === null || data === void 0 ? void 0 : data.originalname,
            sizeInKb: Number((_a = data === null || data === void 0 ? void 0 : data.sizeInKb) !== null && _a !== void 0 ? _a : 0),
            sizeInMb: Number((_b = data === null || data === void 0 ? void 0 : data.sizeInMb) !== null && _b !== void 0 ? _b : 0),
            expiresAt: duration ? new Date(Date.now() + duration) : null,
        });
        if (!createGroupMessage) {
            throw new Error("failed to create message");
        }
        createGroupMessage.isSend = true;
        const id = new mongoose_1.default.Types.ObjectId(data.senderId);
        createGroupMessage.seenBy.push(id);
        createGroupMessage.deliveredTo.push(id);
        yield createGroupMessage.save();
        yield (0, group_lastMessage_controller_1.storeGroupLastMessage)({
            groupId: createGroupMessage.groupId.toString(),
            senderId: data.senderId,
            msgId: createGroupMessage._id.toString(),
            message: createGroupMessage.message,
            messageType: createGroupMessage.messageType,
            filename: createGroupMessage === null || createGroupMessage === void 0 ? void 0 : createGroupMessage.filename,
            orignalname: createGroupMessage === null || createGroupMessage === void 0 ? void 0 : createGroupMessage.orignalname,
            mimetype: createGroupMessage === null || createGroupMessage === void 0 ? void 0 : createGroupMessage.mimetype,
        }, group);
        return createGroupMessage;
    }
    catch (err) {
        console.log(err);
        throw err;
    }
});
exports.createMessage = createMessage;
// this is basically delete for everyone query
const deleteMessageFromEveryone = (data, socket, io, users, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [group, msg] = yield Promise.all([
            group_create_model_1.groupChatModel.findById(data._id),
            group_message_model_1.groupMessage.findById(data.msgId),
        ]);
        if (!group) {
            (0, AppError_1.fail)("group not found");
            return;
        }
        if (!msg) {
            (0, AppError_1.fail)("message is already deleted or technical error at our end");
            return;
        }
        if (msg.senderId.toString() !== data.senderId.toString()) {
            (0, AppError_1.fail)("don't have access to delete the message");
            return;
        }
        yield msg.deleteOne();
        for (let i = 0; i < group.peoplesId.length; i++) {
            const id = group.peoplesId[i].toString();
            if (!activeGroupChats[id])
                continue;
            const isOnSameChat = activeGroupChats[id] === group._id.toString();
            const receiverSocketId = users[id];
            if (isOnSameChat && receiverSocketId) {
                const allMsg = yield group_message_model_1.groupMessage.find({ groupId: data._id, hideIt: { $nin: [id] } });
                io.to(receiverSocketId).emit("delete_message_db", (allMsg));
            }
        }
        const allMsg = yield group_message_model_1.groupMessage.find({ groupId: data._id, hideIt: { $nin: [data.senderId] }
        }).sort({ createdAt: 1 });
        socket.emit("delete_message_db", (allMsg));
        yield (0, group_lastMessage_controller_1.update_group_chatlist_delete)({ _id: data._id, senderId: data.senderId }, socket, io, users, group);
    }
    catch (err) {
        console.log(err);
        throw err;
    }
});
exports.deleteMessageFromEveryone = deleteMessageFromEveryone;
const delete_msg_from_everyone = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data.groupId);
        if (!group) {
            throw new Error("group not found");
        }
        for (let i = 0; i < data.msgIds.length; i++) {
            const msg = yield group_message_model_1.groupMessage.findById(data.msgIds[i]);
            if (!msg || msg.senderId.toString() !== data.senderId.toString())
                continue;
            yield msg.deleteOne();
        }
        for (let i = 0; i < group.peoplesId.length; i++) {
            const receiverSocketId = users[group.peoplesId[i].toString()];
            if (group.peoplesId[i].toString() === data.senderId.toString()) {
                continue;
            }
            const allMsg = yield group_message_model_1.groupMessage.find({ groupId: data.groupId, hideIt: { $nin: [group.peoplesId[i].toString()] } });
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("group_messages_deleted_from_db", (allMsg));
            }
        }
        const allMsg = yield group_message_model_1.groupMessage.find({ groupId: data.groupId, hideIt: { $nin: [data.senderId.toString()] } });
        socket.emit("group_messages_deleted_from_db", (allMsg));
        //group chat list update
        yield (0, group_lastMessage_controller_1.update_group_chatlist_delete)({ _id: data.groupId, senderId: data.senderId }, socket, io, users, group);
    }
    catch (err) {
        throw err;
    }
});
exports.delete_msg_from_everyone = delete_msg_from_everyone;
//edit message
const editGroupMessage = (data, socket, io, users, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [group, msg] = yield Promise.all([
            group_create_model_1.groupChatModel.findById(data._id),
            group_message_model_1.groupMessage.findById(data.msgId),
        ]);
        if (!group) {
            throw new Error("group not found");
        }
        if (!msg) {
            throw new Error("msg not found");
        }
        if (msg.messageType !== "text") {
            throw new Error("only text message can be edited");
        }
        if (msg.senderId.toString() !== data.senderId.toString()) {
            throw new Error("don't have access to edit this");
        }
        msg.message = data.message;
        msg.isEdited = true;
        yield msg.save();
        yield msg.populate("senderId", "name avatar");
        for (let i = 0; i < group.peoplesId.length; i++) {
            const id = group.peoplesId[i].toString();
            if (!activeGroupChats[id])
                continue;
            const activeChats = activeGroupChats[id] === msg.groupId.toString();
            const receiverId = users[id];
            if (activeChats && receiverId) {
                io.to(receiverId).emit("group_message_edited", (msg));
            }
        }
        socket.emit("group_message_edited", (msg));
        yield (0, group_lastMessage_controller_1.updateGroupChatListEdit)({ _id: group._id.toString(), msgId: msg._id.toString(), senderId: data.senderId }, socket, io, users, group);
    }
    catch (err) {
        console.log(err);
        throw err;
    }
});
exports.editGroupMessage = editGroupMessage;
//this is basically hide from senderId side 
const deleteFromMe = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [group, msg] = yield Promise.all([
            group_create_model_1.groupChatModel.findById(data._id),
            group_message_model_1.groupMessage.findById(data.msgId),
        ]);
        if (!group) {
            (0, AppError_1.fail)("group not found");
            return;
        }
        if (!msg) {
            (0, AppError_1.fail)("message not found");
            return;
        }
        msg.hideIt.push(data.senderId);
        yield msg.save();
    }
    catch (err) {
        console.log(err);
        throw err;
    }
});
exports.deleteFromMe = deleteFromMe;
//delete for me multiple messages delete for me
const delete_from_me = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        for (let i = 0; i < data.msgIds.length; i++) {
            const msg = yield group_message_model_1.groupMessage.findById(data.msgIds[i]);
            if (!msg)
                continue;
            msg.hideIt.push(data.senderId);
            yield msg.save();
        }
        const allMessages = yield group_message_model_1.groupMessage.find({ groupId: data.groupId, hideIt: { $nin: [data.senderId] } });
        socket.emit("msg_delete_from_user_side_groupChat", (allMessages));
    }
    catch (err) {
        throw err;
    }
});
exports.delete_from_me = delete_from_me;
//clear chat
const clearChat = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            (0, AppError_1.fail)("group not found");
            return;
        }
        //taking a little bit longer time
        // const findByGroupId=await groupMessage.find({groupId:data._id});
        // for(let i=0;i<findByGroupId.length;i++){
        //     findByGroupId[i].hideIt.push(data.senderId);
        //     await findByGroupId[i].save();
        // }
        //after this we have to emit again from frontend chat clear message
        yield group_message_model_1.groupMessage.updateMany({ groupId: data._id }, { $addToSet: { hideIt: data.senderId } });
    }
    catch (err) {
        throw err;
    }
});
exports.clearChat = clearChat;
// export const afterClearChat=async(data:{_id:string,senderId:string})=>{
// try{
// const group=await groupChatModel.findById(data._id);
// if(!group){
//     throw new Error("group not found");
// }
// const msg=await groupMessage.find({groupId:data._id,hideIt:{$nin:[data.senderId]}});
// return msg;
// }catch(err){
//     throw err;
// }
// }
//here we will write about basic info about message seen deleiveredTo
const messageInfo = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [group, msg] = yield Promise.all([
            group_create_model_1.groupChatModel.findById(data._id),
            group_message_model_1.groupMessage.findById(data.msgId),
        ]);
        if (!group) {
            (0, AppError_1.fail)("group not found");
            return;
        }
        if (!msg) {
            (0, AppError_1.fail)("msg info not found");
            return;
        }
        yield msg.populate("deliveredTo", "name avatar");
        yield msg.populate("seenBy", "name avatar");
        const uniqueDeliveredTo = Array.from(new Map(msg.deliveredTo.map((u) => [u._id.toString(), u])).values());
        const uniqueSeenBy = Array.from(new Map(msg.seenBy.map((u) => [u._id.toString(), u])).values());
        let seenBy = 0, delivered = 0;
        for (let i = 0; i < group.peoplesId.length; i++) {
            const peoplesId = group.peoplesId[i].toString();
            if (uniqueDeliveredTo.some((user) => user._id.toString() === peoplesId.toString()))
                delivered++;
            if (uniqueSeenBy.some((user) => user._id.toString() === peoplesId.toString()))
                seenBy++;
        }
        return {
            _id: msg._id,
            message: msg.message,
            messageType: msg.messageType,
            deliveredTo: uniqueDeliveredTo,
            seenBy: uniqueSeenBy,
            deliveredRemaining: group.peoplesId.length - delivered,
            seenRemaining: group.peoplesId.length - seenBy,
        };
    }
    catch (err) {
        throw err;
    }
});
exports.messageInfo = messageInfo;
const seenByy = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        const id = new mongoose_1.default.Types.ObjectId(data.senderId);
        // atomic - duplicate kabhi push nahi hoga
        yield group_message_model_1.groupMessage.updateMany({ groupId: data._id }, { $addToSet: { seenBy: id } });
        const groupPersonsLength = group.peoplesId.length;
        yield group_message_model_1.groupMessage.updateMany({ groupId: data._id, $expr: { $eq: [{ $size: "$seenBy" }, groupPersonsLength] } }, { $set: { isSeen: true } });
        const msg = yield group_message_model_1.groupMessage.find({ groupId: data._id });
        for (let i = 0; i < group.peoplesId.length; i++) {
            const pid = group.peoplesId[i].toString();
            const receiverSocketId = users[pid];
            if (pid === data.senderId.toString())
                continue;
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("group_message_seen", (msg));
            }
        }
        socket.emit("group_message_seen", (msg));
    }
    catch (err) {
        throw err;
    }
});
exports.seenByy = seenByy;
const delieveredTo = (data, users, socket, io, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findAllGroups = yield group_create_model_1.groupChatModel.find({ peoplesId: data.senderId });
        const id = new mongoose_1.default.Types.ObjectId(data.senderId);
        for (let i = 0; i < findAllGroups.length; i++) {
            const groupId = findAllGroups[i]._id;
            const totalMembersInGroup = findAllGroups[i].peoplesId.length;
            yield group_message_model_1.groupMessage.updateMany({ groupId: groupId }, { $addToSet: { deliveredTo: id } });
            yield group_message_model_1.groupMessage.updateMany({ groupId: groupId, $expr: { $eq: [{ $size: "$deliveredTo" }, totalMembersInGroup] } }, { $set: { isDelivered: true } });
            const allMessages = yield group_message_model_1.groupMessage.find({ groupId: groupId });
            for (let k = 0; k < findAllGroups[i].peoplesId.length; k++) {
                const pid = findAllGroups[i].peoplesId[k].toString();
                const receiverId = users[pid];
                if (receiverId) {
                    io.to(receiverId).emit("group_message_delivered", (allMessages));
                }
            }
        }
    }
    catch (err) {
        throw err;
    }
});
exports.delieveredTo = delieveredTo;
//total pending message of all group in which user has joined which we have to show on chatlist
const allNotSeenMessage = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.find({ peoplesId: data.senderId });
        const record = {};
        for (let i = 0; i < group.length; i++) {
            const allMessages = yield group_message_model_1.groupMessage.find({ groupId: group[i]._id });
            let count = 0;
            for (let i = 0; i < allMessages.length; i++) {
                const findUserId = allMessages[i].seenBy.some((id) => id.toString() === data.senderId.toString());
                if (!findUserId) {
                    count++;
                }
            }
            //now here push some how logic groupId and count
            const groupId = group[i]._id.toString();
            record[groupId] = count;
        }
        return record;
    }
    catch (err) {
        throw err;
    }
});
exports.allNotSeenMessage = allNotSeenMessage;
//add group to favourites
const addToFavourites = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            (0, AppError_1.fail)("group not found");
        }
        const checkFav = yield favourites_model_1.groupFavourites.findOne({ groupId: data._id, senderId: data.senderId });
        if (!checkFav) {
            const groupId = new mongoose_1.default.Types.ObjectId(data._id);
            const id = new mongoose_1.default.Types.ObjectId(data.senderId);
            const create = yield favourites_model_1.groupFavourites.create({
                groupId,
                senderId: id,
                isMarkedAsFavourites: true,
            });
            if (!create) {
                (0, AppError_1.fail)("fail to add into favourites");
            }
            return create;
        }
        else {
            const favourites = yield favourites_model_1.groupFavourites.findOne({ groupId: data._id, senderId: data.senderId });
            if (favourites) {
                if (favourites.isMarkedAsFavourites) {
                    favourites.isMarkedAsFavourites = !favourites.isMarkedAsFavourites;
                    yield favourites.save();
                    return "Remove from favourites";
                }
                else {
                    favourites.isMarkedAsFavourites = !favourites.isMarkedAsFavourites;
                    yield favourites.save();
                    return "Add to favourites";
                }
            }
        }
    }
    catch (err) {
        throw err;
    }
});
exports.addToFavourites = addToFavourites;
//only person who create group can see favourites
const showFavourites = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            (0, AppError_1.fail)("group not found");
        }
        if ((group === null || group === void 0 ? void 0 : group.groupCreatorId.toString()) !== data.senderId) {
            (0, AppError_1.fail)("you don't have access to view the favourites in the group");
        }
        const findFavourites = yield favourites_model_1.groupFavourites.find({ groupId: data._id }).populate("senderId", "name avatar");
        if (findFavourites.length == 0) {
            return;
        }
        else {
            return findFavourites;
        }
    }
    catch (err) {
        throw err;
    }
});
exports.showFavourites = showFavourites;
//mute notification
//groupId and senderId
//whenever user click on mute notification we fetch latest mute notification
//that is set by user
const muteNotificattion = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            (0, AppError_1.fail)("group not found");
            return "off";
        }
        const findMuteNotification = yield mute_notification_model_1.muteGroupNotificationModel.
            findOne({ groupId: data._id, senderId: data.senderId });
        if (findMuteNotification) {
            const now = Date.now();
            if (findMuteNotification.duration !== "off" && findMuteNotification.duration !== "always"
                && findMuteNotification.mutedUntil !== null && now >= findMuteNotification.mutedUntil.getTime()) {
                findMuteNotification.duration = "off";
                findMuteNotification.mutedUntil = null;
            }
            yield findMuteNotification.save();
            return findMuteNotification.duration;
        }
        return "off";
    }
    catch (err) {
        throw err;
    }
});
exports.muteNotificattion = muteNotificattion;
const changedMuteNotificationSetting = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            (0, AppError_1.fail)("group not found");
            return;
        }
        const expiry = (0, durationtoMs_2.getMuteExpiry)(data.duration);
        const changeSetting = yield mute_notification_model_1.muteGroupNotificationModel.findOne({ groupId: data._id, senderId: data.senderId });
        if (!changeSetting) {
            const create = yield mute_notification_model_1.muteGroupNotificationModel.create({
                groupId: data._id,
                senderId: data.senderId,
                duration: data.duration,
                mutedUntil: expiry,
            });
            if (!create) {
                (0, AppError_1.fail)("fail to create mute notification model");
            }
            return create.duration;
        }
        else {
            changeSetting.duration = data.duration;
            changeSetting.mutedUntil = expiry;
            yield changeSetting.save();
            return changeSetting.duration;
        }
    }
    catch (err) {
        throw err;
    }
});
exports.changedMuteNotificationSetting = changedMuteNotificationSetting;
//extra flag for disappearing value
const canChange = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        if (group.changeDisappearingMessageSetting) {
            socket.emit("can_update_disappearing_message");
        }
        else {
            const checkAdmin = group.admin.some((id) => id.toString() === data.senderId.toString());
            if (!checkAdmin) {
                socket.emit("cannot_update_disappearing_message");
                return;
            }
            socket.emit("can_update_disappearing_message");
        }
    }
    catch (err) {
        throw err;
    }
});
exports.canChange = canChange;
//disappearing message
//if admin has mark it false then on client side w have ti show disable option
//here we have to store message on chat message type system and then emit it
const changeGroupDisappearingMessageSetting = (data, socket, io, users, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            (0, AppError_1.fail)("group not found");
            return;
        }
        if (group.changeDisappearingMessageSetting) {
            const checkDurationExist = yield disappearing_message_model_1.groupDisappearingMessageModel.findOne({ groupId: data._id });
            if (!checkDurationExist) {
                const create = yield disappearing_message_model_1.groupDisappearingMessageModel.create({
                    groupId: data._id,
                    senderId: data.senderId,
                    duration: data.duration,
                });
                //return create;
                //create message
                const detailData = create;
                const userDetail = yield detailData.populate("senderId", "name avatar");
                const nameInfo = userDetail.senderId;
                const msg = yield group_message_model_1.groupMessage.create({
                    groupId: data._id,
                    senderId: data.senderId,
                    message: `${nameInfo.name} change the group setting to ${create.duration}`,
                    messageType: "system",
                });
                //here we have to emit to all who are online we will wroye that logic
                for (let i = 0; i < group.peoplesId.length; i++) {
                    const id = group.peoplesId[i].toString();
                    const receiverId = users[id];
                    if (receiverId) {
                        io.to(receiverId).emit("receive_group_message", (msg));
                        io.to(receiverId).emit("put_group_disappearing_value", (data.duration));
                    }
                }
                return create.duration;
            }
            else {
                checkDurationExist.duration = data.duration;
                checkDurationExist.senderId = data.senderId;
                yield checkDurationExist.save();
                const durationData = checkDurationExist;
                const updatedData = yield durationData.populate("senderId", "name avatar");
                const senderInfo = updatedData.senderId;
                const msg = yield group_message_model_1.groupMessage.create({
                    groupId: data._id,
                    senderId: data.senderId,
                    message: `${senderInfo.name} change the group setting to ${data.duration}`,
                    messageType: "system",
                });
                for (let i = 0; i < group.peoplesId.length; i++) {
                    const id = group.peoplesId[i].toString();
                    const receiverId = users[id];
                    if (receiverId) {
                        io.to(receiverId).emit("receive_group_message", (msg));
                        io.to(receiverId).emit("put_group_disappearing_value", (data.duration));
                    }
                }
                return data.duration;
            }
        }
        else {
            const checkIsAdmin = group.admin.some((id) => id.toString() === data.senderId.toString());
            if (!checkIsAdmin) {
                throw new Error("don't have access t change the group setting");
            }
            else {
                const findDuration = yield disappearing_message_model_1.groupDisappearingMessageModel.findOne({ groupId: data._id });
                if (!findDuration) {
                    const create = yield disappearing_message_model_1.groupDisappearingMessageModel.create({
                        groupId: data._id,
                        senderId: data.senderId,
                        duration: data.duration,
                    });
                    const detailData = create;
                    const userDetail = yield detailData.populate("senderId", "name avatar");
                    const nameInfo = userDetail.senderId;
                    const msg = yield group_message_model_1.groupMessage.create({
                        groupId: data._id,
                        senderId: data.senderId,
                        message: `${nameInfo.name} change the group setting to ${create.duration}`,
                        messageType: "system",
                    });
                    //here we have to emit to all who are online we will wroye that logic
                    for (let i = 0; i < group.peoplesId.length; i++) {
                        const id = group.peoplesId[i].toString();
                        const receiverId = users[id];
                        if (receiverId) {
                            io.to(receiverId).emit("receive_group_message", (msg));
                            io.to(receiverId).emit("put_group_disappearing_value", (data.duration));
                        }
                    }
                    return create.duration;
                }
                else {
                    findDuration.duration = data.duration;
                    findDuration.senderId = data.senderId;
                    yield findDuration.save();
                    const durationData = findDuration;
                    const updatedData = yield durationData.populate("senderId", "name avatar");
                    const senderInfo = updatedData.senderId;
                    const msg = yield group_message_model_1.groupMessage.create({
                        groupId: data._id,
                        senderId: data.senderId,
                        message: `${senderInfo.name} change the group setting to ${data.duration}`,
                        messageType: "system",
                    });
                    for (let i = 0; i < group.peoplesId.length; i++) {
                        const id = group.peoplesId[i].toString();
                        const receiverId = users[id];
                        if (receiverId) {
                            io.to(receiverId).emit("receive_group_message", (msg));
                            io.to(receiverId).emit("put_group_disappearing_value", (data.duration));
                        }
                    }
                    return data.duration;
                }
            }
        }
    }
    catch (err) {
        console.log(err);
        throw err;
    }
});
exports.changeGroupDisappearingMessageSetting = changeGroupDisappearingMessageSetting;
const getDuationgMessage = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            (0, AppError_1.fail)("group not found");
            return;
        }
        const duration = yield disappearing_message_model_1.groupDisappearingMessageModel.findOne({ groupId: data._id });
        if (duration) {
            return duration.duration;
        }
        else {
            return "off";
        }
    }
    catch (err) {
        throw err;
    }
});
exports.getDuationgMessage = getDuationgMessage;
//now here we will show all media files links
const allMedia = (_id) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const media = yield group_message_model_1.groupMessage.find({ groupId: _id, mimetype: { $regex: "^(image|video)", $options: "i" } });
        return media;
    }
    catch (err) {
        throw err;
    }
});
exports.allMedia = allMedia;
const allDocs = (_id) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const docs = yield group_message_model_1.groupMessage.find({ groupId: _id, mimetype: { $regex: "^(application)", $options: "i" } });
        return docs;
    }
    catch (err) {
        throw err;
    }
});
exports.allDocs = allDocs;
const allLinks = (_id) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const links = yield group_message_model_1.groupMessage.find({ groupId: _id,
            message: { $regex: "((https?:\\/\\/)?(www\\.)?[a-zA-Z0-9-]+\\.[a-zA-Z]{2,}(\\/[^\\s]*)?)", $options: "i" },
            messageType: "text",
        });
        return links;
    }
    catch (err) {
        throw err;
    }
});
exports.allLinks = allLinks;
//here the logic is basically we will emit message according to 
//here we basically deieiver message
//_id is groupId basically
//   socket.on("group_chat_list_update", handleGroupChatListUpdate);
//         socket.on("allPendingMessage", handlePendingMessages);
const emitMessageInGroup = (data, msgData, users, activeGroupChats, socket, io) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            (0, AppError_1.fail)("group not found");
            return;
        }
        const msg = yield group_message_model_1.groupMessage.findById(msgData._id);
        if (!msg) {
            (0, AppError_1.fail)("msg not found ot something went wrong");
            return;
        }
        yield msg.populate("senderId", "name avatar");
        for (let i = 0; i < group.peoplesId.length; i++) {
            const receiverId = group.peoplesId[i].toString();
            if (receiverId === data.senderId.toString()) {
                continue;
            }
            const toNotify = (yield (0, exports.muteNotificattion)({ _id: data._id, senderId: receiverId })) || "off";
            const alreadyDelivered = msg.deliveredTo.some((id) => id.toString() === receiverId);
            const alreadySeen = msg.seenBy.some((id) => id.toString() === receiverId);
            if (activeGroupChats[receiverId] === data._id) {
                const id = new mongoose_1.default.Types.ObjectId(receiverId);
                if (!alreadyDelivered)
                    msg.deliveredTo.push(id);
                if (!alreadySeen)
                    msg.seenBy.push(id);
                const receiverSocketId = users[receiverId];
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit("receive_group_message", Object.assign(Object.assign({}, msg.toObject()), { notificationSound: toNotify }));
                }
            }
            else if (activeGroupChats[receiverId] !== data._id && users[receiverId]) {
                const id = new mongoose_1.default.Types.ObjectId(receiverId);
                if (!alreadyDelivered)
                    msg.deliveredTo.push(id);
                const receiverSocketId = users[receiverId];
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit("receive_group_message", Object.assign(Object.assign({}, msg.toObject()), { notificationSound: toNotify }));
                }
            }
        }
        socket.emit("receive_group_message", (msg));
        yield msg.save();
        for (let i = 0; i < group.peoplesId.length; i++) {
            const receiverId = group.peoplesId[i].toString();
            if (receiverId === data.senderId.toString())
                continue;
            yield (0, exports.emitPendingCountToUser)(receiverId, io, users);
        }
        if (group.peoplesId.length === msg.deliveredTo.length) {
            msg.isDelivered = true;
            yield msg.save();
            socket.emit("update_deliveredTo", (msg));
        }
        if (group.peoplesId.length === msg.seenBy.length) {
            msg.isSeen = true;
            yield msg.save();
            socket.emit("update_seenBy", (msg));
        }
    }
    catch (err) {
        console.log(err);
        throw err;
    }
});
exports.emitMessageInGroup = emitMessageInGroup;
//parent reply reply on reply
const replyToParent = (data, socket, io, users, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [group, msg, checkDuration, muteGroupNotification] = yield Promise.all([
            group_create_model_1.groupChatModel.findById(data._id),
            group_message_model_1.groupMessage.findById(data.msgId),
            disappearing_message_model_1.groupDisappearingMessageModel.findById(data._id),
            mute_notification_model_1.muteGroupNotificationModel.findOne({ groupId: data._id, senderId: data.senderId })
        ]);
        if (!group) {
            (0, AppError_1.fail)("group not found");
            return;
        }
        if (!msg) {
            (0, AppError_1.fail)("message not found");
            return;
        }
        if (group.onlyAdminSendMessage) {
            const isAdmin = group.admin.some((id) => id.toString() === data.senderId.toString());
            if (!isAdmin) {
                (0, AppError_1.fail)("only admin can send message");
                return;
            }
        }
        let duration = null;
        if (checkDuration) {
            duration = (0, durationtoMs_1.durationtoMs)(checkDuration.duration);
        }
        let notification = "off";
        if (muteGroupNotification) {
            notification = muteGroupNotification.duration;
        }
        const createGroupMessage = yield group_message_model_1.groupMessage.create({
            groupId: group._id,
            senderId: data.senderId,
            message: data.message,
            messageType: data.messageType,
            expiresAt: duration ? new Date(Date.now() + duration) : null,
            notificationSound: notification,
        });
        if (!createGroupMessage) {
            throw new Error("failed to create message");
        }
        const msgId = new mongoose_1.default.Types.ObjectId(data.msgId);
        const userId = new mongoose_1.default.Types.ObjectId(data.senderId);
        createGroupMessage.parentReply.push({ messageId: msgId, userId: userId, message: msg.message, messageType: msg.messageType });
        yield createGroupMessage.populate("parentReply.userId", "name avatar");
        yield createGroupMessage.save();
        for (let i = 0; i < group.peoplesId.length; i++) {
            const id = group.peoplesId[i].toString();
            const activeChats = activeGroupChats[id];
            if (!activeChats || activeChats !== msg.groupId.toString())
                return;
            const receiverSocketId = users[id];
            if (activeChats && receiverSocketId) {
                io.to(receiverSocketId).emit("reply_on_parent_message", (createGroupMessage));
            }
        }
        socket.emit("reply_on_parent_reply", (createGroupMessage));
    }
    catch (err) {
        throw err;
    }
});
exports.replyToParent = replyToParent;
//groupId _id msgId messageId
const emoji = (data, socket, io, users, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            (0, AppError_1.fail)("group not found");
            return;
        }
        const msg = yield group_message_model_1.groupMessage.findById(data.msgId);
        if (!msg) {
            throw new Error("message not found");
        }
        const exist = msg.reaction.find((id) => id.userId.toString() === data.senderId.toString());
        if (exist) {
            if (exist.emoji === data.emoji) {
                msg.reaction = msg.reaction.filter((id) => id.userId.toString() !== data.senderId.toString());
            }
            else {
                exist.emoji = data.emoji;
            }
        }
        else {
            const id = new mongoose_1.default.Types.ObjectId(data.senderId);
            msg.reaction.push({ userId: id, emoji: data.emoji });
        }
        yield msg.save();
        for (let i = 0; i < group.peoplesId.length; i++) {
            const id = group.peoplesId[i].toString();
            const activeChats = activeGroupChats[id];
            if (!activeChats)
                continue;
            const receiverSocketId = users[id];
            if (activeChats === msg.groupId.toString() && receiverSocketId) {
                io.to(receiverSocketId).emit("emoji_operation", (msg));
            }
        }
        socket.emit("emoji_operation", (msg));
    }
    catch (err) {
        throw err;
    }
});
exports.emoji = emoji;
//show all message to user
const showAllMessage = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const message = yield group_message_model_1.groupMessage.find({ groupId: data._id,
            hideIt: { $nin: [data.senderId] }
        }).sort({ createdAt: 1 }).populate("senderId", "name avatar");
        return message;
    }
    catch (err) {
        throw err;
    }
});
exports.showAllMessage = showAllMessage;
const computePendingForUser = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    let response = [];
    const groups = yield group_create_model_1.groupChatModel.find({ peoplesId: userId });
    for (let i = 0; i < groups.length; i++) {
        const id = groups[i]._id.toString();
        const msg = yield group_message_model_1.groupMessage.find({ groupId: id, messageType: { $ne: "system" } });
        let count = 0;
        for (let j = 0; j < msg.length; j++) {
            const checkIt = msg[j].seenBy.some((sid) => sid.toString() === userId.toString());
            if (!checkIt)
                count++;
        }
        response.push({ id, count });
    }
    return response;
});
const allPendingMessage = (senderId, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const response = yield computePendingForUser(senderId);
        socket.emit("allPendingMessage", (response));
        return response;
    }
    catch (err) {
        throw err;
    }
});
exports.allPendingMessage = allPendingMessage;
const emitPendingCountToUser = (userId, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const receiverSocketId = users[userId];
        if (!receiverSocketId)
            return;
        const response = yield computePendingForUser(userId);
        io.to(receiverSocketId).emit("allPendingMessage", (response));
    }
    catch (err) {
        throw err;
    }
});
exports.emitPendingCountToUser = emitPendingCountToUser;
const clearSomePendingMessage = (data, socket, io) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        yield group_message_model_1.groupMessage.updateMany({ groupId: data._id }, { $addToSet: { seenBy: data.senderId } });
        yield (0, exports.allPendingMessage)(data.senderId, socket);
    }
    catch (err) {
        throw err;
    }
});
exports.clearSomePendingMessage = clearSomePendingMessage;
