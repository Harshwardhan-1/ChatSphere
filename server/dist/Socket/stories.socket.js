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
exports.stories = void 0;
const stories_controller_1 = require("../controllers/stories.controller");
const stories = (socket, users, io) => {
    try {
        socket.on("all_stories", () => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const data = yield (0, stories_controller_1.showAllStories)();
                socket.emit("all_stories_data", data || []);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("create_story", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const newStory = yield (0, stories_controller_1.createStory)(data);
                io.emit("story_created", newStory);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("delete_story", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield (0, stories_controller_1.deleteStory)(data);
                io.emit("story_deleted", { _id: data._id });
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("view_story", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const updated = yield (0, stories_controller_1.markAsViewed)(data);
                socket.emit("story_view_ack", { _id: data._id, senderId: data.senderId });
                const ownerSocketId = users[updated.senderId];
                if (ownerSocketId) {
                    io.to(ownerSocketId).emit("story_viewed_update", { _id: data._id, viewerId: data.senderId });
                }
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("get_viewed_by", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const viewers = yield (0, stories_controller_1.viewedBy)(data);
                socket.emit("viewed_by_data", { _id: data._id, viewers });
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        // like / unlike a story
        socket.on("toggle_like_story", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const result = yield (0, stories_controller_1.toggleLike)(data);
                io.emit("story_like_updated", {
                    _id: data._id,
                    likes: result.findStory.likes,
                    totalLikes: result.totalLikes,
                });
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("add_story_reply", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const replyBy = yield (0, stories_controller_1.addReply)(data);
                io.emit("story_reply_added", { _id: data._id, replyBy });
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("delete_story_reply", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const replyBy = yield (0, stories_controller_1.deleteReply)(data);
                io.emit("story_reply_deleted", { _id: data._id, replyBy });
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("toggle_like_reply", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const result = yield (0, stories_controller_1.toggleLikeOnReply)(data);
                io.emit("story_reply_like_updated", {
                    _id: data._id,
                    replyId: data.replyId,
                    replyBy: result.replyBy,
                });
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("get_story_replies", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const replyBy = yield (0, stories_controller_1.showAllReplies)(data);
                socket.emit("story_replies_data", { _id: data._id, replyBy });
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("check_story_mark", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const result = yield (0, stories_controller_1.checkMark)(data);
                socket.emit("story_mark_data", result);
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
        socket.on("get_user_stories", (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const userStories = yield (0, stories_controller_1.allStoriesOfParticularUser)(data);
                socket.emit("user_stories_data", { receiverId: data.receiverId, stories: userStories || [] });
            }
            catch (err) {
                const error = err instanceof Error ? err.message : "Unknown Error";
                socket.emit("error_msg", error);
            }
        }));
    }
    catch (err) {
        const error = err instanceof Error ? err.message : "Unknown Error";
        socket.emit("error_msg", error);
    }
};
exports.stories = stories;
