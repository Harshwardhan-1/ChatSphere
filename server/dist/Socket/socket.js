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
exports.userChat = exports.users = exports.io = void 0;
const socket_io_1 = require("socket.io");
const chat_controller_1 = require("../controllers/chat.controller");
const chat_controller_2 = require("../controllers/chat.controller");
const user_lastpresence_model_1 = require("../models/user.lastpresence.model");
const chat_controller_3 = require("../controllers/chat.controller");
const chat_controller_4 = require("../controllers/chat.controller");
const last_message_controller_1 = require("../controllers/last.message.controller");
const last_message_controller_2 = require("../controllers/last.message.controller");
const chat_controller_5 = require("../controllers/chat.controller");
const profile_socket_1 = require("./profile.socket");
const emoji_socket_1 = require("./emoji.socket");
const profile_controller_1 = require("../controllers/profile.controller");
const stories_socket_1 = require("./stories.socket");
const group_message_socket_1 = require("./group.message.socket");
const chat_controller_6 = require("../controllers/chat.controller");
const poll_socket_1 = require("./poll.socket");
const call_socket_1 = require("./call.socket");
const channels_socket_1 = require("./channels.socket");
const community_socket_1 = require("./community.socket");
const group_call_socket_1 = require("./group.call.socket");
const InCallChat_socket_1 = require("./InCallChat.socket");
const docs_socket_1 = require("./docs.socket");
const docs_message_socket_1 = require("./docs.message.socket");
const prompts_socket_1 = require("./prompts.socket");
const profile_controller_2 = require("../controllers/profile.controller");
const profile_controller_3 = require("../controllers/profile.controller");
exports.users = {};
const userChat = (server, FRONTEND_URL) => {
    try {
        exports.io = new socket_io_1.Server(server, {
            cors: {
                origin: FRONTEND_URL,
                methods: ["POST", "GET", "DELETE", "PUT"],
                credentials: true,
            }
        });
        let activeChats = {};
        let activeGroupChats = {};
        const activeChannels = {};
        let activeDocs = {};
        //community record
        //community record,senderId
        let communityRecord = {};
        //end of community record
        //we will initialize it when we place call because if someone else place the call to
        //same person we will emit sound like on another call busy
        let activeCalls = {};
        exports.io.on('connection', (socket) => {
            console.log("connected:", socket.id);
            socket.on("join", (userId) => {
                exports.users[userId] = socket.id;
                exports.io.emit("trigger_status", { userId, status: "online" });
                console.log("joined", userId);
            });
            (0, profile_socket_1.profileSocket)(socket, exports.users, exports.io);
            (0, emoji_socket_1.emojiOnMessages)(socket, exports.users, exports.io);
            (0, stories_socket_1.stories)(socket, exports.users, exports.io);
            (0, group_message_socket_1.groupChat)(socket, exports.users, exports.io, activeChats, activeGroupChats);
            (0, poll_socket_1.registerPollSocketHandlers)(socket, exports.io, exports.users, activeGroupChats);
            (0, call_socket_1.callHandlers)(socket, exports.io, exports.users, activeCalls);
            (0, channels_socket_1.channelsSocket)(socket, exports.io, exports.users, activeChats, activeChannels);
            (0, community_socket_1.communitySocket)(socket, exports.io, communityRecord, exports.users);
            (0, group_call_socket_1.groupCallSocket)(socket, exports.io, exports.users, activeGroupChats);
            (0, InCallChat_socket_1.InCallSocket)(socket, exports.io, exports.users, activeGroupChats);
            (0, docs_socket_1.docsSocket)(socket, exports.io, exports.users, activeChats, activeDocs);
            (0, docs_message_socket_1.docsMessageSocket)(socket, exports.io, exports.users, activeDocs);
            (0, prompts_socket_1.promptSocket)(socket, exports.io, exports.users);
            socket.on("active_user", (data) => {
                activeChats[data.senderId] = data.receiverId;
            });
            socket.on("active_group_user", (data) => {
                activeGroupChats[data.senderId] = data.groupId;
            });
            socket.on("not_active_user", (data) => {
                delete activeChats[data.senderId];
            });
            socket.on("not_activeGroupChatUser", (data) => {
                delete activeGroupChats[data.senderId];
            });
            socket.on("active_channel_user", (data) => {
                activeChannels[data.senderId] = data.channelId;
            });
            socket.on("not_active_channel_user", (data) => {
                delete activeChannels[data.senderId];
            });
            socket.on("send_message", (data) => __awaiter(void 0, void 0, void 0, function* () {
                try {
                    const savedMessage = yield (0, chat_controller_1.PersonalChat)(data);
                    const update_last_message = yield (0, last_message_controller_2.store_last_message)({ senderId: data.senderId, receiverId: data.receiverId, msg: data.msg, messageType: data.messageType, originalname: savedMessage === null || savedMessage === void 0 ? void 0 : savedMessage.originalname });
                    const receiverSocketId = exports.users[data.receiverId];
                    const isSelfChat = data.senderId === data.receiverId;
                    const buildChatListPayload = (status) => {
                        if (!update_last_message)
                            return null;
                        return Object.assign(Object.assign(Object.assign({}, update_last_message.toObject()), { senderId: data.senderId, receiverId: data.receiverId }), status);
                    };
                    if (isSelfChat) {
                        socket.emit("receive_message", savedMessage);
                        const markSeen = yield (0, chat_controller_4.markIsSeen)({ _id: savedMessage._id, senderId: savedMessage.senderId, receiverId: savedMessage.receiverId });
                        socket.emit("real_time_isSeen", { messageId: markSeen === null || markSeen === void 0 ? void 0 : markSeen._id, senderId: markSeen === null || markSeen === void 0 ? void 0 : markSeen.senderId, receiverId: markSeen === null || markSeen === void 0 ? void 0 : markSeen.receiverId, isSeen: markSeen === null || markSeen === void 0 ? void 0 : markSeen.isSeen });
                        const selfPayload = buildChatListPayload({ IsSend: true, isDelivered: true, isSeen: true });
                        if (selfPayload) {
                            socket.emit("chat_list_update", selfPayload);
                        }
                        return;
                    }
                    if (receiverSocketId) {
                        exports.io.to(receiverSocketId).emit("receive_message", savedMessage);
                        let status = { IsSend: true, isDelivered: true, isSeen: false };
                        if (activeChats[data.receiverId] === data.senderId) {
                            socket.emit("receive_message", savedMessage);
                            const markSeen = yield (0, chat_controller_4.markIsSeen)({ _id: savedMessage._id, senderId: savedMessage.senderId, receiverId: savedMessage.receiverId });
                            socket.emit("real_time_isSeen", { messageId: markSeen === null || markSeen === void 0 ? void 0 : markSeen._id, senderId: markSeen === null || markSeen === void 0 ? void 0 : markSeen.senderId, receiverId: markSeen === null || markSeen === void 0 ? void 0 : markSeen.receiverId, isSeen: markSeen === null || markSeen === void 0 ? void 0 : markSeen.isSeen });
                            status = { IsSend: true, isDelivered: true, isSeen: true };
                        }
                        else {
                            socket.emit("receive_message", savedMessage);
                            const msgDeliveredTick = yield (0, chat_controller_1.isDelivered)({ _id: savedMessage._id, senderId: savedMessage.senderId, receiverId: savedMessage.receiverId });
                            socket.emit("isDelivered", { messageId: msgDeliveredTick._id, senderId: msgDeliveredTick.senderId, receiverId: msgDeliveredTick.receiverId, isDelivered: msgDeliveredTick.isDelivered });
                            // to increase unseen count number
                            exports.io.to(receiverSocketId).emit("increase_unseen_count", { senderId: data.senderId });
                        }
                        //chat list update
                        const payload = buildChatListPayload(status);
                        if (payload) {
                            exports.io.to(receiverSocketId).emit("chat_list_update", payload);
                            socket.emit("chat_list_update", payload);
                        }
                        //chat list update end
                    }
                    else {
                        // receiver offline: sirf single tick (sent), delivered nahi
                        socket.emit("receive_message", savedMessage);
                        const assignIsSend = yield (0, chat_controller_1.isSend)({ _id: savedMessage._id, senderId: savedMessage.senderId, receiverId: savedMessage.receiverId });
                        socket.emit("isSend", { messageId: assignIsSend._id, senderId: assignIsSend.senderId, receiverId: assignIsSend.receiverId, isSend: assignIsSend.IsSend });
                        const offlinePayload = buildChatListPayload({ IsSend: true, isDelivered: false, isSeen: false });
                        if (offlinePayload) {
                            socket.emit("chat_list_update", offlinePayload);
                        }
                    }
                    yield (0, chat_controller_6.emitPendingCountToUser)(data.receiverId, exports.io, exports.users);
                }
                catch (err) {
                    const error = err instanceof Error ? err.message : "Unknown Error";
                    socket.emit("error_msg", error);
                }
            }));
            //in data it contains userId
            socket.on("user_online", (data) => __awaiter(void 0, void 0, void 0, function* () {
                try {
                    const messages = yield (0, chat_controller_4.user_online)({ userId: data.userId });
                    const grouped = {};
                    for (const message of messages) {
                        //make a box of it if it not exists
                        if (!grouped[message.senderId]) {
                            grouped[message.senderId] = [];
                        }
                        grouped[message.senderId].push(message._id.toString());
                    }
                    for (const senderId in grouped) {
                        const senderSocketId = exports.users[senderId];
                        if (senderSocketId) {
                            //all message of particular user will be send to it
                            exports.io.to(senderSocketId).emit("isDelivered_mark", { messageIds: grouped[senderId], isDeliverd: true });
                            // chat list ke ticks bhi delivered ho jaye
                            exports.io.to(senderSocketId).emit("chat_list_delivered", { senderId, receiverId: data.userId });
                        }
                    }
                }
                catch (err) {
                    const error = err instanceof Error ? err.message : "Unknown Error";
                    socket.emit("error_msg", error);
                }
            }));
            socket.on("user_open_chat", (data) => __awaiter(void 0, void 0, void 0, function* () {
                try {
                    const message = yield (0, chat_controller_4.user_open_chat)({ senderId: data.senderId, receiverId: data.receiverId });
                    const receiverSocketId = exports.users[data.receiverId];
                    if (receiverSocketId) {
                        exports.io.to(receiverSocketId).emit("isSeenStatus", { messageId: message, isSeen: true });
                        // chat list ke ticks blue ho jaye (message data.receiverId ne bheje the, data.senderId ne dekh liye)
                        exports.io.to(receiverSocketId).emit("chat_list_seen", { senderId: data.receiverId, receiverId: data.senderId });
                    }
                    const senderSocketId = exports.users[data.senderId];
                    if (senderSocketId) {
                        socket.emit("unseen_count_zero", { senderId: data.receiverId, count: 0 });
                    }
                }
                catch (err) {
                    socket.emit("error_message", { message: "Something went wrong", });
                }
            }));
            socket.on("check_status", (receiverId) => {
                if (exports.users[receiverId]) {
                    socket.emit("trigger_status", { userId: receiverId, status: "online" });
                }
                else {
                    socket.emit("trigger_status", { userId: receiverId, status: "offline" });
                }
            });
            //we receive receiver id here
            socket.on('user_last_visit', (userId) => __awaiter(void 0, void 0, void 0, function* () {
                const lastvisit = yield user_lastpresence_model_1.userlastpresence.findOne({ userId });
                if (lastvisit) {
                    socket.emit("user_presence", { userId: lastvisit.userId, updatedAt: lastvisit.date });
                }
            }));
            //operations
            //delete for everyone logic
            socket.on("delete_from_everyone", (data) => __awaiter(void 0, void 0, void 0, function* () {
                try {
                    yield (0, chat_controller_3.delete_from_everyone)(data._id);
                    const updateChatList = yield (0, last_message_controller_1.update_chat_list)({ senderId: data.senderId, receiverId: data.receiverId });
                    const receiverSocketId = exports.users[data.receiverId];
                    const isSelfChat = data.senderId === data.receiverId;
                    // self chat me dobara emit nahi karna
                    if (receiverSocketId && !isSelfChat) {
                        exports.io.to(receiverSocketId).emit("deleted_everyone", { messageId: data._id, senderId: data.senderId, receiverId: data.receiverId });
                        if (updateChatList) {
                            exports.io.to(receiverSocketId).emit("chat_list_update", updateChatList);
                        }
                    }
                    socket.emit("deleted_everyone", { messageId: data._id, senderId: data.senderId, receiverId: data.receiverId });
                    if (updateChatList) {
                        socket.emit("chat_list_update", updateChatList);
                    }
                    //pin part
                    const message = yield (0, profile_controller_1.allPinnedMessage)({ senderId: data.senderId, receiverId: data.receiverId });
                    socket.emit("all_pinned", (message));
                    if (receiverSocketId && !isSelfChat) {
                        exports.io.to(receiverSocketId).emit("all_pinned", (message));
                    }
                }
                catch (err) {
                    console.log(err);
                    socket.emit("error_msg", err);
                }
            }));
            //update/edit
            socket.on("edit_message", (data) => __awaiter(void 0, void 0, void 0, function* () {
                try {
                    const editData = yield (0, chat_controller_3.edit)({ _id: data._id, msg: data.msg });
                    const edittedData = yield (0, last_message_controller_1.update_chat_list_edit)({ _id: data._id, senderId: data.senderId, receiverId: data.receiverId, msg: data.msg });
                    const receiverSocketId = exports.users[data.receiverId];
                    const isSelfChat = data.senderId === data.receiverId;
                    if (receiverSocketId && !isSelfChat) {
                        exports.io.to(receiverSocketId).emit("message_edited", { messageId: data._id, senderId: data.senderId, receiverId: data.receiverId, msg: editData.message, isEdited: editData.isEdited });
                        if (edittedData) {
                            exports.io.to(receiverSocketId).emit("chat_list_update", edittedData);
                        }
                    }
                    socket.emit("message_edited", { messageId: data._id, senderId: data.senderId, receiverId: data.receiverId, msg: editData.message, isEdited: editData.isEdited });
                    if (edittedData) {
                        socket.emit("chat_list_update", edittedData);
                    }
                }
                catch (err) {
                    socket.emit("error_msg", { msg: "fail it edit message" });
                }
            }));
            //delete for me
            socket.on("delete_from_me", (data) => __awaiter(void 0, void 0, void 0, function* () {
                try {
                    yield (0, chat_controller_3.delete_from_me)({ _id: data._id, senderId: data.senderId, receiverId: data.receiverId });
                    // same socket pe do baar emit hota tha, ab sirf ek baar
                    socket.emit('delete', { messageId: data._id, senderId: data.senderId, receiverId: data.receiverId });
                }
                catch (err) {
                    socket.emit("error_msg", { msg: "error in deleting message" });
                }
            }));
            //operations end
            //last_message_start
            socket.on("last_message", (data) => __awaiter(void 0, void 0, void 0, function* () {
                try {
                    const allLastMessage = yield (0, last_message_controller_1.get_last_message)({ userId: data.userId });
                    socket.emit("all_last_message", allLastMessage);
                }
                catch (err) {
                    const error = err instanceof Error ? err.message : "Unknown Error";
                    socket.emit("error_msg", error);
                }
            }));
            //last_message_end
            socket.on("unseen_message", (data) => __awaiter(void 0, void 0, void 0, function* () {
                const unseenMessage = yield (0, chat_controller_5.totalPendingMessage)({ userId: data.senderId });
                const senderId = exports.users[data.senderId];
                if (senderId) {
                    socket.emit("unseen_message_count", unseenMessage);
                }
            }));
            //typing
            socket.on("user_typing", (data) => {
                const receiverSocketId = exports.users[data.receiverId];
                if (receiverSocketId) {
                    exports.io.to(receiverSocketId).emit("user_start_typing", { senderId: data.senderId, receiverId: data.receiverId });
                }
            });
            socket.on("stop_typing", (data) => {
                const receiverId = exports.users[data.receiverId];
                if (receiverId) {
                    exports.io.to(receiverId).emit("user_stop_typing", { senderId: data.senderId, receiverId: data.receiverId });
                }
            });
            socket.on("all_groups_of_sender", (senderId) => __awaiter(void 0, void 0, void 0, function* () {
                try {
                    const allGroups = yield (0, chat_controller_1.allGroupsOfSender)(senderId);
                    socket.emit("got_all_groups_of_sender", (allGroups));
                }
                catch (err) {
                    const error = err instanceof Error ? err.message : "Unknown Error";
                    socket.emit("err_msg", (error));
                }
            }));
            socket.on("profile_image", (data) => {
                (0, profile_controller_2.profileImage)(data, socket, exports.io, exports.users).catch((err) => console.error("profile_image:", err));
            });
            socket.on("description", (data) => {
                (0, profile_controller_3.description)(data, socket, exports.io, exports.users).catch((err) => console.error("description:", err));
            });
            socket.on('disconnect', () => __awaiter(void 0, void 0, void 0, function* () {
                console.log("disconnected", socket.id);
                let disconnectUserId = "";
                for (const id in exports.users) {
                    if (exports.users[id] === socket.id) {
                        const saveLastPresence = yield (0, chat_controller_2.userlastVisit)({ userId: id });
                        exports.io.emit("trigger_status", { userId: id, status: "offline" });
                        exports.io.emit("user_presence", saveLastPresence);
                        disconnectUserId = id;
                        delete exports.users[disconnectUserId];
                        //this 2 line are extra
                        delete activeChats[disconnectUserId];
                        delete activeGroupChats[disconnectUserId];
                        delete communityRecord[disconnectUserId];
                        const activeCall = activeCalls[disconnectUserId];
                        if (activeCall) {
                            const otherUserId = activeCall.with;
                            const otherUserSocketId = exports.users[otherUserId];
                            delete activeCalls[disconnectUserId];
                            delete activeCalls[otherUserId];
                            if (otherUserSocketId) {
                                exports.io.to(otherUserSocketId).emit("call_ended", ({ senderId: disconnectUserId, receiverId: otherUserId }));
                            }
                        }
                        break;
                    }
                }
            }));
        });
    }
    catch (err) {
        throw err;
    }
};
exports.userChat = userChat;
