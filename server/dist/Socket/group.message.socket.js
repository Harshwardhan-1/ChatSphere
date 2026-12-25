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
exports.groupChat = void 0;
const group_management_controller_1 = require("../controllers/group.management.controller");
const group_message_controller_1 = require("../controllers/group.message.controller");
const group_admin_controller_1 = require("../controllers/group.admin.controller");
const group_admin_controller_2 = require("../controllers/group.admin.controller");
const group_info_controller_1 = require("../controllers/group.info.controller");
const messagesForward_controller_1 = require("../controllers/messagesForward.controller");
const group_lastMessage_controller_1 = require("../controllers/group.lastMessage.controller");
const groupChat = (socket, users, io, activeChats, activeGroupChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        //in this we return all the groups in which user is joined
        socket.on("user_joined_group", (senderId) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const allGroups = yield (0, group_management_controller_1.groups)({ senderId });
                socket.emit("all_groups", (allGroups));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("err_msg", error);
            }
        }));
        socket.on("create_group", (data) => __awaiter(void 0, void 0, void 0, function* () {
            const group = yield (0, group_management_controller_1.createGroup)(data, socket, io, users);
            //here we will loop and emit update chat list 
        }));
        //message part
        socket.on("previousMessage", (data) => __awaiter(void 0, void 0, void 0, function* () {
            const allMessage = yield (0, group_message_controller_1.showAllMessage)(data);
            socket.emit("all_previous_message", (allMessage));
        }));
        ///very important 
        socket.on("send_group_message", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const msgData = yield (0, group_message_controller_1.createMessage)(data);
                yield (0, group_message_controller_1.emitMessageInGroup)({ _id: data._id, senderId: data.senderId }, msgData, users, activeGroupChats, socket, io);
            }
            catch (err) {
                console.log(err);
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("add_to_delivered", (data) => __awaiter(void 0, void 0, void 0, function* () {
            yield (0, group_message_controller_1.delieveredTo)({ senderId: data.senderId }, users, socket, io, activeGroupChats);
        }));
        socket.on("user_open_group_chat", (data) => __awaiter(void 0, void 0, void 0, function* () {
            const message = yield (0, group_message_controller_1.seenByy)({ _id: data._id, senderId: data.senderId }, socket, io, users);
        }));
        socket.on("delete_grp_msg_everyone", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, group_message_controller_1.deleteMessageFromEveryone)(data, socket, io, users, activeGroupChats);
            }
            catch (err) {
                console.log(err);
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("delete_from_my_device", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, group_message_controller_1.deleteFromMe)(data);
                const allMsg = yield (0, group_message_controller_1.showAllMessage)({ _id: data._id, senderId: data.senderId });
                socket.emit("delete_by_me", { msgId: data.msgId, groupId: data._id });
            }
            catch (err) {
                console.log(err);
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("edit_group_msg", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, group_message_controller_1.editGroupMessage)(data, socket, io, users, activeGroupChats);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("msg_info", (data) => __awaiter(void 0, void 0, void 0, function* () {
            const msg = yield (0, group_message_controller_1.messageInfo)(data);
            socket.emit("msg_info_data", (msg));
        }));
        socket.on("group_emoji", (data) => __awaiter(void 0, void 0, void 0, function* () {
            const msg = yield (0, group_message_controller_1.emoji)(data, socket, io, users, activeGroupChats);
        }));
        socket.on("clear_user_group_chat", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, group_message_controller_1.clearChat)(data);
                socket.emit("clear_all_chat");
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_message", error);
            }
        }));
        //all media,links,docs
        socket.on("all_group_media", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const media = yield (0, group_message_controller_1.allMedia)(data._id);
                socket.emit("found_all_group_media", media);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("all_group_docs", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const docs = yield (0, group_message_controller_1.allDocs)(data._id);
                socket.emit("get_all_group_docs", (docs));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", (error));
            }
        }));
        socket.on("get_all_group_links", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const links = yield (0, group_message_controller_1.allLinks)(data._id);
                socket.emit("got_all_group_links", (links));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", (error));
            }
        }));
        //mute notification
        socket.on("prev_mark_group_notification", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const duration = yield (0, group_message_controller_1.muteNotificattion)(data);
                socket.emit("set_prev_mark_group_notification", (duration));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("change_group_notification", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const duration = yield (0, group_message_controller_1.changedMuteNotificationSetting)(data);
                socket.emit("group_duration_updated", (duration));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        //disappearing message
        socket.on("check_can_change", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, group_message_controller_1.canChange)(data, socket, io, users);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("current_group_disappearing_val", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const duration = yield (0, group_message_controller_1.getDuationgMessage)(data);
                socket.emit("group_disappearing_val", (duration));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("set_group_disappearing_value", (data) => __awaiter(void 0, void 0, void 0, function* () {
            const duration = yield (0, group_message_controller_1.changeGroupDisappearingMessageSetting)(data, socket, io, users, activeGroupChats);
            socket.emit("put_group_disappearing_value", (duration));
        }));
        //disappearing message value end
        //admins work
        socket.on("isCreator", (data) => __awaiter(void 0, void 0, void 0, function* () {
            const creator = yield (0, group_admin_controller_2.groupCreator)(data);
            socket.emit("setCreator", (creator));
        }));
        //delete group
        socket.on("delete_group", (data) => __awaiter(void 0, void 0, void 0, function* () {
            yield (0, group_management_controller_1.deleteGroup)(data, socket, io, users, activeGroupChats);
        }));
        socket.on("check_group_exist", (data) => __awaiter(void 0, void 0, void 0, function* () {
            const existance = yield (0, group_management_controller_1.checkGroupExist)(data);
            socket.emit("group_status", (existance));
        }));
        socket.on("exit_and_delete", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, group_management_controller_1.exitAndDeleteGroup)(data);
                //now chat list update
                const allGroups = yield (0, group_management_controller_1.groups)({ senderId: data.senderId });
                socket.emit("all_groups", (allGroups));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", (error));
            }
        }));
        //group profile part
        socket.on("can_change_group_name", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const group = yield (0, group_info_controller_1.changeName)(data, socket, io, users, activeGroupChats);
                //this is for chat list updayte name
                for (let i = 0; i < group.peoplesId.length; i++) {
                    const id = group.peoplesId[i].toString();
                    const receiverSocketId = users[id];
                    if (id === data.senderId)
                        continue;
                    if (receiverSocketId) {
                        const receiverChatlist = yield (0, group_management_controller_1.groups)({ senderId: id });
                        io.to(receiverSocketId).emit("all_groups", (receiverChatlist));
                    }
                }
                const senderChatlist = yield (0, group_management_controller_1.groups)({ senderId: data.senderId });
                socket.emit("all_groups", (senderChatlist));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", (error));
            }
        }));
        //can change group image
        socket.on("can_change_group_image", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const group = yield (0, group_info_controller_1.groupImage)(data, socket, io, users, activeGroupChats);
                const chatlist = yield (0, group_management_controller_1.groups)({ senderId: data.senderId });
                for (let i = 0; i < group.peoplesId.length; i++) {
                    const id = group.peoplesId[i].toString();
                    if (id == data.senderId.toString())
                        continue;
                    const receiverId = users[id];
                    if (receiverId) {
                        const receiverChatlist = yield (0, group_management_controller_1.groups)({ senderId: id });
                        io.to(receiverId).emit("all_groups", (receiverChatlist));
                    }
                }
                const senderChatlist = yield (0, group_management_controller_1.groups)({ senderId: data.senderId });
                socket.emit("all_groups", (senderChatlist));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", (error));
            }
        }));
        socket.on("all_members", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const members = yield (0, group_info_controller_1.AllMembers)({ _id: data._id });
                socket.emit("all_group_members", (members));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", (error));
            }
        }));
        socket.on("profile_permission", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const result = yield (0, group_info_controller_1.profilePermission)(data);
                socket.emit("result", (result));
            }
            catch (err) {
                throw err;
            }
        }));
        socket.on("exit_this_group", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, group_management_controller_1.LeaveGroup)(data, socket, io, users);
                const chatList = yield (0, group_management_controller_1.groups)({ senderId: data.senderId });
                socket.emit("all_groups", (chatList));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", (error));
            }
        }));
        socket.on("check_is_a_member", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const user = yield (0, group_management_controller_1.isGroupMember)(data);
                socket.emit("is_present_in_group", user);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        //add group members
        socket.on("add_group_members", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, group_management_controller_1.addGroupMembersPermission)(data, socket);
            }
            catch (err) {
                throw err;
            }
        }));
        socket.on("add_new_group_members", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, group_management_controller_1.addGroupMembers)(data, socket, io, users);
                const members = yield (0, group_info_controller_1.AllMembers)({ _id: data._id });
                socket.emit("all_group_members", (members));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", (error));
            }
        }));
        //remove group members
        socket.on("group_members_remove_permission", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, group_management_controller_1.removeMembersPermission)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", (error));
            }
        }));
        socket.on("removing_group_members", (data) => __awaiter(void 0, void 0, void 0, function* () {
            yield (0, group_management_controller_1.removeMembers)(data, socket, io, users);
        }));
        //make and remove admin
        socket.on("manage_group_admins", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, group_management_controller_1.manageAdmin)(data, socket, io, users);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", (error));
            }
        }));
        //group settings
        socket.on("get_group_settings", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, group_admin_controller_1.getData)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", (error));
            }
        }));
        socket.on("update_group_settings", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, group_admin_controller_1.updateGroupSettings)(data, socket, io, users);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", (error));
            }
        }));
        socket.on("is_chat_locked", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, group_admin_controller_1.checkChatLocked)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unkonwon Error";
                socket.emit("error_msg", (error));
            }
        }));
        //forward messages 
        socket.on("forward_messages", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                console.log(data);
                yield (0, messagesForward_controller_1.forward_messages)(data, socket, io, users, activeChats, activeGroupChats);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", (error));
            }
        }));
        socket.on("all_groups_of_receiver", (senderId) => __awaiter(void 0, void 0, void 0, function* () {
            try {
            }
            catch (err) {
                throw err;
            }
        }));
        socket.on("current_groups", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const members = yield (0, group_management_controller_1.currentGroups)({ senderId: data.senderId });
                socket.emit("current_groups_members", (members));
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("get_group_last_message_stored", (senderId) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, group_lastMessage_controller_1.allGroupsUserJoined)(senderId, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", (error));
            }
        }));
        socket.on("all_pending_messages", (senderId) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, group_message_controller_1.allPendingMessage)(senderId, socket);
            }
            catch (err) {
                throw err;
            }
        }));
        socket.on("clear_all_pending_messages", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, group_message_controller_1.clearSomePendingMessage)({ _id: data._id, senderId: data.senderId }, socket, io);
            }
            catch (err) {
                throw err;
            }
        }));
    }
    catch (err) {
        const error = err instanceof Error ? err.message : "Unknown Error";
        socket.emit("error_msg", error);
    }
});
exports.groupChat = groupChat;
