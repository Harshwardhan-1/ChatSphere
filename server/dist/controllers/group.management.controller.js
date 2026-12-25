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
exports.currentGroups = exports.groups = exports.joinGroup = exports.createGroupQr = exports.manageAdmin = exports.isGroupMember = exports.LeaveGroup = exports.removeMembers = exports.removeMembersPermission = exports.addGroupMembers = exports.addGroupMembersPermission = exports.personLeaveGroup = exports.allMembersInGroup = exports.groupPermission = exports.updateGroupImage = exports.updateGroupName = exports.checkGroupExist = exports.exitAndDeleteGroup = exports.deleteGroup = exports.createGroup = void 0;
const group_create_model_1 = require("../models/group.create.model");
const mongoose_1 = __importDefault(require("mongoose"));
const qrcode_1 = __importDefault(require("qrcode"));
const group_message_model_1 = require("../models/group.message.model");
const group_info_controller_1 = require("./group.info.controller");
const user_model_1 = require("../models/user.model");
const socket_1 = require("../Socket/socket");
const createGroup = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!data.groupName || !data.senderId) {
            throw new Error("group name is required");
        }
        if (data.peoplesId.length === 0) {
            throw new Error("there should be atleast one person in the group");
        }
        const adminId = new mongoose_1.default.Types.ObjectId(data.senderId);
        const inviteToken = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        const create = yield group_create_model_1.groupChatModel.create({
            inviteToken,
            groupName: data.groupName,
            groupCreatorId: data.senderId,
        });
        if (!create) {
            throw new Error("internal server error");
        }
        create.admin.push(adminId);
        for (let i = 0; i < data.peoplesId.length; i++) {
            const id = new mongoose_1.default.Types.ObjectId(data.peoplesId[i]);
            create.peoplesId.push(id);
        }
        create.peoplesId.push(adminId);
        yield create.save();
        const creator = create.groupCreatorId;
        let name = "";
        const find = yield user_model_1.User.findById(data.senderId);
        if (find) {
            name = find.name;
        }
        const msg = yield group_message_model_1.groupMessage.create({
            groupId: create._id,
            senderId: data.senderId,
            message: `${name} created this group`,
            messageType: "system",
        });
        for (let i = 0; i < create.peoplesId.length; i++) {
            const id = create.peoplesId[i].toString();
            const receiverSocketId = users[id];
            const allGroup = yield (0, exports.groups)({ senderId: id });
            if (id === data.senderId.toString())
                continue;
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("all_groups", (allGroup));
                io.to(receiverSocketId).emit("receive_group_message", (msg));
            }
        }
        const grp = yield (0, exports.groups)({ senderId: data.senderId });
        socket.emit("all_groups", (grp));
        socket.emit("receive_group_message", (msg));
    }
    catch (err) {
        throw err;
    }
});
exports.createGroup = createGroup;
//delete group
const deleteGroup = (data, socket, io, users, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        const isCreator = group.groupCreatorId.toString() === data.senderId.toString();
        if (!isCreator) {
            throw new Error("don't have access to delete this group");
        }
        group.isGroupDeleted = true;
        yield group.save();
        const msg = yield group_message_model_1.groupMessage.create({
            groupId: data._id,
            senderId: data.senderId,
            message: "The group no longer exist deleted by the owner",
            messageType: "system",
        });
        for (let i = 0; i < group.peoplesId.length; i++) {
            const id = group.peoplesId[i].toString();
            if (id === data.senderId)
                continue;
            const receiverId = users[id];
            if (receiverId) {
                io.to(receiverId).emit("receive_group_message", (msg));
                io.to(receiverId).emit("group_deleted_successfully", ({ groupId: data._id }));
            }
        }
        socket.emit("receive_group_message", (msg));
        socket.emit("group_deleted_successfully", ({ groupId: data._id }));
    }
    catch (err) {
        throw err;
    }
});
exports.deleteGroup = deleteGroup;
const exitAndDeleteGroup = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        const isRemovedOrLeft = group.removedMembers.some((id) => id.toString() === data.senderId.toString());
        if (!group.isGroupDeleted && !isRemovedOrLeft) {
            throw new Error("cannot exit and delete group");
        }
        const alreadyExited = group.exitAndDelete.some((id) => id.toString() === data.senderId.toString());
        if (!alreadyExited) {
            group.exitAndDelete.push(new mongoose_1.default.Types.ObjectId(data.senderId));
        }
        yield group.save();
    }
    catch (err) {
        throw err;
    }
});
exports.exitAndDeleteGroup = exitAndDeleteGroup;
const checkGroupExist = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        if (group.isGroupDeleted) {
            return "group not exist";
        }
        else {
            return "group still exist";
        }
    }
    catch (err) {
        throw err;
    }
});
exports.checkGroupExist = checkGroupExist;
//update group name
const updateGroupName = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findGroup = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!findGroup) {
            throw new Error("group not found");
        }
        if (findGroup.canChangeGroupName) {
            findGroup.groupName = data.name;
            yield findGroup.save();
            return findGroup;
        }
        else {
            const checkUser = findGroup.admin.some((id) => id.toString() === data.senderId.toString());
            if (checkUser) {
                //this means the person is admin and change change group name
                findGroup.groupName = data.name;
                yield findGroup.save();
                yield Promise.all([
                    findGroup.populate("peoplesId", "name avatar"),
                    findGroup.populate("admin", "name avatar")
                ]);
                return findGroup;
            }
            else {
                throw new Error("dont have permission to change the group named");
            }
        }
    }
    catch (err) {
        throw err;
    }
});
exports.updateGroupName = updateGroupName;
const updateGroupImage = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id, senderId } = req.body;
        const file = req === null || req === void 0 ? void 0 : req.file;
        if (!file || !id || !senderId) {
            return res.status(400).json({
                success: false,
                message: ""
            });
        }
        const findGroup = yield group_create_model_1.groupChatModel.findById(id);
        if (!findGroup) {
            return res.status(404).json({
                success: false,
                message: "group not found",
            });
        }
        if (findGroup.canChangeGroupImage) {
            findGroup.groupImage = `/uploads/${file.filename}`;
            yield findGroup.save();
            return res.status(200).json({
                success: true,
                message: "successfull",
                file: {
                    orignalname: file.originalname,
                    filename: file.filename,
                    mimetype: file.mimetype,
                    path: `/uploads/${file.filename}`,
                },
            });
        }
        else {
            //here we will find if it is admin or not if admin allow
            const check = findGroup.admin.some((id) => id.toString() === senderId.toString());
            if (check) {
                findGroup.groupImage = `/uploads/${file.filename}`;
                yield findGroup.save();
                return res.status(200).json({
                    success: true,
                    message: "successfull",
                    file: {
                        orignalname: file.originalname,
                        filename: file.filename,
                        mimetype: file.mimetype,
                        path: `/uploads/${file.filename}`,
                    },
                });
            }
            else {
                return res.status(400).json({
                    success: false,
                    message: "dont have permission to change the image",
                });
            }
        }
    }
    catch (err) {
        throw err;
    }
});
exports.updateGroupImage = updateGroupImage;
//group id and sender id is it in this
//edit group Setting   can change group name,image in client side we will show
//two options or many check options 
const groupPermission = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        const checkAdmin = group.admin.some((id) => id.toString() === data.senderId.toString());
        if (checkAdmin) {
            group.canChangeGroupName = data.changeNameSettings;
            group.canChangeGroupImage = data.changeImageSettings;
            group.canAddGroupMembers = data.changeAddGroupMembers;
            group.changeDisappearingMessageSetting = data.changeDisapperingMessageSetting;
            group.onlyAdminSendMessage = data.onlyAdminSendMessage;
            yield group.save();
            return group;
        }
        else {
            throw new Error("dont have permission to change group setting");
        }
    }
    catch (err) {
        throw err;
    }
});
exports.groupPermission = groupPermission;
//this will basically give us all the peoples in group
const allMembersInGroup = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("something went wrong or group deleted");
        }
        yield Promise.all([
            group.populate("peoplesId", "name avatar"),
            group.populate("admin", "name avatar")
        ]);
        return group;
    }
    catch (err) {
        throw err;
    }
});
exports.allMembersInGroup = allMembersInGroup;
const personLeaveGroup = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not exist");
        }
        const findPerson = group.peoplesId.some((id) => id.toString() === data.senderId.toString());
        if (!findPerson) {
            throw new Error("you have already leave the group or there is some technical issue at our end");
        }
        const id = new mongoose_1.default.Types.ObjectId(data.senderId);
        group.removedMembers.push(id);
        group.peoplesId = group.peoplesId.filter((id) => id.toString() !== data.senderId.toString());
        yield group.save();
        yield Promise.all([
            group.populate("peoplesId", "name avatar"),
            group.populate("admin", "name avatar")
        ]);
        return group;
    }
    catch (err) {
        throw err;
    }
});
exports.personLeaveGroup = personLeaveGroup;
//senderId is person who will join the receiverPerson
//here we add normally direct
//here now be emit and store message like added by someone aesa implement karna ha ab
const addGroupMembersPermission = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        if (group.canAddGroupMembers) {
            socket.emit("group_add_permission", ("permission granted"));
        }
        else {
            //checking it is admin we grant permission
            const isAdmin = group.admin.some((id) => id.toString() === data.senderId.toString());
            if (isAdmin) {
                socket.emit("group_add_permission", "permission granted");
            }
            else {
                socket.emit("group_add_permission", "permission declined");
            }
        }
    }
    catch (err) {
        throw err;
    }
});
exports.addGroupMembersPermission = addGroupMembersPermission;
//add members
const addGroupMembers = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        const personAdding = yield user_model_1.User.findById(data.senderId);
        let personAddingName = "";
        if (personAdding) {
            personAddingName = personAdding.name;
        }
        for (let i = 0; i < data.newMembers.length; i++) {
            group.peoplesId.push(new mongoose_1.default.Types.ObjectId(data.newMembers[i]));
            //here we check if the person if in removed group we remove it from there
            group.removedMembers = group.removedMembers.filter((id) => id.toString() !== data.newMembers[i].toString());
            yield group.save();
            //update chat list to show user the group
            const newMembersSocketId = users[data.newMembers[i]];
            if (newMembersSocketId) {
                const newChatList = yield (0, exports.groups)({ senderId: data.newMembers[i] });
                io.to(newMembersSocketId).emit("all_groups", (newChatList));
            }
            let name = "";
            const find = yield user_model_1.User.findById(data.newMembers[i]);
            if (find) {
                name = find.name;
            }
            const msg = yield group_message_model_1.groupMessage.create({
                groupId: data._id,
                senderId: data.senderId,
                message: `${personAddingName} added ${name}`,
                messageType: "system",
            });
            for (let j = 0; j < group.peoplesId.length; j++) {
                const id = group.peoplesId[j].toString();
                const receiverSocketId = users[id];
                if (id == data.senderId)
                    continue;
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit("receive_group_message", (msg));
                    io.to(receiverSocketId).emit("is_present_in_group", "false");
                }
            }
            socket.emit("receive_group_message", (msg));
            const members = yield (0, group_info_controller_1.AllMembers)({ _id: data._id });
            for (let i = 0; i < group.peoplesId.length; i++) {
                const id = group.peoplesId[i].toString();
                const receiverSocketId = users[id];
                if (id === data.senderId.toString())
                    continue;
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit("all_group_members", (members));
                }
            }
        }
    }
    catch (err) {
        throw err;
    }
});
exports.addGroupMembers = addGroupMembers;
//remove members
//permission check
const removeMembersPermission = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        if (!group.canRemoveGroupMembers) {
            if (group.groupCreatorId.toString() === data.senderId.toString()) {
                socket.emit("remove_members_permission", ({ message: "permission granted", groupCreatorId: group.groupCreatorId }));
            }
            else {
                socket.emit("remove_members_permission", ({ message: "permission denied", groupCreatorId: group.groupCreatorId }));
            }
        }
        else {
            const checkAdmin = group.admin.some((id) => id.toString() === data.senderId.toString());
            if (checkAdmin) {
                socket.emit("remove_members_permission", ({ message: "permission granted", groupCreatorId: group.groupCreatorId }));
            }
            else {
                socket.emit("remove_members_permission", ({ message: "permission denied", groupCreatorId: group.groupCreatorId }));
            }
        }
    }
    catch (err) {
        throw err;
    }
});
exports.removeMembersPermission = removeMembersPermission;
const removeMembers = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        const removingPerson = yield user_model_1.User.findById(data.senderId);
        let name = "";
        if (removingPerson) {
            name = removingPerson.name;
        }
        for (let i = 0; i < data.removeMembers.length; i++) {
            //current member who we want to remove 
            const currentMember = yield user_model_1.User.findById(data.removeMembers[i]);
            let currentRemoveMemberName = "";
            if (currentMember) {
                currentRemoveMemberName = currentMember.name;
            }
            const msg = yield group_message_model_1.groupMessage.create({
                groupId: data._id,
                senderId: data.senderId,
                message: `${name} removed ${currentRemoveMemberName}`,
                messageType: "system",
            });
            group.peoplesId = group.peoplesId.filter((id) => id.toString() !== data.removeMembers[i].toString());
            group.admin = group.admin.filter((id) => id.toString() !== data.removeMembers[i].toString());
            group.removedMembers.push(new mongoose_1.default.Types.ObjectId(data.removeMembers[i]));
            yield group.save();
            const members = yield (0, group_info_controller_1.AllMembers)({ _id: data._id });
            const mbrs = members;
            for (let j = 0; j < group.peoplesId.length; j++) {
                const id = group.peoplesId[j].toString();
                const receiverSocketId = users[id];
                if (id == data.senderId)
                    continue;
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit("receive_group_message", (msg));
                    io.to(receiverSocketId).emit("all_group_members", (members));
                }
            }
            const removedMemberSocketId = users[data.removeMembers[i]];
            if (removedMemberSocketId) {
                io.to(removedMemberSocketId).emit("receive_group_message", (msg));
                io.to(removedMemberSocketId).emit("is_present_in_group", "true");
            }
            socket.emit("receive_group_message", (msg));
            socket.emit("all_group_members", (mbrs));
        }
    }
    catch (err) {
        throw err;
    }
});
exports.removeMembers = removeMembers;
//leave group it is
const LeaveGroup = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        //in peoples
        const removeGroup = group.peoplesId.some((id) => id.toString() === data.senderId.toString());
        if (removeGroup) {
            group.peoplesId = group.peoplesId.filter((id) => id.toString() !== data.senderId.toString());
        }
        //if it is admin remove it from admin also
        group.admin = group.admin.filter((id) => id.toString() !== data.senderId.toString());
        yield group.save();
        let name = "";
        const find = yield user_model_1.User.findById(data.senderId);
        if (find) {
            console.log(find);
            name = find.name;
        }
        const msg = yield group_message_model_1.groupMessage.create({
            groupId: data._id,
            senderId: data.senderId,
            message: `${name} leaves the group`,
            messageType: "system",
        });
        for (let i = 0; i < group.peoplesId.length; i++) {
            const id = group.peoplesId[i].toString();
            const receiverSocketId = users[id];
            if (id === data.senderId)
                continue;
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("receive_group_message", (msg));
            }
        }
        socket.emit("receive_group_message", (msg));
        group.removedMembers.push(new mongoose_1.default.Types.ObjectId(data.senderId));
        socket.emit("is_present_in_group", "true");
        yield group.save();
    }
    catch (err) {
    }
});
exports.LeaveGroup = LeaveGroup;
const isGroupMember = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        const checkIsMember = group.removedMembers.some((id) => id.toString() === data.senderId.toString());
        if (checkIsMember) {
            return "true";
        }
        else {
            return "false";
        }
    }
    catch (err) {
        throw err;
    }
});
exports.isGroupMember = isGroupMember;
//manage admins
const manageAdmin = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        for (let i = 0; i < data.makeAdmins.length; i++) {
            group.admin.push(new mongoose_1.default.Types.ObjectId(data.makeAdmins[i]));
        }
        for (let i = 0; i < data.removeAdmins.length; i++) {
            group.admin = group.admin.filter((id) => id.toString() !== data.removeAdmins[i].toString());
        }
        yield group.save();
        const members = yield (0, group_info_controller_1.allAdmin)({ _id: data._id });
        for (let i = 0; i < group.peoplesId.length; i++) {
            const id = group.peoplesId[i].toString();
            const receiverSocketId = users[id];
            if (id === data.senderId)
                continue;
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("all_group_admins", (members));
            }
        }
        socket.emit("all_group_admins", (members));
    }
    catch (err) {
        throw err;
    }
});
exports.manageAdmin = manageAdmin;
//
// 1 generate a random qr link
// 2 make a link and npm install qrcode
// 3 create qr code basically link we have to create user scan that and in there in inviteLink
// 4 joingroup
const createGroupQr = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const group = yield group_create_model_1.groupChatModel.findById({ _id: id });
        if (!group) {
            return res.status(400).json({
                success: false,
                message: "group not found",
            });
        }
        const inviteLink = group.inviteToken;
        const url = `http://localhost:5000/api/v1/group/join/${inviteLink}`;
        const qrCode = yield qrcode_1.default.toDataURL(url);
        return res.status(200).json({
            success: true,
            message: "qr code generated successfully",
            qrCode,
        });
    }
    catch (err) {
        console.log(err);
        throw err;
    }
});
exports.createGroupQr = createGroupQr;
//after this we will emit once more all particular member in group
//group/join/:inviteLink
const joinGroup = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { inviteLink } = req.params;
        const user = req.user;
        if (!inviteLink) {
            return res.status(400).json({
                success: false,
                message: "qr scan failed",
            });
        }
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const group = yield group_create_model_1.groupChatModel.findOne({ inviteToken: inviteLink });
        if (!group) {
            return res.status(404).json({
                success: false,
                message: "group not found",
            });
        }
        const member = group.peoplesId.some((id) => id.toString() === user._id.toString());
        if (member) {
            return res.status(400).json({
                success: false,
                message: "already a member",
            });
        }
        group.removedMembers = group.removedMembers.filter((id) => id.toString() !== user._id.toString());
        const id = new mongoose_1.default.Types.ObjectId(user._id);
        group.peoplesId.push(id);
        yield group.save();
        //here socket part for real time update
        const find = yield user_model_1.User.findById(user._id);
        let name = "";
        if (find) {
            name = find.name;
        }
        const members = yield (0, group_info_controller_1.AllMembers)({ _id: group._id.toString() });
        const msg = yield group_message_model_1.groupMessage.create({
            groupId: group._id,
            senderId: user._id.toString(),
            message: `${name} joined using the group link`,
            messageType: "system",
        });
        for (let i = 0; i < group.peoplesId.length; i++) {
            const id = group.peoplesId[i].toString();
            const receiverSocketId = socket_1.users[id];
            if (receiverSocketId) {
                socket_1.io.to(receiverSocketId).emit("receive_group_message", (msg));
                socket_1.io.to(receiverSocketId).emit("all_group_members", (members));
            }
        }
        //here we will give the join trhe person the list of his all groups
        const chatList = yield (0, exports.groups)({ senderId: user._id.toString() });
        const receiverSocketId = socket_1.users[user._id.toString()];
        if (receiverSocketId) {
            socket_1.io.to(receiverSocketId).emit("all_groups", (chatList));
        }
        return res.status(200).json({
            success: true,
            group,
        });
    }
    catch (err) {
        next(err);
    }
});
exports.joinGroup = joinGroup;
//in this we have to show user the groups in which user is actually involved
const groups = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findAllGroups = yield group_create_model_1.groupChatModel.find({
            exitAndDelete: { $ne: data.senderId },
            $or: [
                { peoplesId: data.senderId },
                { removedMembers: data.senderId },
            ],
        }).populate("peoplesId", "name avatar");
        if (findAllGroups.length === 0) {
            return;
        }
        return findAllGroups;
    }
    catch (err) {
        throw err;
    }
});
exports.groups = groups;
const currentGroups = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const find = yield group_create_model_1.groupChatModel.find({ peoplesId: data.senderId });
        return find;
    }
    catch (err) {
        throw err;
    }
});
exports.currentGroups = currentGroups;
