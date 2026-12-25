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
exports.InCallSocket = void 0;
const InCallChat_controller_1 = require("../controllers/InCallChat.controller");
const InCallSocket = (socket, io, users, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        socket.on("create_call_msg", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, InCallChat_controller_1.createMsg)(data, socket, io, users, activeGroupChats);
            }
            catch (err) {
                socket.emit("InCallChatError", err instanceof Error ? err.message : "Unknown Error");
            }
        }));
        socket.on("reply_call_msg", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, InCallChat_controller_1.reply)(data, socket, io, users);
            }
            catch (err) {
                socket.emit("InCallChatError", err instanceof Error ? err.message : "Unknown Error");
            }
        }));
        socket.on("delete_call_msg", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, InCallChat_controller_1.deleteMsg)(data, socket, io, users, activeGroupChats);
            }
            catch (err) {
                socket.emit("InCallChatError", err instanceof Error ? err.message : "Unknown Error");
            }
        }));
        socket.on("update_call_msg", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, InCallChat_controller_1.updateMsg)(data, socket, io, users, activeGroupChats);
            }
            catch (err) {
                socket.emit("InCallChatError", err instanceof Error ? err.message : "Unknown Error");
            }
        }));
        socket.on("toggle_call_like", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, InCallChat_controller_1.toggleLike)(data, socket, io, users, activeGroupChats);
            }
            catch (err) {
                socket.emit("InCallChatError", err instanceof Error ? err.message : "Unknown Error");
            }
        }));
        socket.on("react_call_msg", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, InCallChat_controller_1.reaction)(data, socket, io, users);
            }
            catch (err) {
                socket.emit("InCallChatError", err instanceof Error ? err.message : "Unknown Error");
            }
        }));
        socket.on("viewed_call_msg", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, InCallChat_controller_1.viewed)(data);
            }
            catch (err) {
                socket.emit("InCallChatError", err instanceof Error ? err.message : "Unknown Error");
            }
        }));
        socket.on("get_call_msg_viewedBy", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, InCallChat_controller_1.getAllViewed)(data, socket);
            }
            catch (err) {
                socket.emit("InCallChatError", err instanceof Error ? err.message : "Unknown Error");
            }
        }));
        socket.on("get_all_call_messages", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, InCallChat_controller_1.allMessages)(data, socket);
            }
            catch (err) {
                socket.emit("InCallChatError", err instanceof Error ? err.message : "Unknown Error");
            }
        }));
    }
    catch (err) {
        socket.emit("InCallChatError", err instanceof Error ? err.message : "Unknown Error");
    }
});
exports.InCallSocket = InCallSocket;
