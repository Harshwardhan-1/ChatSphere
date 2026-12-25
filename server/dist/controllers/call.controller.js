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
exports.camState = exports.endCall = exports.Icecandidate = exports.rejectCall = exports.accepteCall = exports.callingUser = void 0;
const last_message_controller_1 = require("./last.message.controller");
const chat_controller_1 = require("./chat.controller");
const logCall = (ids, text, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const receiverSocket = users[ids.receiverId];
        const lastMessage = yield (0, last_message_controller_1.store_last_message)({ senderId: ids.senderId, receiverId: ids.receiverId, msg: `${text}`, messageType: "call" });
        if (receiverSocket) {
            io.to(receiverSocket).emit("chat_list_update", lastMessage);
        }
        socket.emit("chat_list_update", (lastMessage));
        const personalMsgStoreData = {
            senderId: ids.senderId,
            receiverId: ids.receiverId,
            msg: `${text}`,
            messageType: "call",
            filename: "",
            orignalname: "",
            sizeInKb: 0,
            sizeInMb: 0,
        };
        const msg = yield (0, chat_controller_1.PersonalChat)(personalMsgStoreData);
        if (receiverSocket) {
            io.to(receiverSocket).emit("receive_message", (msg));
        }
        socket.emit("receive_message", (msg));
    }
    catch (logErr) {
        console.error("call log save failed:", logErr);
    }
});
const callText = (callType) => callType === "video" ? " 📹 Video call" : "📞 Voice call";
const missedCallText = (callType) => callType === "video" ? "📹 Missed video call" : "📞 Missed voice call";
const callingUser = (data, socket, io, users, activeCalls) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (data.senderId === data.receiverId) {
            socket.emit("call_failed", ("you cannot call yourself"));
            return;
        }
        const receiverSocketId = data.receiverId;
        const isUserOnline = users[receiverSocketId];
        if (!isUserOnline) {
            socket.emit("call_failed", ("user is offline"));
            yield logCall(data, missedCallText(data.callType), socket, io, users);
            return;
        }
        const isReceiverOnAnotherCall = activeCalls[receiverSocketId];
        if (isReceiverOnAnotherCall) {
            socket.emit("call_failed", ("user is busy on another call"));
            yield logCall(data, missedCallText(data.callType), socket, io, users);
            return;
        }
        const isSenderOnAnotherCall = activeCalls[data.senderId];
        if (isSenderOnAnotherCall) {
            socket.emit("call_failed", ("you are already on another call"));
            return;
        }
        activeCalls[data.senderId] = { with: data.receiverId, status: "ringing" };
        activeCalls[data.receiverId] = { with: data.senderId, status: "ringing" };
        io.to(isUserOnline).emit("incoming_call", ({ senderId: data.senderId, receiverId: data.receiverId, offer: data.offer, callType: data.callType }));
        // call ka log (chat me "Voice call / Video call" message). DB fail ho toh bhi call chalti rahe
        yield logCall(data, callText(data.callType), socket, io, users);
    }
    catch (err) {
        throw err;
    }
});
exports.callingUser = callingUser;
const accepteCall = (data, socket, io, users, activeCalls) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const callerCall = activeCalls[data.senderId];
        const calleeCall = activeCalls[data.receiverId];
        if (!callerCall || !calleeCall) {
            socket.emit("call_failed", ("call no longer exist"));
            return;
        }
        callerCall.status = "ongoing";
        calleeCall.status = "ongoing";
        const senderAvailable = users[data.senderId];
        if (senderAvailable) {
            io.to(senderAvailable).emit("call_accepted_by_user", ({ senderId: data.senderId, receiverId: data.receiverId, answer: data.answer }));
        }
    }
    catch (err) {
        throw err;
    }
});
exports.accepteCall = accepteCall;
const rejectCall = (data, socket, io, users, activeCalls) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        delete activeCalls[data.receiverId];
        delete activeCalls[data.senderId];
        const senderId = users[data.senderId];
        if (senderId) {
            io.to(senderId).emit("call_rejected_by_receiver", ({ senderId: data.senderId, receiverId: data.receiverId }));
        }
    }
    catch (err) {
        throw err;
    }
});
exports.rejectCall = rejectCall;
const Icecandidate = (data, socket, io, users) => {
    try {
        const receiverSocketId = users[data.receiverId];
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("ice_candidate_received", ({ senderId: data.senderId, receiverId: data.receiverId, candidate: data.candidate }));
        }
    }
    catch (err) {
        throw err;
    }
};
exports.Icecandidate = Icecandidate;
const endCall = (data, socket, io, users, activeCalls) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const receiverSocketId = users[data.receiverId];
        const senderSocketId = users[data.senderId];
        // sach me ek hi call ke do log hain?
        const paired = ((_a = activeCalls[data.senderId]) === null || _a === void 0 ? void 0 : _a.with) === data.receiverId &&
            ((_b = activeCalls[data.receiverId]) === null || _b === void 0 ? void 0 : _b.with) === data.senderId;
        if (!paired) {
            // failed / purani call (jaise user offline ya busy tha):
            // sirf maangne wale ka screen reset karo, samne wale ki chalti call ko mat chhedo
            if (senderSocketId) {
                io.to(senderSocketId).emit("call_ended", ({ senderId: data.senderId, receiverId: data.receiverId }));
            }
            return;
        }
        delete activeCalls[data.senderId];
        delete activeCalls[data.receiverId];
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("call_ended", ({ senderId: data.senderId, receiverId: data.receiverId }));
        }
        if (senderSocketId) {
            io.to(senderSocketId).emit("call_ended", ({ senderId: data.senderId, receiverId: data.receiverId }));
        }
    }
    catch (err) {
        throw err;
    }
});
exports.endCall = endCall;
const camState = (data, socket, io, users, activeCalls) => {
    var _a;
    try {
        if (((_a = activeCalls[data.senderId]) === null || _a === void 0 ? void 0 : _a.with) !== data.receiverId)
            return;
        const receiverSocketId = users[data.receiverId];
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("call_cam_state_received", ({ senderId: data.senderId, receiverId: data.receiverId, camOff: !!data.camOff }));
        }
    }
    catch (err) {
        throw err;
    }
};
exports.camState = camState;
