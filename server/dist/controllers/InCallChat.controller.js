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
exports.reaction = exports.allMessages = exports.getAllViewed = exports.viewed = exports.reply = exports.toggleLike = exports.updateMsg = exports.deleteMsg = exports.createMsg = void 0;
const InCallChat_model_1 = require("../models/InCallChat.model");
const group_create_model_1 = require("../models/group.create.model");
const mongoose_1 = __importDefault(require("mongoose"));
const createMsg = (data, socket, io, users, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data.groupId);
        if (!group) {
            throw new Error("group not found");
        }
        const IsMember = group.peoplesId.some((id) => id.toString() === data.senderId.toString());
        const IsAdmin = group.admin.some((id) => id.toString() === data.senderId.toString());
        if (!IsMember && !IsAdmin) {
            throw new Error("you can't send message because you are no longer member");
        }
        if (group.callStatus === "free") {
            throw new Error("call is over you can't send message to it anymore");
        }
        const create = yield InCallChat_model_1.callChat.create({
            callId: data.callId,
            groupId: data.groupId,
            message: data.message,
            senderId: data.senderId,
        });
        if (!create) {
            throw new Error("failed to send message");
        }
        const members = Array.from(new Set([
            ...group.peoplesId.map((p) => p.toString()),
            ...group.admin.map((a) => a.toString())
        ]));
        for (let i = 0; i < members.length; i++) {
            const id = members[i].toString();
            if (id === data.senderId.toString())
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("incallchatmsg", (create));
            }
        }
        socket.emit("incallchatmsg", (create));
        create.viewedBy.push(new mongoose_1.default.Types.ObjectId(data.senderId));
        yield create.save();
    }
    catch (err) {
        throw err;
    }
});
exports.createMsg = createMsg;
const deleteMsg = (data, socket, io, users, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [group, call] = yield Promise.all([
            group_create_model_1.groupChatModel.findById(data.groupId),
            InCallChat_model_1.callChat.findById(data.msgId),
        ]);
        if (!group) {
            throw new Error("group not found");
        }
        const isMember = group.peoplesId.some((id) => id.toString() === data.senderId.toString());
        const isAdmin = group.admin.some((id) => id.toString() === data.senderId.toString());
        if (!isMember && !isAdmin) {
            throw new Error("you are not a member anymore");
        }
        if (group.callStatus === "free") {
            throw new Error("call is over can't delete this message");
        }
        if (!call) {
            throw new Error("callMsg not found");
        }
        if (call.senderId.toString() !== data.senderId.toString()) {
            throw new Error("don't have access to delete this message");
        }
        call.message = "This Message Was Deleted";
        yield call.save();
        const members = Array.from(new Set([
            ...group.peoplesId.map((p) => p.toString()),
            ...group.admin.map((a) => a.toString())
        ]));
        for (let i = 0; i < members.length; i++) {
            const id = members[i].toString();
            if (id === data.senderId.toString())
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("callMsgDeleted", ({ groupId: data.groupId, msgId: data.msgId, message: call.message }));
            }
        }
        socket.emit("callMsgDeleted", ({ groupId: data.groupId, msgId: data.msgId, message: call.message }));
    }
    catch (err) {
        throw err;
    }
});
exports.deleteMsg = deleteMsg;
const updateMsg = (data, socket, io, users, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [group, msg] = yield Promise.all([
            group_create_model_1.groupChatModel.findById(data.groupId),
            InCallChat_model_1.callChat.findById(data.msgId)
        ]);
        if (!group) {
            throw new Error("group not found");
        }
        //check still  a member or not
        const isMember = group.peoplesId.some((id) => id.toString() === data.senderId.toString());
        const isAdmin = group.admin.some((id) => id.toString() === data.senderId.toString());
        if (!isMember && !isAdmin) {
            throw new Error("you can't send or update Msg because you are no longer member");
        }
        if (group.callStatus === "free") {
            throw new Error("you can't update msg because call is over now");
        }
        if (!msg) {
            throw new Error("msg not found");
        }
        if (msg.senderId.toString() !== data.senderId.toString()) {
            throw new Error("you don't have access to update this Msg");
        }
        msg.message = data.message;
        yield msg.save();
        const members = Array.from(new Set([
            ...group.peoplesId.map(p => p.toString()),
            ...group.admin.map(a => a.toString())
        ]));
        for (let i = 0; i < members.length; i++) {
            const id = members[i].toString();
            if (id === data.senderId.toString())
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("group_call_message_update", (data));
            }
        }
        socket.emit("group_call_message_update", (data));
    }
    catch (err) {
        throw err;
    }
});
exports.updateMsg = updateMsg;
const toggleLike = (data, socket, io, users, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [group, call] = yield Promise.all([
            group_create_model_1.groupChatModel.findById(data.groupId),
            InCallChat_model_1.callChat.findById(data.msgId)
        ]);
        if (!group) {
            throw new Error("group not found");
        }
        if (group.callStatus === "free") {
            throw new Error("call is over you can't react on this any more");
        }
        if (!call) {
            throw new Error("call msg not found");
        }
        const alreadyLike = call.toggleLike.some((id) => id.toString() === data.senderId.toString());
        if (alreadyLike) {
            call.toggleLike = call.toggleLike.filter((id) => id.toString() !== data.senderId.toString());
        }
        else {
            call.toggleLike.push(new mongoose_1.default.Types.ObjectId(data.senderId));
        }
        yield call.save();
        const length = call.toggleLike.length;
        const members = Array.from(new Set([
            ...group.peoplesId.map(p => p.toString()),
            ...group.admin.map(a => a.toString())
        ]));
        const msgCreatorId = call.senderId.toString();
        const populateData = yield call.populate("toggleLike", "name username");
        for (let i = 0; i < members.length; i++) {
            const id = members[i];
            if (id == data.senderId.toString())
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("group_call_toggle_update", ({ groupId: data.groupId, msgId: data.msgId, senderId: data.senderId, msgCreatorId, length, populateData }));
            }
        }
        socket.emit("group_call_toggle_update", ({ groupId: data.groupId, msgId: data.msgId, senderId: data.senderId, msgCreatorId, length, populateData }));
    }
    catch (err) {
        throw err;
    }
});
exports.toggleLike = toggleLike;
const reply = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data.groupId);
        if (!group) {
            throw new Error("group not found");
        }
        if (group.callStatus === "free") {
            throw new Error("cannot reply because call is over");
        }
        const id = new mongoose_1.default.Types.ObjectId(data.parentId.parentId);
        const create = yield InCallChat_model_1.callChat.create({
            callId: data.callId,
            groupId: data.groupId,
            message: data.message,
            senderId: new mongoose_1.default.Types.ObjectId(data.senderId),
            parentReply: [
                {
                    parentId: id,
                    message: data.message,
                    senderId: data.senderId,
                }
            ],
        });
        if (!create) {
            throw new Error("failed to send reply");
        }
        const members = Array.from(new Set([
            ...group.peoplesId.map(p => p.toString()),
            ...group.admin.map(a => a.toString())
        ]));
        for (let i = 0; i < members.length; i++) {
            const id = members[i].toString();
            if (id === data.senderId.toString())
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("group_call_reply", ({ data, create }));
            }
        }
        socket.emit("group_call_reply", ({ data, create }));
    }
    catch (err) {
        throw err;
    }
});
exports.reply = reply;
//here we push it in viewed by when user open group call chat page
const viewed = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data.groupId);
        if (!group) {
            throw new Error("group not found");
        }
        const call = yield InCallChat_model_1.callChat.find({ callId: data.callId });
        for (let i = 0; i < call.length; i++) {
            //here we check first if it is not in viewed by we will push it
            const isInViewed = call[i].viewedBy.some((id) => id.toString() === data.senderId.toString());
            if (!isInViewed) {
                call[i].viewedBy.push(new mongoose_1.default.Types.ObjectId(data.senderId));
                yield call[i].save();
            }
        }
    }
    catch (err) {
        throw err;
    }
});
exports.viewed = viewed;
//here we will give all the views of peoples who sees that message
const getAllViewed = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data.groupId);
        if (!group) {
            throw new Error("group not found");
        }
        const msg = yield InCallChat_model_1.callChat.findById(data.msgId);
        if (!msg) {
            throw new Error("msg not found");
        }
        if (msg.senderId.toString() !== data.senderId.toString()) {
            throw new Error("don't have access to view this");
        }
        yield msg.populate("viewedBy", "name username avatar");
        socket.emit("group_call_msg_viewedBy", (msg));
    }
    catch (err) {
        throw err;
    }
});
exports.getAllViewed = getAllViewed;
const allMessages = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data.groupId);
        if (!group) {
            throw new Error("group not found");
        }
        const allMsg = yield InCallChat_model_1.callChat.find({ callId: data.callId }).sort({ createdAt: 1 });
        socket.emit("groupCall_all_messages", (allMsg));
    }
    catch (err) {
        throw err;
    }
});
exports.allMessages = allMessages;
const reaction = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [group, msg] = yield Promise.all([
            group_create_model_1.groupChatModel.findById(data.groupId),
            InCallChat_model_1.callChat.findById(data.msgId)
        ]);
        if (!group) {
            throw new Error("group not found");
        }
        if (group.callStatus === "free") {
            throw new Error("cannot make reaction because call is over");
        }
        if (!msg) {
            throw new Error("msg not found");
        }
        const checkReaction = msg.reaction.find((id) => id.userId.toString() === data.senderId.toString());
        if (!checkReaction) {
            msg.reaction.push({ userId: new mongoose_1.default.Types.ObjectId(data.senderId), emoji: data.emoji });
        }
        else {
            //first we check is it is the same reaction then we remove it
            if (checkReaction.emoji === data.emoji) {
                msg.reaction = msg.reaction.filter((id) => id._id.toString() !== checkReaction._id.toString());
            }
            else {
                checkReaction.emoji = data.emoji;
            }
        }
        yield msg.save();
        const members = Array.from(new Set([
            ...group.peoplesId.map(p => p.toString()),
            ...group.admin.map(a => a.toString())
        ]));
        for (let i = 0; i < members.length; i++) {
            const id = members[i].toString();
            if (id === data.senderId.toString())
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("groupCallReactionUpdate", (msg));
            }
        }
        socket.emit("groupCallReactionUpdate", (msg));
    }
    catch (err) {
        throw err;
    }
});
exports.reaction = reaction;
