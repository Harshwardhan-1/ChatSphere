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
exports.channelsSocket = void 0;
const channels_management_controller_1 = require("../controllers/channels.management.controller");
const channels_message_controller_1 = require("../controllers/channels.message.controller");
const channels_message_controller_2 = require("../controllers/channels.message.controller");
const channels_message_controller_3 = require("../controllers/channels.message.controller");
const channels_message_controller_4 = require("../controllers/channels.message.controller");
const channels_message_controller_5 = require("../controllers/channels.message.controller");
const channels_message_controller_6 = require("../controllers/channels.message.controller");
const channels_management_controller_2 = require("../controllers/channels.management.controller");
const channelsSocket = (socket, io, users, activeChats, activeChannels) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        socket.on('create_channel', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_management_controller_1.create_channel)(data, socket, io, users);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channels_error', error);
            }
        }));
        socket.on('delete_channel', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_management_controller_1.deleteChannel)(data, socket, io, users);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channels_error', error);
            }
        }));
        socket.on('random_channels', (senderId) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_management_controller_1.showRandomChannels)({ senderId }, socket, io, users);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channels_error', error);
            }
        }));
        socket.on('all_user_channel', (senderId) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_management_controller_1.allUserChannel)({ senderId }, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channels_error', error);
            }
        }));
        socket.on('toggle_channel_follow', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_management_controller_1.toggleFollow)(data, socket, io, users);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channels_error', error);
            }
        }));
        socket.on('hide_channel', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_management_controller_1.hideFromUserScreen)(data, socket, io, users);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channels_error', error);
            }
        }));
        socket.on('category_data', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_management_controller_1.categoryData)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channels_error', error);
            }
        }));
        socket.on('can_send_message', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_management_controller_1.canSendMessage)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        //messages
        socket.on('all_prev_msg', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_message_controller_1.allPrevMessage)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        socket.on('channel_msg_creation', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_message_controller_1.createMsg)(data, socket, io, users, activeChannels);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        socket.on('delete_channel_msg_permanently', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_message_controller_1.deleteMsg)(data, socket, io, users);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        socket.on('delete_channel_msg_from_me', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_message_controller_1.delete_msg_from_me)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        socket.on('edit_channel_msg', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_message_controller_1.msgEditted)(data, socket, io, users);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        socket.on('get_channel_last_message_stored', (senderId) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_message_controller_3.getAllChannelLastMessageStored)({ senderId }, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        // pehli baar mount hote hi sab followed channels ka pending count bhejna
        socket.on('all_pending_channel_messages', (senderId) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_message_controller_4.allPendingChannelMessage)({ senderId }, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        // user ne channel chat khola - uska count zero karna hai (seenBy mark + fresh counts bhejna)
        socket.on('user_open_channel_chat', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_message_controller_5.userOpenChannelPage)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        socket.on('channel_reaction', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_message_controller_6.reaction)(data, socket, io, users, activeChannels);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        socket.on('_isFollowing', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_message_controller_1.checkFollowing)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        socket.on('update_channel_followers_list', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_message_controller_1.updateFollowersCount)(data, socket, io, users);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        //channel profile
        //now channel profile data to show to user in real time
        socket.on('channel_profile_info', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_management_controller_1.profileInfo)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        socket.on('mute_notification_info', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_management_controller_1.muteNotification)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        socket.on('mute_toggle', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_management_controller_1.MuteToggle)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        socket.on('edit_channel_description', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_management_controller_2.channelDescription)(data, socket, io, users);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        socket.on('edit_channel_profile_pic', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_management_controller_1.updateChannelProfilePic)(data, socket, io, users);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        socket.on('edit_channel_name', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_management_controller_1.editChannelName)(data, socket, io, users);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        //media links docs
        socket.on('all_channel_media', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_management_controller_1.allMedia)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        socket.on('all_channel_docs', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_management_controller_1.channelDocs)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        socket.on('all_channel_links', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_management_controller_1.channelLinks)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : 'Unknown Error';
                socket.emit('channel_error', error);
            }
        }));
        socket.on('create_channel_poll', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_message_controller_2.createChannelPole)(data, socket, io, users, activeChannels);
            }
            catch (err) {
                socket.emit('channel_error', err instanceof Error ? err.message : 'Unknown Error');
            }
        }));
        socket.on('get_channel_poll', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_message_controller_2.getChannelPoll)(data, socket);
            }
            catch (err) {
                socket.emit('channel_error', err instanceof Error ? err.message : 'Unknown Error');
            }
        }));
        socket.on('channel_poll_toggle', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_message_controller_2.toggleLike)(data, socket, io, users, activeChannels);
            }
            catch (err) {
                socket.emit('channel_error', err instanceof Error ? err.message : 'Unknown Error');
            }
        }));
        socket.on('channel_poll_toggle_multiple', (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, channels_message_controller_2.toggleLikeMultiple)(data, socket, io, users, activeChannels);
            }
            catch (err) {
                socket.emit('channel_error', err instanceof Error ? err.message : 'Unknown Error');
            }
        }));
    }
    catch (err) {
        throw err;
    }
});
exports.channelsSocket = channelsSocket;
