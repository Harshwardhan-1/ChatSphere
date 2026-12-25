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
exports.profileSocket = void 0;
const profile_controller_1 = require("../controllers/profile.controller");
const last_message_controller_1 = require("../controllers/last.message.controller");
const last_message_controller_2 = require("../controllers/last.message.controller");
const profile_controller_2 = require("../controllers/profile.controller");
const profile_controller_3 = require("../controllers/profile.controller");
const chat_controller_1 = require("../controllers/chat.controller");
const notification_controller_1 = require("../controllers/notification.controller");
const profile_controller_4 = require("../controllers/profile.controller");
const profile_controller_5 = require("../controllers/profile.controller");
const profileSocket = (socket, users, io) => {
    try {
        //clear chat
        socket.on("clear_chat", (data) => __awaiter(void 0, void 0, void 0, function* () {
            yield (0, profile_controller_1.clear_chat)({ senderId: data.senderId, receiverId: data.receiverId });
            socket.emit("chat_cleared", ({ senderId: data.senderId, receiverId: data.receiverId }));
            //here update last message
            yield (0, last_message_controller_1.updateLastMessage)({ senderId: data.senderId, receiverId: data.receiverId });
            //getLastMessage
            const allLastMessage = yield (0, last_message_controller_2.get_last_message)({ userId: data.senderId });
            socket.emit("all_last_message", allLastMessage);
        }));
        const timer = (duration, message) => {
            if (duration === "off") {
                return message = "turned off disappearing messages";
            }
            else if (duration === "24hrs") {
                return message = `turned on disappear messages New message will disappear from this chat ${duration}  after they are sent`;
            }
            else {
                return message = `turned on disappear messages New message will disappear from this chat ${duration}  after they are sent`;
            }
        };
        //disappering message
        socket.on("disappear_message", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const disappearMsg = yield (0, profile_controller_2.disappearingMessage)({ senderId: data.senderId, receiverId: data.receiverId, duration: data.duration });
                if (disappearMsg) {
                    let message = "";
                    message = timer(data.duration, message);
                    const savedMessage = yield (0, chat_controller_1.PersonalChat)({ senderId: data.senderId, receiverId: data.receiverId, msg: message, messageType: "system" });
                    if (savedMessage) {
                        const receiverSocketId = users[data.receiverId];
                        if (receiverSocketId) {
                            io.to(receiverSocketId).emit("disappear_message", { senderId: data.senderId, receiverId: data.receiverId, msg: `They ${savedMessage.message}`, messageType: "system", createdAt: savedMessage.createdAt, updatedAt: savedMessage.updatedAt });
                        }
                        socket.emit("disappear_message", { senderId: data.senderId, receiverId: data.receiverId, msg: `You ${savedMessage.message}`, messageType: "system", createdAt: savedMessage.createdAt, updatedAt: savedMessage.updatedAt });
                    }
                }
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("current_disappearing_val", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const duration = yield (0, profile_controller_3.currentDisapperingVal)({ senderId: data.senderId, receiverId: data.receiverId });
                socket.emit("disappearing_val", (duration));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        //notification
        socket.on("prev_mark_notification", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const prev_duration = yield (0, notification_controller_1.prev_mark_notification)({ senderId: data.senderId, receiverId: data.receiverId });
                const isSenderOnline = users[data.senderId];
                if (isSenderOnline) {
                    const duration = prev_duration;
                    socket.emit("already_mark_notification", (duration));
                }
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("change_notification", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, notification_controller_1.changeNotificationSetting)({ senderId: data.senderId, receiverId: data.receiverId, duration: data.duration });
                const duration = data.duration;
                socket.emit("notification_change", (duration));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("all_media", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const allMedia = yield (0, profile_controller_2.media)({ senderId: data.senderId, receiverId: data.receiverId });
                if (allMedia) {
                    socket.emit("found_allMedia", (allMedia));
                }
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("all_docs", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const allDocs = yield (0, profile_controller_2.alldocs)({ senderId: data.senderId, receiverId: data.receiverId });
                socket.emit("get_all_docs", (allDocs));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("get_all_links", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const links = yield (0, profile_controller_2.allLinks)({ senderId: data.senderId, receiverId: data.receiverId });
                const senderId = users[data.senderId];
                if (senderId) {
                    socket.emit("all_links", links);
                }
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("check_favourites", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const favourites = yield (0, profile_controller_1.check_favourites)({ senderId: data.senderId, receiverId: data.receiverId });
                socket.emit("checked_as_favourites", (favourites));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("mark_as_favourites", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, profile_controller_1.mark_as_favourites)({ senderId: data.senderId, receiverId: data.receiverId });
                socket.emit("toggle_favourites", ("Remove From Favourites"));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("unmark_as_favourites", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, profile_controller_4.unmarked_as_favourites)({ senderId: data.senderId, receiverId: data.receiverId });
                socket.emit("toggle_favourites", ("Add To Favourites"));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("get_all_favourites", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const ids = yield (0, profile_controller_5.all_favourites)({ senderId: data.userId });
                socket.emit("all_favourites", ids);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        //pin message
        socket.on("pin_message", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const result = yield (0, profile_controller_1.pin_message)({ _id: data._id, senderId: data.senderId, receiverId: data.receiverId });
                const chatListPayload = {
                    senderId: result.systemMessage.senderId,
                    receiverId: result.systemMessage.receiverId,
                    lastmessage: result.systemMessage.message,
                    messageType: result.systemMessage.messageType,
                    createdAt: result.systemMessage.createdAt,
                    updatedAt: result.systemMessage.updatedAt,
                };
                socket.emit("update_pin_message", result.updateMessage);
                socket.emit("receive_message", result.systemMessage);
                socket.emit("chat_list_update", chatListPayload);
                const receiverSocketId = users[data.receiverId];
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit("update_pin_message", result.updateMessage);
                    io.to(receiverSocketId).emit("receive_message", result.systemMessage);
                    io.to(receiverSocketId).emit("chat_list_update", chatListPayload);
                }
                const message = yield (0, profile_controller_1.allPinnedMessage)({ senderId: data.senderId, receiverId: data.receiverId });
                socket.emit("all_pinned", (message));
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit("all_pinned", (message));
                }
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("unpinned_message", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const savedMessage = yield (0, profile_controller_1.unpinned_message)({ _id: data._id, senderId: data.senderId, receiverId: data.receiverId });
                socket.emit("update_pin_message", (savedMessage));
                //this is for direct update for pin
                const message = yield (0, profile_controller_1.allPinnedMessage)({ senderId: data.senderId, receiverId: data.receiverId });
                socket.emit("all_pinned", (message));
                const receiverSocketId = users[data.receiverId];
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit("update_pin_message", (savedMessage));
                    io.to(receiverSocketId).emit("all_pinned", (message));
                }
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("allPinnedMessage", (data) => __awaiter(void 0, void 0, void 0, function* () {
            const message = yield (0, profile_controller_1.allPinnedMessage)({ senderId: data.senderId, receiverId: data.receiverId });
            socket.emit("all_pinned", (message));
        }));
    }
    catch (err) {
        const error = err instanceof Error ? err.message : "Unknown Error";
        socket.emit("error_msg", error);
    }
};
exports.profileSocket = profileSocket;
