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
exports.updateGroupSettings = exports.getData = exports.checkChatLocked = exports.groupCreator = void 0;
const group_create_model_1 = require("../models/group.create.model");
const group_message_model_1 = require("../models/group.message.model");
const user_model_1 = require("../models/user.model");
const groupCreator = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        if (group.groupCreatorId.toString() === data.senderId.toString()) {
            return "isGroupCreator";
        }
        else {
            return "IsNotGroupCreator";
        }
    }
    catch (err) {
        throw err;
    }
});
exports.groupCreator = groupCreator;
const checkChatLocked = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        if (group.onlyAdminSendMessage) {
            const isAdmin = group.admin.some((id) => id.toString() === data.senderId.toString());
            if (isAdmin) {
                socket.emit("chat_operation", ("chat not locked"));
            }
            else {
                socket.emit("chat_operation", ("chat locked"));
            }
        }
        else {
            socket.emit("chat_operation", ("chat not locked"));
        }
    }
    catch (err) {
        throw err;
    }
});
exports.checkChatLocked = checkChatLocked;
const getData = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        socket.emit("group_settings_data", ({
            canChangeGroupName: group.canChangeGroupName,
            canChangeGroupImage: group.canChangeGroupImage,
            canAddGroupMembers: group.canAddGroupMembers,
            canRemoveGroupMembers: group.canRemoveGroupMembers,
            changeDisappearingMessageSetting: group.changeDisappearingMessageSetting,
            onlyAdminSendMessage: group.onlyAdminSendMessage,
        }));
    }
    catch (err) {
        throw err;
    }
});
exports.getData = getData;
const updateGroupSettings = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const group = yield group_create_model_1.groupChatModel.findById(data._id);
        if (!group) {
            throw new Error("group not found");
        }
        if (group.groupCreatorId.toString() !== data.senderId.toString()) {
            socket.emit("error_msg", "don't have access to change group permission");
            return;
        }
        const oldChangeDisappearingMessageSetting = group.changeDisappearingMessageSetting;
        group.canChangeGroupName = data.canChangeGroupName;
        group.canChangeGroupImage = data.canChangeGroupImage;
        group.canAddGroupMembers = data.canAddGroupMembers;
        group.canRemoveGroupMembers = data.canRemoveGroupMembers;
        group.changeDisappearingMessageSetting = data.changeDisappearingMessageSetting;
        group.onlyAdminSendMessage = data.onlyAdminSendMessage;
        yield group.save();
        socket.emit("group_settings_updated", {
            canChangeGroupName: group.canChangeGroupName,
            canChangeGroupImage: group.canChangeGroupImage,
            canAddGroupMembers: group.canAddGroupMembers,
            canRemoveGroupMembers: group.canRemoveGroupMembers,
            changeDisappearingMessageSetting: group.changeDisappearingMessageSetting,
            onlyAdminSendMessage: group.onlyAdminSendMessage,
        });
        for (let i = 0; i < group.peoplesId.length; i++) {
            const id = group.peoplesId[i].toString();
            const receiverSocketId = users[id];
            if (id === data.senderId)
                continue;
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("group_settings_changed", {
                    groupId: group._id.toString(),
                    canChangeGroupName: group.canChangeGroupName,
                    canChangeGroupImage: group.canChangeGroupImage,
                    canAddGroupMembers: group.canAddGroupMembers,
                    canRemoveGroupMembers: group.canRemoveGroupMembers,
                    changeDisappearingMessageSetting: group.changeDisappearingMessageSetting,
                    onlyAdminSendMessage: group.onlyAdminSendMessage,
                });
            }
        }
        if (oldChangeDisappearingMessageSetting !== data.changeDisappearingMessageSetting) {
            let name = "";
            const info = yield user_model_1.User.findById(data.senderId);
            if (info) {
                name = info.name;
            }
            const messageText = data.changeDisappearingMessageSetting
                ? `${name} changed the disappearing message permission to Allow all members to change the disappearing message duration`
                : `${name} restricted disappearing message changes to admins only`;
            const msg = yield group_message_model_1.groupMessage.create({
                groupId: data._id,
                senderId: data.senderId,
                message: messageText,
                messageType: "system",
            });
            for (let i = 0; i < group.peoplesId.length; i++) {
                const id = group.peoplesId[i].toString();
                const receiverSocketId = users[id];
                if (id === data.senderId)
                    continue;
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit("receive_group_message", msg);
                }
            }
            socket.emit("receive_group_message", msg);
        }
    }
    catch (err) {
        const error = err instanceof Error ? err.message : "Unknown Error";
        socket.emit("error_msg", error);
    }
});
exports.updateGroupSettings = updateGroupSettings;
