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
exports.groupCallSocket = void 0;
const group_call_controller_1 = require("../controllers/group.call.controller");
const groupCallSocket = (socket, io, users, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    socket.on("create_group_call", (data) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield (0, group_call_controller_1.groupCall)(data, socket, io, users, activeGroupChats);
        }
        catch (err) {
            const error = err instanceof Error ? err.message : "Unknown Error";
            socket.emit("group_call_error", error);
        }
    }));
    socket.on("group_call_rejected_by_user", (data) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield (0, group_call_controller_1.callRejected)(data, socket, io, users);
        }
        catch (err) {
            const error = err instanceof Error ? err.message : "Unknown Error";
            socket.emit("group_call_error", error);
        }
    }));
    socket.on("group_call_accepted", (data) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield (0, group_call_controller_1.callAccepted)(data, socket, io, users);
        }
        catch (err) {
            const error = err instanceof Error ? err.message : "Unknown Error";
            socket.emit("group_call_error", error);
        }
    }));
    socket.on("leave_group_call", (data) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield (0, group_call_controller_1.leaveGroupCall)(data, socket, io, users);
        }
        catch (err) {
            const error = err instanceof Error ? err.message : "Unknown Error";
            socket.emit("group_call_error", error);
        }
    }));
    socket.on("group_call_no_response", (data) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield (0, group_call_controller_1.noResponseOfCall)(data, socket, io, users);
        }
        catch (err) {
            const error = err instanceof Error ? err.message : "Unknown Error";
            socket.emit("group_call_error", error);
        }
    }));
    socket.on("disconnect", () => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const disconnectedUserId = Object.keys(users).find((uid) => users[uid] === socket.id);
            if (disconnectedUserId) {
                yield (0, group_call_controller_1.cleanupUserFromCalls)(disconnectedUserId, io, users);
            }
        }
        catch (err) {
            console.error("group call disconnect cleanup failed:", err);
        }
    }));
});
exports.groupCallSocket = groupCallSocket;
