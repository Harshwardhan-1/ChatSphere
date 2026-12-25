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
exports.communitySocket = void 0;
const community_management_controller_1 = require("../controllers/community.management.controller");
const community_message_controller_1 = require("../controllers/community.message.controller");
const communitySocket = (socket, io, communityRecord, users) => {
    try {
        socket.on("create_community", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, community_management_controller_1.createCommunity)(data, socket, io);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("community_error", (error));
            }
        }));
        socket.on("all_user_community", (senderId) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, community_management_controller_1.allUserCommunity)({ senderId }, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("community_error", (error));
            }
        }));
        socket.on("delete_community", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, community_management_controller_1.deleteCommunity)(data, socket, io, communityRecord, users);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("community_error", (error));
            }
        }));
        socket.on("edit_community_name", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, community_management_controller_1.editCommunityName)(data, socket, io, users, communityRecord);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("community_error", (error));
            }
        }));
        socket.on("edit_community_image", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, community_management_controller_1.editCommunityImage)(data, socket, io, users);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("community_error", (error));
            }
        }));
        socket.on("edit_search_radius", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, community_management_controller_1.editSearchRadius)(data, socket, io, users);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("community_error", (error));
            }
        }));
        socket.on("join_community", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, community_management_controller_1.userJoinCommunity)(data, socket, io, users);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("community_error", (error));
            }
        }));
        socket.on("leave_community", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, community_management_controller_1.userLeaveCommunity)(data, socket, io, users, communityRecord);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("community_error", (error));
            }
        }));
        socket.on("community_data", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, community_management_controller_1.communityData)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("community_error", (error));
            }
        }));
        socket.on("show_nearby_communities", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, community_management_controller_1.showNearBy)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("community_error", (error));
            }
        }));
        //messages
        socket.on("community_msg_creation", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, community_message_controller_1.createMsg)(data, socket, io, users, communityRecord);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("community_error", (error));
            }
        }));
        socket.on("delete_community_msg", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, community_message_controller_1.deleteMsg)(data, socket, io, users, communityRecord);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("community_error", (error));
            }
        }));
        socket.on("edit_community_msg", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, community_message_controller_1.updateMsg)(data, socket, io, users, communityRecord);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("community_error", (error));
            }
        }));
        socket.on("all_prev_community_msg", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, community_message_controller_1.showMsg)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("community_error", (error));
            }
        }));
        socket.on("community_reaction", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, community_message_controller_1.handleEmoji)(data, socket, io, users, communityRecord);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("community_error", (error));
            }
        }));
        socket.on("community_group_emoji_request", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, community_message_controller_1.groupEmoji)(data, socket);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("community_error", (error));
            }
        }));
        //community record ko manage karna - kaun kis community ke chat window me active hai
        socket.on("active_community_user", (data) => {
            communityRecord[data.senderId] = data.communityId;
        });
        socket.on("not_active_community_user", (data) => {
            delete communityRecord[data.senderId];
        });
    }
    catch (err) {
        const error = err instanceof Error ? err.message : "Unknown Error";
        socket.emit("community_error", (error));
    }
};
exports.communitySocket = communitySocket;
