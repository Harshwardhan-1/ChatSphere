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
exports.updateFollowersCount = exports.checkFollowing = exports.getAllChannelLastMessageStored = exports.toggleLikeMultiple = exports.toggleLike = exports.getChannelPoll = exports.editTitle = exports.deleteChannelPole = exports.createChannelPole = exports.groupEmoji = exports.reaction = exports.userOpenChannelPage = exports.allPendingChannelMessage = exports.msgEditted = exports.delete_msg_from_me = exports.deleteMsg = exports.createMsg = exports.allPrevMessage = void 0;
const channels_model_1 = require("../models/channels.model");
const channels_message_model_1 = require("../models/channels.message.model");
const channels_lastmessage_controller_1 = require("./channels.lastmessage.controller");
const channels_lastmessage_controller_2 = require("./channels.lastmessage.controller");
const channels_lastmessage_controller_3 = require("./channels.lastmessage.controller");
const poll_model_1 = require("../models/poll.model");
const channel_lastmessage_model_1 = require("../models/channel.lastmessage.model");
const mongoose_1 = __importDefault(require("mongoose"));
const channels_management_controller_1 = require("./channels.management.controller");
const allPrevMessage = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const messages = yield channels_message_model_1.channelMessage.find({ channelId: data.channelId, hideIt: { $nin: [data.senderId] } });
        socket.emit("got_all_prev_message", (messages));
    }
    catch (err) {
        throw err;
    }
});
exports.allPrevMessage = allPrevMessage;
const createMsg = (data, socket, io, users, activeChannels) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data.channelId);
        if (!channel) {
            throw new Error("the channel don't exist or something went wrong");
        }
        const canSendMsg = channel.admin.some((id) => id.toString() === data.senderId.toString());
        if (!canSendMsg) {
            throw new Error("Access Denied don't have persmission to send msg");
        }
        const create = yield channels_message_model_1.channelMessage.create({
            channelId: data.channelId,
            senderId: data.senderId,
            message: data.message,
            messageType: data.messageType,
            orignalname: data === null || data === void 0 ? void 0 : data.orignalname,
            mimetype: data === null || data === void 0 ? void 0 : data.mimetype,
            sizeInKb: data === null || data === void 0 ? void 0 : data.sizeInKb,
            sizeInMb: data === null || data === void 0 ? void 0 : data.sizeInMb,
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        });
        if (!create) {
            throw new Error("failed to create Msg");
        }
        create.seenBy.push(new mongoose_1.default.Types.ObjectId(data.senderId));
        yield create.save();
        const lastMsg = yield (0, channels_lastmessage_controller_1.storeLastMessage)({
            channelId: data.channelId,
            senderId: data.senderId,
            msgId: create._id.toString(),
            message: data.message,
            messageType: data.messageType,
            orignalname: data === null || data === void 0 ? void 0 : data.orignalname,
            mimetype: data === null || data === void 0 ? void 0 : data.mimetype,
            sizeInKb: (create === null || create === void 0 ? void 0 : create.sizeInKb) || 0,
            sizeInMb: (create === null || create === void 0 ? void 0 : create.sizeInMb) || 0,
        });
        for (let i = 0; i < channel.followers.length; i++) {
            const id = channel.followers[i].toString();
            if (id === data.senderId.toString())
                continue;
            const checkNotification = channel.muteNotification.some((mutedId) => mutedId.toString() === id.toString());
            let sound = "off";
            if (!checkNotification) {
                sound = "on";
            }
            const receiverSocketId = users[id];
            if (activeChannels[id] === data.channelId) {
                create.seenBy.push(new mongoose_1.default.Types.ObjectId(id));
            }
            yield create.save();
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("channel_receive_message", (Object.assign(Object.assign({}, create.toObject()), { notificationSound: sound })));
                io.to(receiverSocketId).emit("update_channel_chatlist", (lastMsg));
                const receiverSocketInstance = io.sockets.sockets.get(receiverSocketId);
                if (receiverSocketInstance) {
                    yield (0, exports.allPendingChannelMessage)({ senderId: id }, receiverSocketInstance);
                }
            }
        }
        socket.emit("channel_receive_message", (create));
        socket.emit("update_channel_chatlist", (lastMsg));
    }
    catch (err) {
        throw err;
    }
});
exports.createMsg = createMsg;
//here delete msg from everyone it is
const deleteMsg = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data.channelId);
        if (!channel) {
            throw new Error("channel not exist");
        }
        const msg = yield channels_message_model_1.channelMessage.findById(data.msgId);
        if (!msg) {
            throw new Error("msg not found");
        }
        if (msg.senderId.toString() !== data.senderId.toString()) {
            throw new Error("don't have access to delete this message");
        }
        yield msg.deleteOne();
        const update_last_message = yield (0, channels_lastmessage_controller_2.update_last_message_delete)({ channelId: data.channelId, senderId: data.senderId });
        for (let i = 0; i < channel.followers.length; i++) {
            const id = channel.followers[i].toString();
            const receiverSocketId = users[id];
            if (id === data.senderId.toString())
                continue;
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("deleted_channel_msg", ({ channelId: data.channelId, msgId: data.msgId }));
                io.to(receiverSocketId).emit("update_channel_chatlist", (update_last_message));
            }
        }
        socket.emit("deleted_channel_msg", ({ channelId: data.channelId, msgId: data.msgId }));
        socket.emit("update_channel_chatlist", (update_last_message));
    }
    catch (err) {
        throw err;
    }
});
exports.deleteMsg = deleteMsg;
//we have to show delete for me message only to admin not to anyone
const delete_msg_from_me = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data.channelId);
        if (!channel) {
            throw new Error("channel not found");
        }
        const msg = yield channels_message_model_1.channelMessage.findById(data.msgId);
        if (!msg) {
            throw new Error("msg not found");
        }
        msg.hideIt.push(data.senderId);
        yield msg.save();
        socket.emit("delete_channel_msg", ({ channelId: data.channelId, msgId: data.msgId }));
    }
    catch (err) {
        throw err;
    }
});
exports.delete_msg_from_me = delete_msg_from_me;
const msgEditted = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data.channelId);
        if (!channel) {
            throw new Error("channel not found");
        }
        const msg = yield channels_message_model_1.channelMessage.findById(data.msgId);
        if (!msg) {
            throw new Error("msg not found");
        }
        if (msg.senderId.toString() !== data.senderId.toString()) {
            throw new Error("don't have access to edit this message");
        }
        msg.message = data.message;
        yield msg.save();
        const updated = yield (0, channels_lastmessage_controller_3.channel_last_message_edit)({ channelId: data.channelId, msgId: data.msgId, senderId: data.senderId, message: data.message });
        for (let i = 0; i < channel.followers.length; i++) {
            const id = channel.followers[i].toString();
            if (id === data.senderId.toString())
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("channel_msg_updated", ({ channelId: data.channelId, msg }));
                //chat list update
                if (updated) {
                    io.to(receiverSocketId).emit("update_channel_chatlist", (updated));
                }
            }
        }
        socket.emit("channel_msg_updated", ({ channelId: data.channelId, msg }));
        if (updated) {
            socket.emit("update_channel_chatlist", (updated));
        }
    }
    catch (err) {
        throw err;
    }
});
exports.msgEditted = msgEditted;
//all pending channel list message
const allPendingChannelMessage = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let response = [];
        const channel = yield channels_model_1.channels.find({ followers: data.senderId });
        for (let i = 0; i < channel.length; i++) {
            const id = channel[i]._id.toString();
            const msg = yield channels_message_model_1.channelMessage.find({ channelId: id });
            let count = 0;
            for (let j = 0; j < msg.length; j++) {
                const isNotSeen = msg[j].seenBy.some((id => id.toString() === data.senderId.toString()));
                if (!isNotSeen) {
                    count++;
                }
            }
            response.push({ id, count });
        }
        socket.emit("all_pending_channel_message", (response));
    }
    catch (err) {
        throw err;
    }
});
exports.allPendingChannelMessage = allPendingChannelMessage;
//user open chanel push in all the message that user has seen that and then 
//emit all pending message then
const userOpenChannelPage = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield channels_message_model_1.channelMessage.updateMany({
            channelId: data.channelId,
            seenBy: { $ne: new mongoose_1.default.Types.ObjectId(data.senderId) }
        }, {
            $addToSet: { seenBy: new mongoose_1.default.Types.ObjectId(data.senderId) },
        });
        yield (0, exports.allPendingChannelMessage)({ senderId: data.senderId }, socket);
    }
    catch (err) {
        throw err;
    }
});
exports.userOpenChannelPage = userOpenChannelPage;
const reaction = (data, socket, io, users, activeChannels) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [channel, msg] = yield Promise.all([
            channels_model_1.channels.findById(data.channelId),
            channels_message_model_1.channelMessage.findById(data.msgId),
        ]);
        if (!channel) {
            throw new Error("channel not found");
        }
        if (!msg) {
            throw new Error("msg not found");
        }
        const check = msg.reaction.find((id) => id.userId.toString() === data.senderId.toString());
        if (check) {
            if (check.emoji === data.emoji) {
                msg.reaction = msg.reaction.filter((id) => id.userId.toString() !== data.senderId.toString());
            }
            else {
                check.emoji = data.emoji;
            }
        }
        else {
            msg.reaction.push({ userId: new mongoose_1.default.Types.ObjectId(data.senderId), emoji: data.emoji });
        }
        yield msg.save();
        const notifyIds = new Set();
        channel.followers.forEach((id) => notifyIds.add(id.toString()));
        channel.admin.forEach((id) => notifyIds.add(id.toString()));
        notifyIds.delete(data.senderId.toString());
        for (const id of notifyIds) {
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("update_channel_emoji_reaction", (msg));
            }
        }
        socket.emit("update_channel_emoji_reaction", (msg));
    }
    catch (err) {
        throw err;
    }
});
exports.reaction = reaction;
//all emoji group 
const groupEmoji = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [channel, msg] = yield Promise.all([
            channels_model_1.channels.findById(data.channelId),
            channels_message_model_1.channelMessage.findById(data.msgId),
        ]);
        if (!channel) {
            throw new Error("channel not found");
        }
        if (!msg) {
            throw new Error("msg not found");
        }
        ;
        const map = {};
        for (let i = 0; i < msg.reaction.length; i++) {
            const { userId, emoji } = msg.reaction[i];
            if (!map[emoji]) {
                map[emoji] = { emoji, count: 1 };
            }
            else {
                map[emoji].count++;
            }
        }
        const react = Object.values(map);
        socket.emit("all_channels_groupEmoji", (Object.assign(Object.assign({}, msg.toObject()), { Object, react })));
    }
    catch (err) {
        throw err;
    }
});
exports.groupEmoji = groupEmoji;
//channels pole create
const createChannelPole = (data, socket, io, users, activeChannels) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data.channelId);
        if (!channel) {
            throw new Error("channel not found");
        }
        const id = new mongoose_1.default.Types.ObjectId(data.channelId);
        const create = yield poll_model_1.pollModel.create({
            channelId: id,
            title: data.title,
            senderId: data.senderId,
            canSelectMultiple: data.canSelectMultiple,
            options: data.pollData,
        });
        if (!create) {
            throw new Error("fail to create pole");
        }
        const msg = yield channels_message_model_1.channelMessage.create({
            channelId: data.channelId,
            senderId: data.senderId,
            message: create._id.toString(),
            messageType: "poll",
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        });
        if (!msg) {
            throw new Error("failed to create message");
        }
        const lastMessage = yield (0, channels_lastmessage_controller_1.storeLastMessage)({
            channelId: data.channelId,
            senderId: data.senderId,
            msgId: msg._id.toString(),
            message: "poll",
            messageType: "poll",
            sizeInKb: (msg === null || msg === void 0 ? void 0 : msg.sizeInKb) || 0,
            sizeInMb: (msg === null || msg === void 0 ? void 0 : msg.sizeInMb) || 0,
        });
        for (let i = 0; i < channel.followers.length; i++) {
            const id = channel.followers[i].toString();
            if (id === data.senderId.toString())
                continue;
            const receiverSocketId = users[id];
            const active = activeChannels[id] === data.channelId.toString();
            if (receiverSocketId && active) {
                io.to(receiverSocketId).emit("channel_poll_message", { msg, poll: create });
                msg.seenBy.push(new mongoose_1.default.Types.ObjectId(id));
                yield msg.save();
                yield (0, exports.allPendingChannelMessage)({ senderId: id }, socket);
            }
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("update_channel_chatlist", (lastMessage));
            }
        }
        socket.emit("channel_poll_message", { msg, poll: create });
        socket.emit("update_channel_chatlist", (lastMessage));
        yield (0, exports.allPendingChannelMessage)({ senderId: data.senderId }, socket);
    }
    catch (err) {
        throw err;
    }
});
exports.createChannelPole = createChannelPole;
//delete channel pole
const deleteChannelPole = (data, socket, io, users, activeChannels) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data.channelId);
        if (!channel) {
            throw new Error("channel not found");
        }
        const msg = yield channels_message_model_1.channelMessage.findById(data.msgId);
        if (!msg) {
            throw new Error("msg not found");
        }
        if (msg.senderId.toString() !== data.senderId.toString()) {
            throw new Error("don't have access to delete this pole");
        }
        yield msg.deleteOne();
        const lastMsg = yield (0, channels_lastmessage_controller_2.update_last_message_delete)({ channelId: data.channelId, senderId: data.senderId });
        for (let i = 0; i < channel.followers.length; i++) {
            const id = channel.followers[i].toString();
            if (id === data.senderId.toString())
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId && activeChannels[id] === data.channelId.toString()) {
                io.to(receiverSocketId).emit("deleted_channel_msg", ({ channelId: data.channelId, msgId: data.msgId }));
                io.to(receiverSocketId).emit("update_channel_chatlist", (lastMsg));
            }
        }
        socket.emit("deleted_channel_msg", ({ channelId: data.channelId, msgId: data.msgId }));
        socket.emit("update_channel_chatlist", (lastMsg));
    }
    catch (err) {
        throw err;
    }
});
exports.deleteChannelPole = deleteChannelPole;
const editTitle = (data, socket, io, users, activeChannels) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data.channelId);
        if (!channel) {
            throw new Error("channel not found");
        }
        const msg = yield channels_message_model_1.channelMessage.findById(data.msgId);
        if (!msg) {
            throw new Error("msg not found");
        }
        if (msg.senderId.toString() !== data.senderId.toString()) {
            throw new Error("don't have access to edit message");
        }
        for (let i = 0; i < channel.followers.length; i++) {
            const id = channel.followers[i].toString();
            const receiverSocketId = users[id];
            if (id === data.senderId.toString())
                continue;
            if (receiverSocketId && activeChannels[id] === data.channelId.toString()) {
                io.to(receiverSocketId).emit("channel_pole_updated", ({ channelId: data.channelId, msgId: data.msgId, title: data.title }));
            }
        }
        socket.emit("channel_pole_updated", ({ channelId: data.channelId, msgId: data.msgId, title: data.title }));
    }
    catch (err) {
        throw err;
    }
});
exports.editTitle = editTitle;
const getChannelPoll = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    const poll = yield poll_model_1.pollModel.findById(data.pollId);
    if (!poll)
        throw new Error("poll not found");
    socket.emit("channel_poll_details", poll);
});
exports.getChannelPoll = getChannelPoll;
//this is what where user can select only single option in pole
//cannot select multiple //poll id is basically the options that user select
const toggleLike = (data, socket, io, users, activeChannels) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [channel, msg] = yield Promise.all([
            channels_model_1.channels.findById(data.channelId),
            channels_message_model_1.channelMessage.findById(data.msgId),
        ]);
        if (!channel) {
            throw new Error("channel not found");
        }
        if (!msg) {
            throw new Error("msg not found");
        }
        const poll = yield poll_model_1.pollModel.findById(msg.message);
        if (!poll) {
            throw new Error("poll not found");
        }
        for (const opt of poll.options) {
            if (opt._id.toString() !== data.pollId.toString()) {
                opt.peoplesId = opt.peoplesId.filter((id) => id.toString() !== data.senderId.toString());
            }
        }
        yield poll.save();
        const isSameId = poll.options.find((o) => o._id.toString() === data.pollId.toString());
        if (isSameId) {
            const checkAlreadyToggle = isSameId.peoplesId.some((id) => id.toString() === data.senderId.toString());
            if (checkAlreadyToggle) {
                isSameId.peoplesId = isSameId.peoplesId.filter((id) => id.toString() !== data.senderId.toString());
            }
            else {
                isSameId.peoplesId.push(new mongoose_1.default.Types.ObjectId(data.senderId));
            }
        }
        yield poll.save();
        for (let i = 0; i < channel.followers.length; i++) {
            const id = channel.followers[i].toString();
            const receiverSocketId = users[id];
            const active = activeChannels[id] === data.channelId;
            if (id === data.senderId.toString())
                continue;
            if (receiverSocketId && active) {
                io.to(receiverSocketId).emit("channel_poll_updated", (poll));
            }
        }
        socket.emit("channel_poll_updated", (poll));
    }
    catch (err) {
        throw err;
    }
});
exports.toggleLike = toggleLike;
//users can click on multiple option
const toggleLikeMultiple = (data, socket, io, users, activeChannels) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [channel, msg] = yield Promise.all([
            channels_model_1.channels.findById(data.channelId),
            channels_message_model_1.channelMessage.findById(data.msgId),
        ]);
        if (!channel) {
            throw new Error("channel not found");
        }
        if (!msg) {
            throw new Error("msg not found");
        }
        const poll = yield poll_model_1.pollModel.findById(msg.message);
        if (!poll) {
            throw new Error("poll not found");
        }
        const getPoll = poll.options.find((o) => o._id.toString() === data.pollId.toString());
        if (getPoll) {
            const check = getPoll.peoplesId.some((id) => id.toString() === data.senderId.toString());
            if (check) {
                getPoll.peoplesId = getPoll.peoplesId.filter((id) => id.toString() !== data.senderId.toString());
            }
            else {
                getPoll.peoplesId.push(new mongoose_1.default.Types.ObjectId(data.senderId));
            }
        }
        yield poll.save();
        for (let i = 0; i < channel.followers.length; i++) {
            const id = channel.followers[i].toString();
            const receiverSocketId = users[id];
            const active = activeChannels[id] === data.channelId.toString();
            if (id === data.senderId.toString())
                continue;
            if (receiverSocketId && active) {
                io.to(receiverSocketId).emit("channel_poll_updated", (poll));
            }
        }
        socket.emit("channel_poll_updated", (poll));
    }
    catch (err) {
        throw err;
    }
});
exports.toggleLikeMultiple = toggleLikeMultiple;
const getAllChannelLastMessageStored = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const followedChannels = yield channels_model_1.channels.find({
            $or: [
                { followers: data.senderId },
                { admin: data.senderId },
            ],
        });
        const response = [];
        for (let i = 0; i < followedChannels.length; i++) {
            const channelId = followedChannels[i]._id.toString();
            const lastMessageOfChannel = yield channel_lastmessage_model_1.channelLastMessage.findOne({ channelId }).sort({ updatedAt: -1 });
            if (lastMessageOfChannel) {
                response.push({ channelId, lastMessageOfChannel });
            }
        }
        socket.emit("all_last_message_of_channels", response);
    }
    catch (err) {
        throw err;
    }
});
exports.getAllChannelLastMessageStored = getAllChannelLastMessageStored;
const checkFollowing = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data.channelId);
        if (!channel) {
            throw new Error("channel not found");
        }
        const isInFollowers = channel.followers.some((id) => id.toString() === data.senderId.toString());
        let channelCreator = "";
        if (channel.channelCreator.toString() === data.senderId.toString()) {
            channelCreator = "yes";
        }
        else {
            channelCreator = "no";
        }
        if (isInFollowers) {
            socket.emit("channel_following", ({ channelId: data.channelId, senderId: data.senderId, msg: "Following", channelCreator: channelCreator }));
        }
        else {
            socket.emit("channel_following", ({ channelId: data.channelId, senderId: data.senderId, msg: "Not Following", channelCreator: channelCreator }));
        }
    }
    catch (err) {
        throw err;
    }
});
exports.checkFollowing = checkFollowing;
const updateFollowersCount = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data.channelId);
        if (!channel) {
            throw new Error("channel not found");
        }
        yield (0, channels_management_controller_1.toggleFollow)({ _id: data.channelId, senderId: data.senderId }, socket, io, users);
        const updateChannel = yield channels_model_1.channels.findById(data.channelId);
        if (!updateChannel) {
            throw new Error("channel not found");
        }
        yield (0, channels_management_controller_1.allUserChannel)({ senderId: data.senderId }, socket);
        yield (0, exports.getAllChannelLastMessageStored)({ senderId: data.senderId }, socket);
        yield (0, exports.checkFollowing)({ channelId: data.channelId, senderId: data.senderId }, socket);
        yield (0, channels_management_controller_1.showRandomChannels)({ senderId: data.senderId }, socket, io, users);
        const followersCount = updateChannel.followers.length;
        for (let i = 0; i < channel.followers.length; i++) {
            const id = channel.followers[i].toString();
            const receiverSocketId = users[id];
            if (id === data.senderId.toString())
                continue;
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("channel_followers_update_toggle", ({ channelId: data.channelId, count: followersCount }));
            }
        }
        socket.emit("channel_followers_update_toggle", ({ channelId: data.channelId, count: followersCount }));
        for (let i = 0; i < channel.admin.length; i++) {
            const id = channel.admin[i].toString();
            const receiverSocketId = users[id];
            if (id === data.senderId.toString())
                continue;
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("channel_followers_update_toggle", ({ channelId: data.channelId, count: followersCount }));
            }
        }
        socket.emit("channel_followers_update_toggle", ({ channelId: data.channelId, count: followersCount }));
    }
    catch (err) {
        throw err;
    }
});
exports.updateFollowersCount = updateFollowersCount;
