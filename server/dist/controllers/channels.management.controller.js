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
exports.MuteToggle = exports.muteNotification = exports.channelLinks = exports.channelDocs = exports.allMedia = exports.profileInfo = exports.canSendMessage = exports.getChannelFollowers = exports.removeAdmin = exports.categoryData = exports.showRandomChannels = exports.hideFromUserScreen = exports.toggleNotification = exports.deleteChannel = exports.updateChannelProfilePic = exports.channelDescription = exports.editChannelName = exports.invitationAcceptedAsAdmin = exports.sendChannelAdminRequest = exports.sendChannelAcceptRequest = exports.toggleFollow = exports.allUserChannel = exports.create_channel = void 0;
const channels_model_1 = require("../models/channels.model");
const channels_validator_1 = require("../validators/channels.validator");
const mongoose_1 = __importDefault(require("mongoose"));
const last_message_controller_1 = require("./last.message.controller");
const chat_model_1 = require("../models/chat.model");
const channels_message_model_1 = require("../models/channels.message.model");
const create_channel = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const parsed = channels_validator_1.createChannelValidate.safeParse(data);
        if (!parsed.success) {
            const errMsg = parsed.error.issues[0].message;
            throw new Error(errMsg);
        }
        const { name, description, profilePic, category } = parsed.data;
        const id = new mongoose_1.default.Types.ObjectId(data.senderId);
        const create = yield channels_model_1.channels.create({
            name: name,
            channelCreator: id,
            description: description,
            profilePic: profilePic,
            category: category,
        });
        if (!create) {
            throw new Error("failed to create channel");
        }
        create.admin.push(new mongoose_1.default.Types.ObjectId(id));
        yield create.save();
        socket.emit("channel_created", (create));
        const allChannel = yield (0, exports.allUserChannel)({ senderId: data.senderId }, socket);
        socket.emit("all_user_channel", (allChannel));
    }
    catch (err) {
        throw err;
    }
});
exports.create_channel = create_channel;
const allUserChannel = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.find({
            $or: [
                { channelCreator: data.senderId },
                { followers: data.senderId },
            ]
        });
        socket.emit("all_user_channel", (channel));
        return channel;
    }
    catch (err) {
        throw err;
    }
});
exports.allUserChannel = allUserChannel;
//
//1 toggle channel follow 
//2 update follow count
const toggleFollow = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data._id);
        if (!channel) {
            throw new Error("channel not found");
        }
        const checkAlreadyFollow = channel.followers.some((id) => id.toString() === data.senderId.toString());
        if (checkAlreadyFollow) {
            channel.followers = channel.followers.filter((id) => id.toString() !== data.senderId.toString());
            socket.emit("channel_notification_system", ({ channelId: data._id, senderId: data.senderId, message: "hide_nfb" }));
            channel.muteNotification = channel.muteNotification.filter((id) => id.toString() !== data.senderId.toString());
        }
        else {
            channel.followers.push(new mongoose_1.default.Types.ObjectId(data.senderId));
            //here to show mute notification option to user
            socket.emit("channel_notification_system", ({ channelId: data._id, senderId: data.senderId, message: "show_nfb" }));
        }
        yield channel.save();
        const totalFollowersCount = channel.followers.length;
        const msg = checkAlreadyFollow ? "Unfollow" : "Follow";
        socket.emit("toggle_follow", ({ _id: channel._id.toString(), count: totalFollowersCount, message: msg }));
        //now we have to emit the follow count to all the users
        for (let i = 0; i < channel.followers.length; i++) {
            const id = channel.followers[i].toString();
            if (id === data.senderId.toString())
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("toggle_follow", { _id: channel._id.toString(), count: totalFollowersCount, message: msg });
            }
        }
    }
    catch (err) {
        throw err;
    }
});
exports.toggleFollow = toggleFollow;
//send message to peoples who user send the request to accept the follow request
//_id is basically channel id,senderId, all the receiverId that we want to send the messages
//if admin accept we will hanel in toggle like
const sendChannelAcceptRequest = (data, socket, io, users, activeChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data._id);
        if (!channel) {
            throw new Error("channel not found");
        }
        for (let i = 0; i < data.peoplesId.length; i++) {
            const receiverId = data.peoplesId[i].toString();
            const receiverSocketId = users[receiverId];
            const msg = yield chat_model_1.personalChat.create({
                senderId: data.senderId,
                receiverId: receiverId,
                message: `${channel.name} invite link `,
                messageType: "channelMsg",
                channelInvite: data._id.toString(),
            });
            if (!msg) {
                throw new Error("something went wrong");
            }
            const update_last_message = yield (0, last_message_controller_1.store_last_message)({ senderId: data.senderId, receiverId, msg: msg.message, messageType: "channelMsg" });
            if (receiverSocketId) {
                msg.IsSend = true;
                msg.isDelivered = true;
                if (activeChats[receiverId] === data.senderId) {
                    msg.isSeen = true;
                }
                yield msg.save();
                io.to(receiverSocketId).emit("chat_list_update", update_last_message);
                io.to(receiverSocketId).emit("receive_message", (msg));
            }
            socket.emit("receive_message", (msg));
            socket.emit("chat_list_update", (update_last_message));
        }
    }
    catch (err) {
        throw err;
    }
});
exports.sendChannelAcceptRequest = sendChannelAcceptRequest;
//add admin creator add admin
const sendChannelAdminRequest = (data, socket, io, users, activeChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data._id);
        if (!channel) {
            throw new Error("channel not found");
        }
        if (data.senderId.toString() !== channel.channelCreator.toString()) {
            throw new Error("don't have access to send admin access request");
        }
        for (let i = 0; i < data.adminIds.length; i++) {
            const id = data.adminIds[i].toString();
            const msg = yield chat_model_1.personalChat.create({
                senderId: data.senderId,
                receiverId: id,
                message: `Accept this to be the admin of ${channel.name} channel`,
                messageType: "channelMsg",
                channelInvite: data._id.toString()
            });
            if (!msg) {
                throw new Error("failed to send message");
            }
            const update_last_message = yield (0, last_message_controller_1.store_last_message)({ senderId: data.senderId, receiverId: id, msg: msg.message, messageType: msg.messageType });
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                msg.IsSend = true;
                msg.isDelivered = true;
                if (activeChats[id] === data.senderId) {
                    msg.isSeen = true;
                }
                yield msg.save();
                io.to(receiverSocketId).emit("chat_list_update", (update_last_message));
                io.to(receiverSocketId).emit("receive_message", (msg));
            }
            socket.emit("receive_message", (msg));
            socket.emit("chat_list_update", (update_last_message));
        }
    }
    catch (err) {
        throw err;
    }
});
exports.sendChannelAdminRequest = sendChannelAdminRequest;
//_id is channel id here sender is basically the person who accepted the invite 
const invitationAcceptedAsAdmin = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data._id);
        if (!channel) {
            throw new Error("channel not found");
        }
        const alreadyAnAdmin = channel.admin.some((id => id.toString() === data.senderId.toString()));
        if (alreadyAnAdmin) {
            return;
        }
        channel.admin.push(new mongoose_1.default.Types.ObjectId(data.senderId));
        const isInFollowers = channel.followers.some((id) => id.toString() === data.senderId.toString());
        if (!isInFollowers) {
            channel.followers.push(new mongoose_1.default.Types.ObjectId(data.senderId));
        }
        yield channel.save();
        //now we change the message that we send join using it to to you are an admin now
        const msg = yield chat_model_1.personalChat.findById(data.msgId);
        if (!msg) {
            throw new Error("message not found");
        }
        msg.message = `you are now admin of the channel ${channel.name}`;
        yield msg.save();
        socket.emit("accepted_invitation_edited", ({ senderId: data.senderId, msgId: data.msgId }));
        const receiverSocketId = users[data.receiverId];
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("accepted_invitation_edited", ({ senderId: data.senderId, receiverId: data.receiverId, msgId: data.msgId }));
        }
    }
    catch (err) {
        throw err;
    }
});
exports.invitationAcceptedAsAdmin = invitationAcceptedAsAdmin;
const editChannelName = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data.channelId);
        if (!channel) {
            throw new Error("channel not exist");
        }
        const isAdmin = channel.admin.some((id) => id.toString() === data.senderId.toString());
        if (!isAdmin) {
            throw new Error("don't have access to update name");
        }
        channel.name = data.name;
        yield channel.save();
        for (let i = 0; i < channel.followers.length; i++) {
            const id = channel.followers[i].toString();
            const receiverSocketId = users[id];
            if (id === data.senderId.toString())
                continue;
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("channel_name_updated", ({ channelId: data.channelId, name: channel.name }));
            }
        }
        socket.emit("channel_name_updated", ({ channelId: data.channelId, name: channel.name }));
    }
    catch (err) {
        throw err;
    }
});
exports.editChannelName = editChannelName;
const channelDescription = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data._id);
        if (!channel) {
            throw new Error("channel not found");
        }
        const isAdmin = channel.admin.some((id) => id.toString() === data.senderId.toString());
        if (!isAdmin) {
            throw new Error("don't have access to update description");
        }
        channel.description = data.description;
        yield channel.save();
        for (let i = 0; i < channel.followers.length; i++) {
            const id = channel.followers[i].toString();
            const receiverSocketId = users[id];
            if (id === data.senderId.toString())
                continue;
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("channel_description_changed", ({ channelId: data._id, description: data.description }));
            }
        }
        socket.emit("channel_description_changed", ({ channelId: data._id, description: data.description }));
    }
    catch (err) {
        throw err;
    }
});
exports.channelDescription = channelDescription;
const updateChannelProfilePic = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data.channelId);
        if (!channel) {
            throw new Error("channel not found");
        }
        const isAdmin = channel.admin.some((id) => id.toString() === data.senderId.toString());
        if (!isAdmin) {
            throw new Error("don't have access to update profile pic");
        }
        channel.profilePic = data.profilePic;
        yield channel.save();
        for (let i = 0; i < channel.followers.length; i++) {
            const id = channel.followers[i].toString();
            const receiverSocketId = users[id];
            if (id === data.senderId.toString())
                continue;
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("channel_pic_updated", ({ channelId: data.channelId, message: data.profilePic }));
            }
        }
        socket.emit("channel_pic_updated", ({ channelId: data.channelId, message: data.profilePic }));
    }
    catch (err) {
        throw err;
    }
});
exports.updateChannelProfilePic = updateChannelProfilePic;
//delete channel
//delete channel
const deleteChannel = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data._id);
        if (!channel) {
            throw new Error("channel not found");
        }
        if (data.senderId.toString() !== channel.channelCreator.toString()) {
            throw new Error("don't have access to delete this channel only owner can delete this channel");
        }
        yield channel.deleteOne();
        // Sabhi connected users (creator, followers, aur explore/discover list walo) ko real-time update
        io.emit("channel_deleted", {
            _id: data._id.toString(),
            message: "channel_no_longer_exist"
        });
    }
    catch (err) {
        throw err;
    }
});
exports.deleteChannel = deleteChannel;
//toggle like notification
//helps when admin send messge or creator they can mute sound
const toggleNotification = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data._id);
        if (!channel) {
            throw new Error("channel not found");
        }
        const notification = channel.muteNotification.some((id => id.toString() === data.senderId.toString()));
        if (notification) {
            channel.muteNotification = channel.muteNotification.filter((id) => id.toString() !== data.senderId.toString());
        }
        else {
            channel.muteNotification.push(new mongoose_1.default.Types.ObjectId(data.senderId));
        }
        yield channel.save();
        const msg = notification ? "unmute notification" : "mute notification";
        socket.emit("toggle_channel_notification", ({ _id: data._id, message: msg }));
    }
    catch (err) {
        throw err;
    }
});
exports.toggleNotification = toggleNotification;
//but when user search we have to show just we have to hide it from there
const hideFromUserScreen = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data._id);
        if (!channel) {
            throw new Error("channel not found");
        }
        channel.hideIt.push(new mongoose_1.default.Types.ObjectId(data.senderId));
        yield channel.save();
        //here now we fetch the channel panel again  and send to user 
        yield (0, exports.showRandomChannels)({ senderId: data.senderId }, socket, io, users);
    }
    catch (err) {
        throw err;
    }
});
exports.hideFromUserScreen = hideFromUserScreen;
//first we will show all the channels up to 10 random category 
//when user click see all then we will filter it according to the filter
const showRandomChannels = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.find({ hideIt: { $nin: [data.senderId] },
            channelCreator: { $ne: data.senderId },
            followers: { $ne: data.senderId } }).limit(10);
        socket.emit("got_all_random_channels", (channel));
    }
    catch (err) {
        throw err;
    }
});
exports.showRandomChannels = showRandomChannels;
//based on category now we have to send data to user to user based on limits and page
const categoryData = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const skip = (data.page - 1) * data.limit;
        const channel = yield channels_model_1.channels.aggregate([
            {
                $match: {
                    category: data.category,
                    $nor: [
                        { followers: new mongoose_1.default.Types.ObjectId(data.senderId) },
                        { channelCreator: new mongoose_1.default.Types.ObjectId(data.senderId) },
                    ],
                },
            },
            {
                $addFields: {
                    followersCount: { $size: "$followers" }
                },
            },
            {
                $sort: { followersCount: -1 },
            },
            {
                $skip: skip,
            },
            {
                $limit: data.limit,
            },
            {
                $project: {
                    followers: 0,
                    hideIt: 0,
                    admin: 0,
                },
            },
        ]);
        socket.emit("category_data", (channel));
    }
    catch (err) {
        throw err;
    }
});
exports.categoryData = categoryData;
//remove from admin
const removeAdmin = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data._id);
        if (!channel) {
            throw new Error("channel not found");
        }
        //we will check id it is admin if not then we will not emit to receiver
        if (channel.channelCreator.toString() !== data.senderId.toString()) {
            throw new Error("don't have access to remove admin");
        }
        const isAdmin = channel.admin.some((id) => id.toString() === data.receiverId.toString());
        if (isAdmin) {
            channel.admin = channel.admin.filter((id) => id.toString() !== data.receiverId.toString());
        }
        yield channel.save();
        //now here we will call the function 
    }
    catch (err) {
        throw err;
    }
});
exports.removeAdmin = removeAdmin;
const getChannelFollowers = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data.channelId);
        if (!channel) {
            throw new Error("channel not found");
        }
        if (channel.channelCreator.toString() !== data.senderId.toString()) {
            throw new Error("don't have access to view the followers list");
        }
        yield channel.populate("followers", "name profilePic");
        socket.emit("channel_followers_list", (channel.followers));
    }
    catch (err) {
        throw err;
    }
});
exports.getChannelFollowers = getChannelFollowers;
const canSendMessage = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data.channelId);
        if (!channel) {
            throw new Error("channel not found");
        }
        //here we check is Admin or creator then only he can send message
        const isAdmin = channel.admin.some((id) => id.toString() === data.senderId.toString());
        if (isAdmin) {
            const msg = "canSend";
            socket.emit("canSendMessage", (msg));
        }
        else {
            const msg = "cannotSend";
            socket.emit("canSendMessage", (msg));
        }
    }
    catch (err) {
        throw err;
    }
});
exports.canSendMessage = canSendMessage;
//profile data
const profileInfo = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data.channelId).populate("admin", "name avatar");
        if (!channel) {
            throw new Error("channel not found");
        }
        socket.emit("got_channel_profile_info", ({ channel }));
    }
    catch (err) {
        throw err;
    }
});
exports.profileInfo = profileInfo;
const allMedia = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data.channelId);
        if (!channel) {
            throw new Error("channel not found");
        }
        const media = yield channels_message_model_1.channelMessage.find({ channelId: data.channelId, mimetype: { $regex: "^(image|video)", $options: "i" } });
        socket.emit("got_all_channel_media", (media));
    }
    catch (err) {
        throw err;
    }
});
exports.allMedia = allMedia;
const channelDocs = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data.channelId);
        if (!channel) {
            throw new Error("channel not found");
        }
        const docs = yield channels_message_model_1.channelMessage.find({ channelId: data.channelId, mimetype: { $regex: "^(application)", $options: "i" } });
        socket.emit("got_all_channel_docs", (docs));
    }
    catch (err) {
        throw err;
    }
});
exports.channelDocs = channelDocs;
const channelLinks = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const links = yield channels_message_model_1.channelMessage.find({ channelId: data.channelId,
            message: { $regex: "((https?:\\/\\/)?(www\\.)?[a-zA-Z0-9-]+\\.[a-zA-Z]{2,}(\\/[^\\s]*)?)", $options: "i" },
            messageType: "text",
        });
        socket.emit("got_all_channel_links", (links));
    }
    catch (err) {
        throw err;
    }
});
exports.channelLinks = channelLinks;
const muteNotification = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data.channelId);
        if (!channel) {
            throw new Error("channel not found");
        }
        const check = channel.muteNotification.some((id) => id.toString() === data.senderId.toString());
        let message = "off";
        if (check) {
            message = "on";
        }
        //here we will add one extra field that if the person following channel then only show mute 
        //notification otherwise hide it
        const isFollowingChannel = channel.followers.some((id) => id.toString() === data.senderId.toString());
        const isAdmin = channel.admin.some((id) => id.toString() === data.senderId.toString());
        let following = "off";
        if (isFollowingChannel || isAdmin) {
            following = "on";
        }
        socket.emit("got_mute_notification_info", ({ channelId: data.channelId, senderId: data.senderId, message, followingMsg: following }));
    }
    catch (err) {
        throw err;
    }
});
exports.muteNotification = muteNotification;
//handleMuteNotification
const MuteToggle = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const channel = yield channels_model_1.channels.findById(data.channelId);
        if (!channel) {
            throw new Error("channel not found");
        }
        const checkAlreadyMuted = channel.muteNotification.some((id) => id.toString() === data.senderId.toString());
        if (checkAlreadyMuted) {
            channel.muteNotification = channel.muteNotification.filter((id) => id.toString() !== data.senderId.toString());
        }
        else {
            channel.muteNotification.push(new mongoose_1.default.Types.ObjectId(data.senderId));
        }
        yield channel.save();
        let message = checkAlreadyMuted ? "off" : "on";
        socket.emit("toggle_mute_notification", ({ channelId: data.channelId, senderId: data.senderId, message }));
    }
    catch (err) {
        throw err;
    }
});
exports.MuteToggle = MuteToggle;
