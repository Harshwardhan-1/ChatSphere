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
exports.registerPollSocketHandlers = void 0;
const poll_controller_1 = require("../controllers/poll.controller");
const registerPollSocketHandlers = (socket, io, users, activeGroupChats) => {
    socket.on("create_poll", (data) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield (0, poll_controller_1.addPoll)(data, socket, io, users, activeGroupChats);
        }
        catch (err) {
            socket.emit("poll_error", { message: err.message || "error in creating poll" });
        }
    }));
    socket.on("toggle_poll_vote", (data) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield (0, poll_controller_1.toggleLike)(data, socket, io, users, activeGroupChats);
        }
        catch (err) {
            socket.emit("poll_error", { message: err.message || "" });
        }
    }));
    socket.on("toggle_poll_vote_multiple", (data) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield (0, poll_controller_1.toggleLikeMultiple)(data, socket, io, users, activeGroupChats);
        }
        catch (err) {
            socket.emit("poll_error", { message: err.message || "" });
        }
    }));
    socket.on("update_poll_title", (data) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield (0, poll_controller_1.updateTitleName)(data, socket, io, users, activeGroupChats);
        }
        catch (err) {
            socket.emit("poll_error", { message: err.message || "title not updated" });
        }
    }));
    socket.on("view_poll_votes", (data) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield (0, poll_controller_1.viewVotes)(data, socket);
        }
        catch (err) {
            socket.emit("poll_error", { message: err.message || "error in laoding votes" });
        }
    }));
    socket.on("get_poll_details", (data) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield (0, poll_controller_1.getPollDetails)(data, socket);
        }
        catch (err) {
            socket.emit("poll_error", { message: err.message || "poll data not found" });
        }
    }));
};
exports.registerPollSocketHandlers = registerPollSocketHandlers;
