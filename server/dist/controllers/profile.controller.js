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
exports.allPersonalLinks = exports.allPersonalDocs = exports.allPersonalMedia = exports.description = exports.profileImage = exports.allPinnedMessage = exports.unpinned_message = exports.pin_message = exports.all_favourites = exports.unmarked_as_favourites = exports.mark_as_favourites = exports.check_favourites = exports.allLinks = exports.alldocs = exports.media = exports.currentDisapperingVal = exports.disappearingMessage = exports.clear_chat = void 0;
const chat_model_1 = require("../models/chat.model");
const disappearing_message_validator_1 = require("../validators/disappearing.message.validator");
const disappearing_message_model_1 = require("../models/disappearing.message.model");
const favourites_model_1 = require("../models/favourites.model");
const mute_notification_model_1 = require("../models/mute.notification.model");
const durationtoMs_1 = require("../helper/durationtoMs");
const user_model_1 = require("../models/user.model");
const clear_chat = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield chat_model_1.personalChat.updateMany({
            $or: [
                {
                    senderId: data.senderId,
                    receiverId: data.receiverId,
                },
                {
                    senderId: data.receiverId,
                    receiverId: data.senderId,
                },
            ]
        }, 
        //we can also use loop chat[i].push(data.senderId);
        { $addToSet: { isClear: data.senderId } });
    }
    catch (err) {
        throw new Error("failed to clear chat");
    }
});
exports.clear_chat = clear_chat;
const disappearingMessage = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const parse = disappearing_message_validator_1.disappearingMessageValidator.safeParse(data);
    if (!parse.success) {
        throw new Error(`${parse.error.issues[0].message}`);
    }
    try {
        const disappearMsg = yield disappearing_message_model_1.disappearingModel.findOne({
            $or: [
                { senderId: data.senderId, receiverId: data.receiverId },
                { senderId: data.receiverId, receiverId: data.senderId },
            ],
        });
        if (disappearMsg) {
            disappearMsg.duration = parse.data.duration;
            yield disappearMsg.save();
            return disappearMsg;
        }
        const create = yield disappearing_message_model_1.disappearingModel.create({
            senderId: data.senderId,
            receiverId: data.receiverId,
            duration: parse.data.duration,
        });
        if (!create) {
            throw new Error("fail to update disappear message timer");
        }
        return create;
    }
    catch (err) {
        throw new Error("something went wrong");
    }
});
exports.disappearingMessage = disappearingMessage;
const currentDisapperingVal = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const msg = yield disappearing_message_model_1.disappearingModel.findOne({
            $or: [
                { senderId: data.senderId, receiverId: data.receiverId },
                { senderId: data.receiverId, receiverId: data.senderId },
            ],
        });
        if (msg) {
            return msg.duration;
        }
    }
    catch (err) {
        throw new Error("failed to get message");
    }
});
exports.currentDisapperingVal = currentDisapperingVal;
const media = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const find = yield chat_model_1.personalChat.find({
            $or: [
                { senderId: data.senderId, receiverId: data.receiverId },
                { senderId: data.receiverId, receiverId: data.senderId },
            ],
            //regex means it match all the matching files starting with image/video ans options
            //is for case sensitive
            mimetype: { $regex: "^(image|video)", $options: "i" }
        }).sort({ createdAt: 1 });
        return find;
    }
    catch (err) {
        throw new Error("failed to laod media");
    }
});
exports.media = media;
const alldocs = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findDocs = yield chat_model_1.personalChat.find({
            $or: [
                { senderId: data.senderId, receiverId: data.receiverId },
                { senderId: data.receiverId, receiverId: data.senderId },
            ],
            mimetype: { $regex: "^(application)", $options: "i" },
        }).sort({ createdAt: 1 });
        return findDocs;
    }
    catch (err) {
        throw new Error("failed to get docs");
    }
});
exports.alldocs = alldocs;
const allLinks = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findLinks = yield chat_model_1.personalChat.find({
            $or: [
                { senderId: data.senderId, receiverId: data.receiverId },
                { senderId: data.receiverId, receiverId: data.senderId },
            ],
            //it checks all condition using and so no order matters
            message: { $regex: "((https?:\\/\\/)?(www\\.)?[a-zA-Z0-9-]+\\.[a-zA-Z]{2,}(\\/[^\\s]*)?)", $options: "i" },
            messageType: "text",
        }).sort({ createdAt: 1 });
        return findLinks;
    }
    catch (err) {
        throw new Error("failed to get links");
    }
});
exports.allLinks = allLinks;
const check_favourites = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const check = yield favourites_model_1.favourites.findOne({
            senderId: data.senderId, receiverId: data.receiverId,
        });
        return check ? "Remove From Favourites" : "Add To Favourites";
    }
    catch (err) {
        throw new Error("failed to check if it is in favourites or not");
    }
});
exports.check_favourites = check_favourites;
const mark_as_favourites = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const markAsFavourites = yield favourites_model_1.favourites.findOne({
            senderId: data.senderId,
            receiverId: data.receiverId,
        });
        if (markAsFavourites) {
            markAsFavourites.IsMarkedAsFavourites = true;
            yield markAsFavourites.save();
            return;
        }
        const create = yield favourites_model_1.favourites.create({
            senderId: data.senderId,
            receiverId: data.receiverId,
            IsMarkedAsFavourites: true,
        });
        if (!create) {
            throw new Error("failed to mark as favourites");
        }
    }
    catch (err) {
        throw new Error("failed to mark as favourites");
    }
});
exports.mark_as_favourites = mark_as_favourites;
const unmarked_as_favourites = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const unmarkedAsFavourites = yield favourites_model_1.favourites.findOne({
            senderId: data.senderId,
            receiverId: data.receiverId,
        });
        if (unmarkedAsFavourites) {
            unmarkedAsFavourites.IsMarkedAsFavourites = false;
            yield unmarkedAsFavourites.save();
            return;
        }
    }
    catch (err) {
        throw new Error("failed to unmarked favourites");
    }
});
exports.unmarked_as_favourites = unmarked_as_favourites;
const all_favourites = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const list = yield favourites_model_1.favourites.find({ senderId: data.senderId, IsMarkedAsFavourites: true });
        const id = [];
        for (let i = 0; i < list.length; i++) {
            id.push(list[i].receiverId.toString());
        }
        return id;
    }
    catch (err) {
        throw new Error("failed to get favourites");
    }
});
exports.all_favourites = all_favourites;
const notificationSound = (senderId, receiverId) => __awaiter(void 0, void 0, void 0, function* () {
    const sound = yield mute_notification_model_1.notification.findOne({
        senderId: receiverId,
        receiverId: senderId,
    });
    if (sound) {
        return sound.duration;
    }
    else {
        return "off";
    }
});
const disappearingMessageDuration = (senderId, receiverId) => __awaiter(void 0, void 0, void 0, function* () {
    const disappearDuration = yield disappearing_message_model_1.disappearingModel.findOne({
        $or: [
            { senderId: senderId, receiverId: receiverId },
            { senderId: receiverId, receiverId: senderId },
        ]
    });
    if (disappearDuration) {
        const duration = (0, durationtoMs_1.durationtoMs)(disappearDuration === null || disappearDuration === void 0 ? void 0 : disappearDuration.duration);
        return duration;
    }
});
const pin_message = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const pinnedMessage = yield chat_model_1.personalChat.findById(data._id);
        if (!pinnedMessage) {
            throw new Error("not found");
        }
        if (pinnedMessage) {
            pinnedMessage.isPinned = true;
            yield pinnedMessage.save();
        }
        const duration = yield disappearingMessageDuration(data.senderId, data.receiverId);
        const sound = yield notificationSound(data.senderId, data.receiverId);
        const createPinnedMessage = yield chat_model_1.personalChat.create({
            senderId: data.senderId,
            receiverId: data.receiverId,
            message: "pinned a message",
            messageType: "systemPinned",
            expiresAt: duration ? new Date(Date.now() + duration) : null,
            notificationSound: sound,
            isPinned: false,
        });
        if (!createPinnedMessage) {
            throw new Error("failed to create pinned message");
        }
        return { updateMessage: pinnedMessage, systemMessage: createPinnedMessage };
    }
    catch (err) {
        throw new Error("failed to pinned message");
    }
});
exports.pin_message = pin_message;
const unpinned_message = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const unpinnedMessage = yield chat_model_1.personalChat.findById(data._id);
        if (!unpinnedMessage) {
            throw new Error("not found");
        }
        if (unpinnedMessage) {
            unpinnedMessage.isPinned = false;
            yield unpinnedMessage.save();
        }
        return unpinnedMessage;
    }
    catch (err) {
        throw new Error("failed to unpinned message");
    }
});
exports.unpinned_message = unpinned_message;
const allPinnedMessage = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const allMessages = yield chat_model_1.personalChat.find({
            $or: [
                { senderId: data.senderId, receiverId: data.receiverId },
                { senderId: data.receiverId, receiverId: data.senderId },
            ],
            isPinned: true,
        }).sort({ updatedAt: 1 });
        return allMessages;
    }
    catch (err) {
        throw new Error("failed to load pinned message");
    }
});
exports.allPinnedMessage = allPinnedMessage;
//the msg is basically the user info path one to one chat message
const profileImage = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [user, allUser] = yield Promise.all([
            user_model_1.User.findById(data.senderId),
            user_model_1.User.find()
        ]);
        if (!user) {
            throw new Error("user not found");
        }
        user.avatar = data.avatar;
        yield user.save();
        for (let i = 0; i < allUser.length; i++) {
            const id = allUser[i]._id.toString();
            if (id == data.senderId.toString())
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("profile_pic_changed", ({ data, receiverId: id }));
            }
        }
        // for understanding it in better way
        socket.emit("profile_pic_changed", ({ data, receiverId: data.senderId }));
    }
    catch (err) {
        throw err;
    }
});
exports.profileImage = profileImage;
// FIX 1: pehle `user[i].toString()` tha (poora document string banta tha, _id nahi) isliye kisi ko event pahunchta hi nahi tha.
//        Ab seedha `users` (userId -> socketId) ke online users me loop ha, DB se User.find() ki zarurat hi nahi.
// FIX 2: pehle sirf wahi user ko jata tha jisne ye chat khol rakhi ho (activeChats). Ab sab online users ko jata ha,
//        taaki chat list ka data bhi fresh rahe aur baad me chat kholne par purani description na dikhe.
//        (activeChats param hata diya — socket.ts me call se bhi hata dena)
const description = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const d = yield user_model_1.User.findById(data.senderId);
        if (!d) {
            throw new Error("user not found");
        }
        d.description = ((_a = data.description) !== null && _a !== void 0 ? _a : "").trim();
        yield d.save();
        const payload = { senderId: data.senderId.toString(), description: d.description };
        for (const [id, receiverSocketId] of Object.entries(users)) {
            if (id === payload.senderId)
                continue;
            io.to(receiverSocketId).emit("profile_description_changed", payload);
        }
        socket.emit("profile_description_changed", payload);
    }
    catch (err) {
        throw err;
    }
});
exports.description = description;
//one to one chat data
const allPersonalMedia = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const m = yield chat_model_1.personalChat.find({
            $or: [
                { senderId: data.senderId, receiverId: data.receiverId },
                { senderId: data.receiverId, receiverId: data.senderId },
            ],
            mimetype: { $regex: "^(image|video)", $options: "i" },
        }).sort({ createdAt: 1 });
        socket.emit("all_personal_chat_media", ({ data, m }));
    }
    catch (err) {
        throw err;
    }
});
exports.allPersonalMedia = allPersonalMedia;
const allPersonalDocs = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const d = yield chat_model_1.personalChat.find({
            $or: [
                { senderId: data.senderId, receiverId: data.receiverId },
                { senderId: data.receiverId, receiverId: data.senderId },
            ],
            mimetype: { $regex: "^(application)", $options: "i" },
        }).sort({ createdAt: 1 });
        socket.emit("all_personal_chat_docs", ({ data, d }));
    }
    catch (err) {
        throw err;
    }
});
exports.allPersonalDocs = allPersonalDocs;
const allPersonalLinks = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const l = yield chat_model_1.personalChat.find({
            $or: [
                { senderId: data.senderId, receiverId: data.receiverId },
                { senderId: data.receiverId, receiverId: data.senderId }
            ],
            messageType: "text",
            message: { $regex: "((https?:\\/\\/)?(www\\.)?[a-zA-Z0-9-]+\\.[a-zA-Z]{2,}(\\/[^\\s]*)?)", $options: "i" },
        }).sort({ createdAt: 1 });
        socket.emit("all_personal_links", ({ data, l }));
    }
    catch (err) {
        throw err;
    }
});
exports.allPersonalLinks = allPersonalLinks;
