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
exports.showNearBy = exports.communityData = exports.userLeaveCommunity = exports.userJoinCommunity = exports.editSearchRadius = exports.editCommunityImage = exports.editCommunityName = exports.deleteCommunity = exports.allUserCommunity = exports.createCommunity = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const community_chat_model_1 = require("../models/community.chat.model");
const community_message_model_1 = require("../models/community.message.model");
//create
const createCommunity = (data, socket, io) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = new mongoose_1.default.Types.ObjectId(data.creatorId);
        const create = yield community_chat_model_1.community.create({
            creatorId: id,
            communityName: data.communityName,
            searchRadius: data.searchRadius,
            communityImage: data.communityImage,
            location: {
                type: "Point",
                coordinates: data.location.coordinates,
            },
        });
        if (!create) {
            throw new Error("failed to create Community");
        }
        create.members.push(new mongoose_1.default.Types.ObjectId(data.creatorId));
        create.joinTime.push({ userId: new mongoose_1.default.Types.ObjectId(data.creatorId), date: new Date(Date.now()) });
        yield create.save();
        //here we will emit this to only current person who creates this not to everyone
        socket.emit("communityCreate", (create));
        //now a system message to show start chatting created At
        const createMsg = yield community_message_model_1.communityMsg.create({
            communityId: create._id,
            senderId: data.creatorId,
            message: `Start Chatting  community created At ${new Date(Date.now()).toLocaleDateString()}`,
            messageType: "system",
        });
        if (!createMsg) {
            throw new Error("failed to create community Msg");
        }
    }
    catch (err) {
        throw err;
    }
});
exports.createCommunity = createCommunity;
const allUserCommunity = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const now = Date.now();
        const allCommunity = yield community_chat_model_1.community.find({
            $or: [
                { members: data.senderId },
                { creatorId: data.senderId },
            ],
            expiresAt: { $gt: now },
        });
        socket.emit("all_user_community", (allCommunity));
    }
    catch (err) {
        throw err;
    }
});
exports.allUserCommunity = allUserCommunity;
//delete
const deleteCommunity = (data, socket, io, communityRecord, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const c = yield community_chat_model_1.community.findById(data.communityId);
        if (!c) {
            throw new Error("community not found");
        }
        if (c.creatorId.toString() !== data.creatorId.toString()) {
            throw new Error("don't have access to delete this community");
        }
        const now = Date.now();
        if (now >= c.expiresAt.getTime()) {
            throw new Error("community don't exist");
        }
        yield c.deleteOne();
        for (let i = 0; i < c.members.length; i++) {
            const id = c.members[i].toString();
            const receiverSocketId = users[id];
            if (!receiverSocketId || id === data.creatorId.toString())
                continue;
            const isOnChatId = communityRecord[id];
            if (isOnChatId === data.communityId) {
                io.to(receiverSocketId).emit("show_community_deleted_alert", {
                    communityId: data.communityId,
                });
            }
            io.to(receiverSocketId).emit("community_deleted", {
                communityId: data.communityId,
            });
        }
        socket.emit("community_deleted", ({ communityId: data.communityId }));
    }
    catch (err) {
        throw err;
    }
});
exports.deleteCommunity = deleteCommunity;
//update
const editCommunityName = (data, socket, io, users, communityRecord) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const c = yield community_chat_model_1.community.findById(data.communityId);
        if (!c) {
            throw new Error("community don't exist");
        }
        if (c.creatorId.toString() !== data.creatorId.toString()) {
            throw new Error("don't have access to delete the id");
        }
        const now = Date.now();
        if (now >= c.expiresAt.getTime()) {
            throw new Error("community don't exist");
        }
        c.communityName = data.communityName;
        yield c.save();
        for (let i = 0; i < c.members.length; i++) {
            const id = c.members[i].toString();
            if (id === data.creatorId)
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("community_name_updated", ({ communityId: data.communityId, communityName: c.communityName }));
            }
        }
        socket.emit("community_name_updated", ({ communityId: data.communityId, communityName: data.communityName }));
    }
    catch (err) {
        throw err;
    }
});
exports.editCommunityName = editCommunityName;
const editCommunityImage = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const c = yield community_chat_model_1.community.findById(data.communityId);
        if (!c || Date.now() >= c.expiresAt.getTime()) {
            throw new Error("community not found");
        }
        if (c.creatorId.toString() !== data.creatorId.toString()) {
            throw new Error("don't have access to edit image");
        }
        c.communityImage = data.communityImage;
        yield c.save();
        for (let i = 0; i < c.members.length; i++) {
            const id = c.members[i].toString();
            if (id == data.creatorId)
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("community_image_updated", ({ communityId: data.communityId, communityImage: c.communityImage }));
            }
        }
        socket.emit("community_image_updated", ({ communityId: data.communityId, communityImage: c.communityImage }));
    }
    catch (err) {
        throw err;
    }
});
exports.editCommunityImage = editCommunityImage;
const editSearchRadius = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const c = yield community_chat_model_1.community.findById(data.communityId);
        if (!c) {
            throw new Error("community not found");
        }
        if (c.creatorId.toString() !== data.creatorId.toString()) {
            throw new Error("don't have access to update search radius");
        }
        const now = Date.now();
        if (now >= c.expiresAt.getTime()) {
            throw new Error("community don't exist");
        }
        c.searchRadius = data.searchRadius;
        yield c.save();
        for (let i = 0; i < c.members.length; i++) {
            const id = c.members[i].toString();
            if (id === data.creatorId)
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("search_radius_updated", ({ communityId: data.communityId, searchRadius: c.searchRadius }));
            }
        }
        socket.emit("search_radius_updated", ({ communityId: data.communityId, searchRadius: c.searchRadius }));
    }
    catch (err) {
        throw err;
    }
});
exports.editSearchRadius = editSearchRadius;
//here user Id means the person who want to join the community
const userJoinCommunity = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const c = yield community_chat_model_1.community.findById(data.communityId);
        if (!c) {
            throw new Error("community not found");
        }
        const now = Date.now();
        if (now >= c.expiresAt.getTime()) {
            throw new Error("community don't exist");
        }
        const isAlreadyMember = c.members.some((id) => id.toString() === data.userId.toString());
        if (isAlreadyMember) {
            throw new Error("you are already joined as a member");
        }
        c.members.push(new mongoose_1.default.Types.ObjectId(data.userId));
        //join time store 
        //first we remove it from join array if it is there
        c.joinTime = c.joinTime.filter((id) => id.userId.toString() !== data.userId.toString());
        const userId = new mongoose_1.default.Types.ObjectId(data.userId);
        const date = new Date(Date.now());
        c.joinTime.push({ userId, date });
        yield c.save();
        //sabhi online users ko naya count bhejna hai - jo already member hain unko bhi,
        //aur jo abhi "nearby" mein dekh rahe hain (member nahi bane) unko bhi taaki unki list bhi update ho
        const totalMembersLength = c.members.length;
        io.emit("community_members", { communityId: data.communityId, totalMembersLength });
        socket.emit("user_joined_community", (data));
    }
    catch (err) {
        throw err;
    }
});
exports.userJoinCommunity = userJoinCommunity;
//here we will again call nearby list after user leave the group
const userLeaveCommunity = (data, socket, io, users, communityRecord) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const c = yield community_chat_model_1.community.findById(data.communityId);
        if (!c) {
            return;
        }
        c.members = c.members.filter((id) => id.toString() !== data.userId.toString());
        c.joinTime = c.joinTime.filter((id) => id.userId.toString() !== data.userId.toString());
        yield c.save();
        //here we will emit the no pf peoples in that group
        if (communityRecord[data.userId]) {
            delete communityRecord[data.userId];
        }
        const totalMembersLength = c.members.length;
        //sabhi online users ko bhejna hai (join wale jaisa hi), sirf remaining members ko nahi
        io.emit("community_members", { communityId: data.communityId, totalMembersLength });
        socket.emit("community_left", ({ communityId: data.communityId, userId: data.userId }));
    }
    catch (err) {
        throw err;
    }
});
exports.userLeaveCommunity = userLeaveCommunity;
//here we will send creator Id because to show button like delete and update
const communityData = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const c = yield community_chat_model_1.community.findById(data.communityId);
        if (!c) {
            throw new Error("community not found");
        }
        let showEditOption = "hide";
        const now = Date.now();
        if (now >= c.expiresAt.getTime()) {
            return;
        }
        if (c.creatorId.toString() !== data.userId.toString()) {
            socket.emit("community_data", ({ communityId: data.communityId, userId: data.userId, showEditOption }));
            return;
        }
        //show edit options
        showEditOption = "show";
        socket.emit("community_data", ({ communityId: data.communityId, userId: data.userId, showEditOption }));
    }
    catch (err) {
        throw err;
    }
});
exports.communityData = communityData;
const showNearBy = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const limit = 10;
        const skip = (data.page - 1) * limit;
        const result = yield community_chat_model_1.community.aggregate([
            {
                $geoNear: {
                    near: { type: "Point", coordinates: data.coordinates },
                    distanceField: "distance",
                    spherical: true,
                },
            },
            {
                $match: {
                    members: { $ne: new mongoose_1.default.Types.ObjectId(data.userId) },
                    creatorId: { $ne: new mongoose_1.default.Types.ObjectId(data.userId) },
                },
            },
            {
                $skip: skip,
            },
            {
                $limit: limit,
            },
            {
                $addFields: {
                    distanceInKm: { $round: [{ $divide: ["$distance", 1000] }, 1] },
                },
            },
            {
                $project: {
                    distance: 0,
                },
            },
        ]);
        socket.emit("got_nearby_communities", (result));
    }
    catch (err) {
        throw err;
    }
});
exports.showNearBy = showNearBy;
