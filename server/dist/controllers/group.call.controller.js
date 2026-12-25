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
exports.cleanupUserFromCalls = exports.noResponseOfCall = exports.leaveGroupCall = exports.callAccepted = exports.callRejected = exports.groupCall = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const group_lastMessage_controller_1 = require("./group.lastMessage.controller");
const group_message_model_1 = require("../models/group.message.model");
const group_create_model_1 = require("../models/group.create.model");
const group_message_controller_1 = require("./group.message.controller");
const liveKitToken_1 = require("../utils/liveKitToken");
const emitGroupCallStatus = (group, io, users, callStatus, activeCallMsgId) => {
    const memberIds = Array.from(new Set([
        ...(group.peoplesId || []).map((p) => p.toString()),
        ...(group.admin || []).map((a) => a.toString()),
    ]));
    for (const id of memberIds) {
        const sid = users[id];
        if (sid) {
            io.to(sid).emit("group_call_status_changed", {
                groupId: group._id.toString(),
                callStatus,
                activeCallMsgId,
            });
        }
    }
};
const isUserEngagedElsewhere = (userId, excludeGroupId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const busyGroups = yield group_create_model_1.groupChatModel.find({
        $or: [{ peoplesId: userId }, { admin: userId }],
        callStatus: "busy",
        _id: { $ne: excludeGroupId },
    });
    for (const grp of busyGroups) {
        const latestCallMsg = yield group_message_model_1.groupMessage
            .findOne({ groupId: grp._id.toString(), messageType: "call" })
            .sort({ createdAt: -1 });
        if (!latestCallMsg)
            continue;
        const isOngoingHere = ((_a = latestCallMsg.callStatus) !== null && _a !== void 0 ? _a : []).some((entry) => entry.userId.toString() === userId.toString() && entry.status === "ongoing");
        if (isOngoingHere)
            return true;
    }
    return false;
});
const groupCall = (data, socket, io, users, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const g = yield group_create_model_1.groupChatModel.findById(data.groupId);
        if (!g) {
            throw new Error("group not exist");
        }
        if (g.onlyAdminSendMessage) {
            const isAdmin = g.admin.some((id) => id.toString() === data.senderId.toString());
            if (!isAdmin) {
                throw new Error("you can't make video call because admin has closed that option");
            }
        }
        const isMember = g.peoplesId.some((id) => id.toString() === data.senderId.toString());
        const isAdmin = g.admin.some((id) => id.toString() === data.senderId.toString());
        if (!isMember && !isAdmin) {
            throw new Error(`you can't make ${data.messageType} because you are no longer member`);
        }
        if (g.callStatus === "busy") {
            throw new Error("already call is going wait for some time");
        }
        const id = Math.floor(Math.random() * 10).toString();
        const create = yield group_message_model_1.groupMessage.create({
            groupId: data.groupId,
            callId: id,
            senderId: data.senderId,
            message: `${data.messageType}`,
            messageType: "call",
        });
        if (!create) {
            throw new Error("failed to create Msg");
        }
        create.isSend = true;
        const senderObjId = new mongoose_1.default.Types.ObjectId(data.senderId);
        create.seenBy.push(senderObjId);
        create.deliveredTo.push(senderObjId);
        create.callStatus.push({ userId: senderObjId, status: "ongoing" });
        yield create.save();
        g.callStatus = "busy";
        yield g.save();
        yield (0, group_lastMessage_controller_1.storeGroupLastMessage)({
            groupId: data.groupId,
            senderId: data.senderId,
            msgId: create._id.toString(),
            message: create.message,
            messageType: create.messageType,
            orignalname: create === null || create === void 0 ? void 0 : create.orignalname,
            filename: create === null || create === void 0 ? void 0 : create.filename,
            mimetype: create === null || create === void 0 ? void 0 : create.mimetype,
        }, g);
        yield (0, group_message_controller_1.emitMessageInGroup)({ _id: data.groupId, senderId: data.senderId }, create, users, activeGroupChats, socket, io);
        emitGroupCallStatus(g, io, users, "busy", create._id.toString());
        for (let i = 0; i < data.receiverId.length; i++) {
            const rid = data.receiverId[i].toString();
            if (rid === data.senderId.toString())
                continue;
            const receiverSocketId = users[rid];
            const isEngaged = yield isUserEngagedElsewhere(rid, data.groupId);
            if (receiverSocketId && !isEngaged) {
                create.callStatus.push({ userId: new mongoose_1.default.Types.ObjectId(rid), status: "ongoing" });
                io.to(receiverSocketId).emit("user_available_for_call", ({
                    groupId: data.groupId,
                    groupName: g.groupName,
                    groupImage: g.groupImage,
                    senderId: data.senderId,
                    receiverId: rid,
                    msgId: create._id.toString(),
                    messageType: data.messageType,
                }));
            }
        }
        yield create.save();
        const LiveKitData = yield (0, liveKitToken_1.createLiveKitToken)(data.senderId, data.groupId);
        socket.emit("user_accepted_group_call", ({
            groupId: data.groupId,
            groupName: g.groupName,
            groupImage: g.groupImage,
            senderId: data.senderId,
            LiveKitData,
            msgId: create._id.toString(),
            messageType: data.messageType,
        }));
    }
    catch (err) {
        throw err;
    }
});
exports.groupCall = groupCall;
const callRejected = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [group, msg] = yield Promise.all([
            group_create_model_1.groupChatModel.findById(data.groupId),
            group_message_model_1.groupMessage.findById(data.msgId)
        ]);
        if (!group) {
            throw new Error("group not found");
        }
        if (!msg) {
            throw new Error("message not found");
        }
        msg.callStatus = msg.callStatus.filter((id) => id.userId.toString() !== data.receiverId.toString());
        if (msg.callStatus.length === 0) {
            group.callStatus = "free";
            emitGroupCallStatus(group, io, users, "free", null);
        }
        yield group.save();
        yield msg.save();
        const senderSocketId = users[data.senderId];
        if (senderSocketId) {
            io.to(senderSocketId).emit("group_call_rejected", (data));
        }
        socket.emit("group_call_rejected", (data));
    }
    catch (err) {
        throw err;
    }
});
exports.callRejected = callRejected;
const callAccepted = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data.groupId);
        if (!group) {
            throw new Error("group not found");
        }
        const memberIds = Array.from(new Set([
            ...group.peoplesId.map((p) => p.toString()),
            ...group.admin.map((a) => a.toString()),
        ]));
        const msg = yield group_message_model_1.groupMessage.findById(data.msgId);
        if (!msg) {
            throw new Error("call message not found");
        }
        const userId = data.senderId.toString();
        if (!msg.seenBy.some((id) => id.toString() === userId)) {
            msg.seenBy.push(new mongoose_1.default.Types.ObjectId(data.senderId));
        }
        if (!msg.deliveredTo.some((id) => id.toString() === userId)) {
            msg.deliveredTo.push(new mongoose_1.default.Types.ObjectId(data.senderId));
        }
        if (!((_a = msg.callStatus) !== null && _a !== void 0 ? _a : []).some((entry) => entry.userId.toString() === userId)) {
            msg.callStatus.push({ userId: new mongoose_1.default.Types.ObjectId(data.senderId), status: "ongoing" });
        }
        yield msg.save();
        for (const id of memberIds) {
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                const liveKitData = yield (0, liveKitToken_1.createLiveKitToken)(id, data.groupId);
                io.to(receiverSocketId).emit("new_member_added_in_groupCall", ({
                    groupId: data.groupId,
                    groupName: group.groupName,
                    groupImage: group.groupImage,
                    userId: id,
                    newMemberId: data.senderId,
                    liveKitData,
                    msgId: data.msgId,
                    messageType: data.messageType,
                }));
            }
        }
    }
    catch (err) {
        throw err;
    }
});
exports.callAccepted = callAccepted;
const leaveGroupCall = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [group, msg] = yield Promise.all([
            group_create_model_1.groupChatModel.findById(data.groupId),
            group_message_model_1.groupMessage.findById(data.msgId)
        ]);
        if (!group) {
            throw new Error("group not found");
        }
        if (!msg) {
            throw new Error("message not exist");
        }
        msg.callStatus = msg.callStatus.filter((id) => id.userId.toString() !== data.senderId.toString());
        if (msg.callStatus.length === 0) {
            group.callStatus = "free";
            emitGroupCallStatus(group, io, users, "free", null);
        }
        yield group.save();
        yield msg.save();
        const memberIds = Array.from(new Set([
            ...group.peoplesId.map((p) => p.toString()),
            ...group.admin.map((a) => a.toString()),
        ]));
        for (const id of memberIds) {
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                const liveKitData = yield (0, liveKitToken_1.createLiveKitToken)(id, data.groupId);
                io.to(receiverSocketId).emit("member_left_from_group_call", ({
                    groupId: data.groupId,
                    userId: id,
                    leftMemberId: data.senderId,
                    liveKitData,
                    msgId: data.msgId,
                    messageType: msg.message,
                    remainingCount: msg.callStatus.length,
                }));
            }
        }
    }
    catch (err) {
        throw err;
    }
});
exports.leaveGroupCall = leaveGroupCall;
const noResponseOfCall = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [group, msg] = yield Promise.all([
            group_create_model_1.groupChatModel.findById(data.groupId),
            group_message_model_1.groupMessage.findById(data.msgId)
        ]);
        if (!group) {
            throw new Error("group not found");
        }
        if (!msg) {
            throw new Error("msg not found");
        }
        msg.callStatus = msg.callStatus.filter((id) => id.userId.toString() !== data.senderId.toString());
        if (msg.callStatus.length === 0) {
            group.callStatus = "free";
            emitGroupCallStatus(group, io, users, "free", null);
        }
        yield msg.save();
        yield group.save();
        const receiverSocketId = users[msg.senderId];
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("no_response_of_call", ({ groupId: data.groupId, senderId: data.senderId, callSendId: msg.senderId }));
        }
    }
    catch (err) {
        throw err;
    }
});
exports.noResponseOfCall = noResponseOfCall;
const cleanupUserFromCalls = (userId, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const stuckMsgs = yield group_message_model_1.groupMessage.find({
            messageType: "call",
            callStatus: { $elemMatch: { userId: new mongoose_1.default.Types.ObjectId(userId), status: "ongoing" } },
        });
        for (const msg of stuckMsgs) {
            msg.callStatus = ((_a = msg.callStatus) !== null && _a !== void 0 ? _a : []).filter((entry) => entry.userId.toString() !== userId.toString());
            const group = yield group_create_model_1.groupChatModel.findById(msg.groupId);
            if (!group) {
                yield msg.save();
                continue;
            }
            if (msg.callStatus.length === 0) {
                group.callStatus = "free";
                emitGroupCallStatus(group, io, users, "free", null);
            }
            yield group.save();
            yield msg.save();
            const notifyIds = Array.from(new Set([
                ...group.peoplesId.map((p) => p.toString()),
                ...group.admin.map((a) => a.toString()),
            ]));
            for (const id of notifyIds) {
                const receiverSocketId = users[id];
                if (receiverSocketId) {
                    const liveKitData = yield (0, liveKitToken_1.createLiveKitToken)(id, group._id.toString());
                    io.to(receiverSocketId).emit("member_left_from_group_call", {
                        groupId: group._id.toString(),
                        userId: id,
                        leftMemberId: userId,
                        liveKitData,
                        msgId: msg._id.toString(),
                        messageType: msg.message,
                        remainingCount: msg.callStatus.length,
                    });
                }
            }
        }
    }
    catch (err) {
        console.error("cleanupUserFromCalls failed:", err);
    }
});
exports.cleanupUserFromCalls = cleanupUserFromCalls;
