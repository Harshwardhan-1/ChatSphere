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
exports.allAdmin = exports.AllMembers = exports.groupImage = exports.changeName = exports.profilePermission = void 0;
const group_create_model_1 = require("../models/group.create.model");
//all permission to show whether the user can edit this or not 
//and all the list of admin to show that this message are send by admin
const profilePermission = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        let groupNameChangePermission = "cannot change name";
        //here on frontend we do if it is admin we show him that he/she can edit it
        if (group.canChangeGroupName) {
            groupNameChangePermission = "can change name";
        }
        let GroupImageChangePermission = "cannot change image";
        if (group.canChangeGroupImage) {
            GroupImageChangePermission = "can change image";
        }
        yield group.populate("admin", "name avatar");
        const allAdmin = group.admin;
        const result = { groupNameChangePermission, GroupImageChangePermission, allAdmin };
        return result;
    }
    catch (err) {
        throw err;
    }
});
exports.profilePermission = profilePermission;
const changeName = (data, socket, io, users, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        if (data.name.trim().length < 3 || data.name.trim().length > 100) {
            throw new Error("name should be at least 3 and at most 100 characters");
        }
        if (group.canChangeGroupName) {
            group.groupName = data.name;
            yield group.save();
            for (let i = 0; i < group.peoplesId.length; i++) {
                const id = group.peoplesId[i].toString();
                const receiverSocketId = users[id];
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit("group_name_changed", { groupId: group._id, name: group.groupName });
                }
            }
            socket.emit("group_name_changed", { groupId: group._id, name: group.groupName });
            return group;
        }
        else {
            const checkAdmin = group.admin.some((id) => id.toString() === data.senderId.toString());
            if (checkAdmin) {
                group.groupName = data.name;
                yield group.save();
                for (let i = 0; i < group.peoplesId.length; i++) {
                    const id = group.peoplesId[i].toString();
                    const receiverSocketId = users[id];
                    if (receiverSocketId) {
                        io.to(receiverSocketId).emit("group_name_changed", { groupId: group._id, name: group.groupName });
                    }
                }
                socket.emit("group_name_changed", { groupId: group._id, name: group.groupName });
                return group;
            }
            else {
                throw new Error("cannot edit name you don't have access");
            }
        }
    }
    catch (err) {
        throw err;
    }
});
exports.changeName = changeName;
const groupImage = (data, socket, io, users, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        if (!group.canChangeGroupImage) {
            const checkIsAdmin = group.admin.some((id) => id.toString() === data.senderId.toString());
            if (!checkIsAdmin) {
                throw new Error("don't have access to change group image");
            }
        }
        group.groupImage = data.message;
        yield group.save();
        for (let i = 0; i < group.peoplesId.length; i++) {
            const id = group.peoplesId[i].toString();
            if (id === data.senderId.toString())
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("group_image_changed", ({ groupId: data._id, message: group.groupImage }));
            }
        }
        socket.emit("group_image_changed", ({ groupId: data._id, message: group.groupImage }));
        return group;
    }
    catch (err) {
        throw err;
    }
});
exports.groupImage = groupImage;
//here all the members with their info
const AllMembers = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not fonud");
        }
        yield group.populate("peoplesId", "name avatar");
        return group.peoplesId;
    }
    catch (err) {
        throw err;
    }
});
exports.AllMembers = AllMembers;
const allAdmin = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        yield group.populate("admin", "name avatar");
        return group;
    }
    catch (err) {
        throw err;
    }
});
exports.allAdmin = allAdmin;
