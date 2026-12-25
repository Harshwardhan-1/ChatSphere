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
exports.updateLastMessage = exports.update_chat_list_edit = exports.update_chat_list = exports.get_last_message = exports.storeLastMessageForwardMessage = exports.store_last_message = exports.getMessageLabel = void 0;
const conversion_model_1 = require("../models/conversion.model");
const chat_model_1 = require("../models/chat.model");
const getMessageLabel = (messageType, message) => {
    if (!messageType)
        return message || "";
    switch (messageType) {
        case "text":
        case "system":
            return message || "";
        case "pdf":
            return "pdf";
        case "call":
            return message || "Call";
        default:
            return "file";
    }
};
exports.getMessageLabel = getMessageLabel;
const getDisplayText = (msg) => {
    if (!msg)
        return "";
    return (0, exports.getMessageLabel)(msg.messageType, msg.message);
};
const store_last_message = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findLastMessage = yield conversion_model_1.lastMessage.findOne({
            $or: [
                {
                    senderId: data.senderId,
                    receiverId: data.receiverId,
                },
                {
                    senderId: data.receiverId,
                    receiverId: data.senderId,
                },
            ],
        });
        // file ho toh naam nahi, "File" / "Image" jaisa label store hoga
        const lastmessage = (0, exports.getMessageLabel)(data.messageType, data.msg);
        if (findLastMessage) {
            findLastMessage.lastmessage = lastmessage;
            findLastMessage.messageType = data.messageType;
            findLastMessage.clearBy = [];
            yield findLastMessage.save();
            return findLastMessage;
        }
        else {
            const createLastMessage = yield conversion_model_1.lastMessage.create({
                senderId: data.senderId,
                receiverId: data.receiverId,
                lastmessage: lastmessage,
                messageType: data.messageType,
            });
            if (createLastMessage) {
                return createLastMessage;
            }
            else {
                throw new Error("failed to create last message");
            }
        }
    }
    catch (err) {
        console.log(err);
        throw new Error("failed to store last message");
    }
});
exports.store_last_message = store_last_message;
//for update file ka ha ya many message come  ek ssaath
const storeLastMessageForwardMessage = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findLastMessage = yield chat_model_1.personalChat.findOne({
            $or: [
                { senderId: data.senderId, receiverId: data.receiverId },
                { senderId: data.receiverId, receiverId: data.senderId },
            ],
        }).sort({ createdAt: -1 });
        if (findLastMessage) {
            const lastmsg = getDisplayText(findLastMessage);
            const lastMsg = yield conversion_model_1.lastMessage.findOne({
                $or: [
                    { senderId: data.senderId, receiverId: data.receiverId },
                    { senderId: data.receiverId, receiverId: data.senderId },
                ],
            });
            if (lastMsg) {
                lastMsg.lastmessage = lastmsg;
                lastMsg.messageType = findLastMessage.messageType;
                lastMsg.createdAt = findLastMessage.createdAt;
                lastMsg.updatedAt = findLastMessage.updatedAt;
                lastMsg.clearBy = [];
                yield lastMsg.save();
                return lastMsg;
            }
            else {
                const createLastMessage = yield conversion_model_1.lastMessage.create({
                    senderId: data.senderId,
                    receiverId: data.receiverId,
                    lastmessage: lastmsg,
                    messageType: findLastMessage.messageType,
                });
                if (createLastMessage) {
                    return createLastMessage;
                }
                else {
                    throw new Error("failed to create last message");
                }
            }
        }
    }
    catch (err) {
        throw err;
    }
});
exports.storeLastMessageForwardMessage = storeLastMessageForwardMessage;
//have to optimze  this query because it takes a long time if there are more users on chat list of user
const get_last_message = (data) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const findLastMessage = yield conversion_model_1.lastMessage.find({
            $or: [
                {
                    senderId: data.userId,
                },
                {
                    receiverId: data.userId,
                },
            ],
        });
        let response = [];
        for (let i = 0; i < findLastMessage.length; i++) {
            let senderId = findLastMessage[i].senderId;
            let receiverId = findLastMessage[i].receiverId;
            const findLastChat = yield chat_model_1.personalChat.findOne({
                $or: [
                    { senderId: senderId, receiverId: receiverId },
                    { senderId: receiverId, receiverId: senderId },
                ],
                messageType: { $nin: ["system"] },
            }).sort({ createdAt: -1 });
            if (!findLastChat) {
                continue;
            }
            const isClearByThisUser = (_a = findLastMessage[i].clearBy) === null || _a === void 0 ? void 0 : _a.includes(data.userId);
            const displayMsg = getDisplayText(findLastChat);
            response.push({
                // IMPORTANT: asli last message bhejne wale ki id (pehle conversation banane wale ki id jaa rhi thi,
                // isse "isMine" / tick galat aata tha)
                senderId: findLastChat.senderId,
                receiverId: findLastChat.receiverId,
                lastmessage: isClearByThisUser ? "" : displayMsg,
                messageType: findLastChat.messageType,
                IsSend: findLastChat === null || findLastChat === void 0 ? void 0 : findLastChat.IsSend,
                isDelivered: findLastChat === null || findLastChat === void 0 ? void 0 : findLastChat.isDelivered,
                isSeen: findLastChat === null || findLastChat === void 0 ? void 0 : findLastChat.isSeen,
                createdAt: findLastChat === null || findLastChat === void 0 ? void 0 : findLastChat.createdAt,
                updatedAt: findLastChat === null || findLastChat === void 0 ? void 0 : findLastChat.updatedAt,
            });
        }
        return response;
    }
    catch (err) {
        throw new Error("something went wrong");
    }
});
exports.get_last_message = get_last_message;
//operations delete for me,delete for everyone,edit update last message and chatlist
//delete for everyone
//1 first find last message of both the user
//2 from conversational model update the last message and send to frontend/client
const update_chat_list = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findLastMessage = yield chat_model_1.personalChat.findOne({
            $or: [{
                    senderId: data.senderId,
                    receiverId: data.receiverId
                },
                {
                    senderId: data.receiverId,
                    receiverId: data.senderId,
                },],
            messageType: { $nin: ["system"] }
        }).sort({ createdAt: -1 });
        const findLastConversation = yield conversion_model_1.lastMessage.findOne({
            $or: [{
                    senderId: data.senderId,
                    receiverId: data.receiverId,
                },
                {
                    senderId: data.receiverId,
                    receiverId: data.senderId,
                },
            ]
        });
        if (!findLastConversation) {
            return null;
        }
        if (!findLastMessage) {
            const previousUpdatedAt = findLastConversation.updatedAt;
            findLastConversation.lastmessage = "";
            findLastConversation.messageType = "text";
            yield findLastConversation.save();
            return {
                senderId: findLastConversation.senderId,
                receiverId: findLastConversation.receiverId,
                lastmessage: "",
                messageType: findLastConversation.messageType,
                createdAt: findLastConversation.createdAt,
                updatedAt: previousUpdatedAt,
            };
        }
        // file ka path nahi, label store karo
        findLastConversation.lastmessage = getDisplayText(findLastMessage);
        findLastConversation.messageType = findLastMessage === null || findLastMessage === void 0 ? void 0 : findLastMessage.messageType;
        yield findLastConversation.save();
        return {
            senderId: findLastMessage.senderId,
            receiverId: findLastMessage.receiverId,
            lastmessage: findLastConversation.lastmessage,
            messageType: findLastConversation.messageType,
            IsSend: findLastMessage.IsSend,
            isDelivered: findLastMessage.isDelivered,
            isSeen: findLastMessage.isSeen,
            createdAt: findLastMessage.createdAt,
            updatedAt: findLastMessage.updatedAt,
        };
    }
    catch (err) {
        console.log(err);
        throw new Error("failed to delete and update last message");
    }
});
exports.update_chat_list = update_chat_list;
//for edit user edit it
const update_chat_list_edit = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findLastMessage = yield chat_model_1.personalChat.findOne({
            $or: [{
                    senderId: data.senderId,
                    receiverId: data.receiverId,
                },
                {
                    senderId: data.receiverId,
                    receiverId: data.senderId,
                },
            ]
        }).sort({ createdAt: -1 });
        const messageId = findLastMessage === null || findLastMessage === void 0 ? void 0 : findLastMessage._id.toString();
        if (messageId === data._id.toString()) {
            //latest message only it is we need to update chat list now
            const findLastConversation = yield conversion_model_1.lastMessage.findOne({
                $or: [{
                        senderId: data.senderId,
                        receiverId: data.receiverId,
                    },
                    {
                        senderId: data.receiverId,
                        receiverId: data.senderId,
                    },
                ]
            });
            if (!findLastConversation) {
                return null;
            }
            if (!findLastMessage) {
                const previousUpdatedAt = findLastConversation.updatedAt;
                findLastConversation.lastmessage = "";
                findLastConversation.messageType = "text";
                yield findLastConversation.save();
                return {
                    senderId: findLastConversation.senderId,
                    receiverId: findLastConversation.receiverId,
                    lastmessage: "",
                    messageType: findLastConversation.messageType,
                    createdAt: findLastConversation.createdAt,
                    updatedAt: previousUpdatedAt,
                };
            }
            findLastConversation.lastmessage = data.msg;
            yield findLastConversation.save();
            return {
                // edit hua message hi last message ha, isliye uska sender
                senderId: findLastMessage.senderId,
                receiverId: findLastMessage.receiverId,
                lastmessage: findLastConversation.lastmessage,
                messageType: findLastConversation.messageType,
                createdAt: findLastConversation.createdAt,
                updatedAt: findLastConversation.updatedAt,
            };
        }
        return null;
    }
    catch (err) {
        throw new Error("error occured in saving");
    }
});
exports.update_chat_list_edit = update_chat_list_edit;
//this one is for after chat cleared after this is
const updateLastMessage = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lastmsg = yield conversion_model_1.lastMessage.findOne({
            $or: [
                { senderId: data.senderId, receiverId: data.receiverId },
                { senderId: data.receiverId, receiverId: data.senderId },
            ]
        });
        if (!lastmsg) {
            return;
        }
        lastmsg.clearBy.push(data.senderId);
        yield lastmsg.save();
    }
    catch (err) {
        throw new Error("something went wrong");
    }
});
exports.updateLastMessage = updateLastMessage;
