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
exports.callHandlers = void 0;
const call_controller_1 = require("../controllers/call.controller");
const callHandlers = (socket, io, users, activeCalls) => __awaiter(void 0, void 0, void 0, function* () {
    let myCallUserId = null;
    const safe = (fn) => (data) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield fn(data);
        }
        catch (err) {
            const error = err instanceof Error ? err.message : "Unknown Error";
            socket.emit("call_error", (error));
        }
    });
    socket.on("call_user", safe((data) => __awaiter(void 0, void 0, void 0, function* () {
        myCallUserId = data.senderId;
        yield (0, call_controller_1.callingUser)(data, socket, io, users, activeCalls);
    })));
    socket.on("call_accepted", safe((data) => __awaiter(void 0, void 0, void 0, function* () {
        myCallUserId = data.receiverId;
        yield (0, call_controller_1.accepteCall)(data, socket, io, users, activeCalls);
    })));
    socket.on("call_rejected", safe((data) => __awaiter(void 0, void 0, void 0, function* () {
        yield (0, call_controller_1.rejectCall)(data, socket, io, users, activeCalls);
    })));
    socket.on("end_call", safe((data) => __awaiter(void 0, void 0, void 0, function* () {
        yield (0, call_controller_1.endCall)(data, socket, io, users, activeCalls);
    })));
    socket.on("ice_candidate", safe((data) => __awaiter(void 0, void 0, void 0, function* () {
        yield (0, call_controller_1.Icecandidate)(data, socket, io, users);
    })));
    socket.on("call_cam_state", safe((data) => __awaiter(void 0, void 0, void 0, function* () {
        (0, call_controller_1.camState)(data, socket, io, users, activeCalls);
    })));
    socket.on("disconnect", safe(() => __awaiter(void 0, void 0, void 0, function* () {
        var _a;
        const uid = (_a = Object.keys(users).find((k) => users[k] === socket.id)) !== null && _a !== void 0 ? _a : myCallUserId;
        if (!uid)
            return;
        const call = activeCalls[uid];
        if (!call)
            return;
        yield (0, call_controller_1.endCall)({ senderId: uid, receiverId: call.with }, socket, io, users, activeCalls);
    })));
});
exports.callHandlers = callHandlers;
