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
exports.getPollDetails = exports.viewVotes = exports.updateTitleName = exports.toggleLike = exports.toggleLikeMultiple = exports.addPoll = void 0;
const group_create_model_1 = require("../models/group.create.model");
const poll_model_1 = require("../models/poll.model");
const mongoose_1 = __importDefault(require("mongoose"));
const group_message_model_1 = require("../models/group.message.model");
const group_message_controller_1 = require("./group.message.controller");
const group_lastMessage_controller_1 = require("./group.lastMessage.controller");
const addPoll = (data, socket, io, users, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        const create = yield poll_model_1.pollModel.create({
            title: data.title,
            senderId: data.senderId,
            canSelectMultiple: data.selectOptions,
            options: data.polldata,
        });
        if (!create) {
            throw new Error("failed to create poll");
        }
        // //now here we have to add peolesi in pole
        // for(let i=0;i<create.options.length;i++){
        //     for(let j=0;j<group.peoplesId.length;j++){
        //         create.options[i].peoplesId.push(new mongoose.Types.ObjectId(group.peoplesId[j]));
        //     }
        // }
        yield create.save();
        const createMsg = yield group_message_model_1.groupMessage.create({
            groupId: data._id,
            senderId: data.senderId,
            message: create._id.toString(),
            messageType: "poll",
        });
        if (!createMsg) {
            throw new Error("failed to create message");
        }
        createMsg.isSend = true;
        const id = new mongoose_1.default.Types.ObjectId(data.senderId);
        createMsg.seenBy.push(id);
        createMsg.deliveredTo.push(id);
        yield createMsg.save();
        yield (0, group_message_controller_1.emitMessageInGroup)({ _id: data._id.toString(), senderId: data.senderId }, createMsg, users, activeGroupChats, socket, io);
        yield (0, group_lastMessage_controller_1.storeGroupLastMessage)({
            groupId: data._id,
            senderId: data.senderId,
            message: "pole",
            msgId: createMsg._id.toString(),
            messageType: "pole",
        }, group);
    }
    catch (err) {
        throw err;
    }
});
exports.addPoll = addPoll;
//when multile opitons in on
//_id is basically group id  pollId is the message the user likes or unlike
const toggleLikeMultiple = (data, socket, io, users, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [group, msg] = yield Promise.all([
            group_create_model_1.groupChatModel.findById(data._id),
            group_message_model_1.groupMessage.findById(data.msgId),
        ]);
        if (!group) {
            throw new Error("group not found");
        }
        if (!msg) {
            throw new Error("message not found");
        }
        const pollData = yield poll_model_1.pollModel.findById(msg.message);
        if (!pollData) {
            throw new Error("poll not found for this group");
        }
        const poll = pollData.options.find((option) => option._id.toString() === data.pollId.toString());
        if (!poll) {
            throw new Error("this option not exist or delete by the user");
        }
        const checkLike = poll.peoplesId.some((id) => id.toString() === data.senderId.toString());
        if (checkLike) {
            poll.peoplesId = poll.peoplesId.filter((id) => id.toString() !== data.senderId.toString());
        }
        else {
            poll.peoplesId.push(new mongoose_1.default.Types.ObjectId(data.senderId));
        }
        yield pollData.save();
        for (let i = 0; i < group.peoplesId.length; i++) {
            const id = group.peoplesId[i].toString();
            const activeChats = activeGroupChats[id] === data._id.toString();
            const receiverSocketId = users[id];
            if (!receiverSocketId)
                continue;
            if (id === data.senderId.toString())
                continue;
            if (activeChats && receiverSocketId) {
                io.to(receiverSocketId).emit("update_poll", (pollData));
            }
        }
        socket.emit("update_poll", (pollData));
        //now after this from frontend we woll again emit and get the current status of the poll
        //we will make that function downwards
    }
    catch (err) {
        throw err;
    }
});
exports.toggleLikeMultiple = toggleLikeMultiple;
//multile likes not supported
const toggleLike = (data, socket, io, users, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [group, msg] = yield Promise.all([
            group_create_model_1.groupChatModel.findById(data._id),
            group_message_model_1.groupMessage.findById(data.msgId),
        ]);
        if (!group) {
            throw new Error("group not found");
        }
        if (!msg) {
            throw new Error("message not found");
        }
        const poll = yield poll_model_1.pollModel.findById(msg.message);
        if (!poll) {
            throw new Error("poll not found");
        }
        for (let i = 0; i < poll.options.length; i++) {
            if (poll.options[i]._id.toString() !== data.pollId.toString()) {
                poll.options[i].peoplesId = poll.options[i].peoplesId.filter((id) => id.toString() !== data.senderId.toString());
            }
            else {
                const alreadyVoted = poll.options[i].peoplesId.some((id) => id.toString() === data.senderId.toString());
                if (!alreadyVoted) {
                    poll.options[i].peoplesId.push(new mongoose_1.default.Types.ObjectId(data.senderId));
                }
            }
        }
        yield poll.save();
        for (let i = 0; i < group.peoplesId.length; i++) {
            const id = group.peoplesId[i].toString();
            const active = activeGroupChats[id] === data._id.toString();
            const receiverSocketId = users[id];
            if (id === data.senderId.toString())
                continue;
            if (active && receiverSocketId) {
                io.to(receiverSocketId).emit("update_poll", (poll));
            }
        }
        socket.emit("update_poll", (poll));
    }
    catch (err) {
        throw err;
    }
});
exports.toggleLike = toggleLike;
//_id is groupId msgId we required because poll id is in message
const updateTitleName = (data, socket, io, users, activeGroupsChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [group, msg] = yield Promise.all([
            group_create_model_1.groupChatModel.findById(data._id),
            group_message_model_1.groupMessage.findById(data.msgId),
        ]);
        if (!group) {
            throw new Error("group not found");
        }
        if (!msg) {
            throw new Error("msg not found");
        }
        const poll = yield poll_model_1.pollModel.findById(msg.message);
        if (!poll) {
            throw new Error("poll not found");
        }
        if (poll.senderId.toString() !== data.senderId.toString()) {
            throw new Error("you don't have access to update title of this poll");
        }
        poll.title = data.title;
        yield poll.save();
        for (let i = 0; i < group.peoplesId.length; i++) {
            const id = group.peoplesId[i].toString();
            const active = activeGroupsChats[id] === data._id.toString();
            const receiverSocketId = users[id];
            if (!receiverSocketId || id === data.senderId.toString())
                continue;
            if (active && receiverSocketId) {
                io.to(receiverSocketId).emit("update_poll", (poll));
            }
        }
        socket.emit("update_poll", (poll));
    }
    catch (err) {
        throw err;
    }
});
exports.updateTitleName = updateTitleName;
//view votes
const viewVotes = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [group, msg] = yield Promise.all([
            group_create_model_1.groupChatModel.findById(data._id),
            group_message_model_1.groupMessage.findById(data.msgId),
        ]);
        if (!group) {
            throw new Error("group not found");
        }
        if (!msg) {
            throw new Error("msg not found");
        }
        const poll = yield poll_model_1.pollModel.findById(msg.message).populate("options.peoplesId", "name avatar");
        if (!poll) {
            throw new Error("poll not found");
        }
        let response = [];
        for (let i = 0; i < poll.options.length; i++) {
            const cnt = poll.options[i].peoplesId.length;
            response.push({
                _id: poll.options[i]._id.toString(),
                message: poll.options[i].msg,
                cnt,
                peoplesId: poll.options[i].peoplesId,
            });
        }
        socket.emit("view_votes", { msgId: data.msgId, votes: response });
    }
    catch (err) {
        throw err;
    }
});
exports.viewVotes = viewVotes;
const getPollDetails = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const poll = yield poll_model_1.pollModel.findById(data.pollId);
        if (!poll) {
            throw new Error("poll not found");
        }
        socket.emit("poll_details", (poll));
    }
    catch (err) {
        throw err;
    }
});
exports.getPollDetails = getPollDetails;
