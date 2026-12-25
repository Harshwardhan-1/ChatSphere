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
exports.uploadStoryInformation = exports.markAsViewed = exports.checkMark = exports.showAllStories = exports.allStoriesOfParticularUser = exports.showAllReplies = exports.toggleLikeOnReply = exports.deleteReply = exports.addReply = exports.viewedBy = exports.toggleLike = exports.deleteStory = exports.createStory = void 0;
const stories_model_1 = require("../models/stories.model");
const mongoose_1 = __importDefault(require("mongoose"));
const createStory = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const exp = new Date(Date.now() + 24 * 60 * 60 * 1000);
        const id = new mongoose_1.default.Types.ObjectId(data.senderId);
        const create = yield stories_model_1.stories.create({
            senderId: data.senderId,
            storyLink: data.link,
            message: data.message,
            storyType: data.storyType,
            createdBy: id,
            expiresAt: exp,
        });
        if (!create) {
            throw new Error("failed to create statis");
        }
        return create;
    }
    catch (err) {
        throw err;
    }
});
exports.createStory = createStory;
const deleteStory = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findStory = yield stories_model_1.stories.findById(data._id);
        if (!findStory) {
            throw new Error("status not found or deleted");
        }
        if (findStory.senderId !== data.senderId) {
            throw new Error("you don't have access to delete this story");
        }
        const now = Date.now();
        if (findStory.expiresAt.getTime() < now) {
            throw new Error("story is already deleted or not found");
        }
        yield findStory.deleteOne();
    }
    catch (err) {
        throw err;
    }
});
exports.deleteStory = deleteStory;
const toggleLike = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findStory = yield stories_model_1.stories.findById(data._id);
        if (!findStory) {
            throw new Error("status not found");
        }
        const now = Date.now();
        if (findStory.expiresAt.getTime() < now) {
            throw new Error("status not available");
        }
        const alreadyLike = findStory.likes.some((id) => id.toString() === data.senderId.toString());
        if (alreadyLike) {
            findStory.likes = findStory.likes.filter((id) => id.toString() !== data.senderId.toString());
        }
        else {
            const id = new mongoose_1.default.Types.ObjectId(data.senderId);
            findStory.likes.push(id);
        }
        yield findStory.save();
        const totalLikes = findStory.likes.length;
        return { findStory, totalLikes };
    }
    catch (err) {
        throw err;
    }
});
exports.toggleLike = toggleLike;
const viewedBy = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findStory = yield stories_model_1.stories.findById(data._id).populate("viewedBy", "name avatar");
        if (!findStory) {
            throw new Error("status not found");
        }
        if (findStory.senderId !== data.senderId) {
            throw new Error("you don't have permission to view this");
        }
        if (findStory.expiresAt.getTime() < Date.now()) {
            throw new Error("story no longer exist");
        }
        return findStory.viewedBy;
    }
    catch (err) {
        throw err;
    }
});
exports.viewedBy = viewedBy;
const addReply = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findStory = yield stories_model_1.stories.findById(data._id);
        if (!findStory) {
            throw new Error("status not found");
        }
        if (findStory.expiresAt.getTime() < Date.now()) {
            throw new Error("cannot reply to this story as it is no longer available");
        }
        const id = new mongoose_1.default.Types.ObjectId(data.senderId);
        if (!data.parentId) {
            findStory.replyBy.push({ userId: id, message: data.message, replyTo: null, likes: [] });
        }
        else {
            const parentReply = findStory.replyBy.find((reply) => { var _a, _b; return ((_a = reply._id) === null || _a === void 0 ? void 0 : _a.toString()) === ((_b = data.parentId) === null || _b === void 0 ? void 0 : _b.toString()); });
            if (!parentReply) {
                throw new Error("reply not exist or story unavailable");
            }
            findStory.replyBy.push({
                userId: id,
                message: data.message,
                replyTo: parentReply._id,
                likes: [],
            });
        }
        yield findStory.save();
        yield findStory.populate("replyBy.userId", "name avatar");
        return findStory.replyBy;
    }
    catch (err) {
        throw err;
    }
});
exports.addReply = addReply;
const deleteReply = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        //_id is the story id
        const findStory = yield stories_model_1.stories.findById(data._id);
        if (!findStory) {
            throw new Error("status not found");
        }
        if (findStory.expiresAt.getTime() < Date.now()) {
            throw new Error("status not availbale");
        }
        const findReplyId = findStory.replyBy.find((reply) => (reply === null || reply === void 0 ? void 0 : reply._id.toString()) === data.replyId.toString());
        if (!findReplyId || findReplyId.userId.toString() !== data.senderId.toString()) {
            throw new Error("reply not found or you dont have access to delete this reply");
        }
        findStory.replyBy = findStory.replyBy.filter((reply) => (reply === null || reply === void 0 ? void 0 : reply._id.toString()) !== data.replyId.toString());
        yield findStory.save();
        yield findStory.populate("replyBy.userId", "name avatar");
        return findStory.replyBy;
    }
    catch (err) {
        throw err;
    }
});
exports.deleteReply = deleteReply;
const toggleLikeOnReply = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const story = yield stories_model_1.stories.findById(data._id);
        if (!story) {
            throw new Error("status not available");
        }
        if (story.expiresAt.getTime() < Date.now()) {
            throw new Error("status not available or it has been deleted");
        }
        const checkReplyExist = story.replyBy.find((reply) => reply._id.toString() === data.replyId.toString());
        if (!checkReplyExist) {
            throw new Error("reply not found");
        }
        const checkAlreadyLike = checkReplyExist.likes.some((id) => id.toString() === data.senderId.toString());
        if (checkAlreadyLike) {
            checkReplyExist.likes = checkReplyExist.likes.filter((id) => id.toString() !== data.senderId.toString());
        }
        else {
            const id = new mongoose_1.default.Types.ObjectId(data.senderId);
            checkReplyExist.likes.push(id);
        }
        yield story.save();
        yield story.populate("replyBy.userId", "name avatar");
        return { replyBy: story.replyBy, likes: checkReplyExist.likes.length };
    }
    catch (err) {
        throw err;
    }
});
exports.toggleLikeOnReply = toggleLikeOnReply;
const showAllReplies = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findStory = yield stories_model_1.stories.findById(data._id).populate("replyBy.userId", "name avatar");
        if (!findStory) {
            throw new Error("story not found");
        }
        if (findStory.expiresAt.getTime() < Date.now()) {
            throw new Error("story is deleted");
        }
        return findStory.replyBy;
    }
    catch (err) {
        throw err;
    }
});
exports.showAllReplies = showAllReplies;
//all stories of particular user
const allStoriesOfParticularUser = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!data.receiverId) {
            throw new Error("receiverId is missing");
        }
        const findAllStory = yield stories_model_1.stories.find({ senderId: data.receiverId, expiresAt: { $gt: new Date() } })
            .populate("createdBy", "name avatar").sort({ createdAt: 1 });
        if (findAllStory.length === 0) {
            return;
        }
        return findAllStory;
    }
    catch (err) {
        throw err;
    }
});
exports.allStoriesOfParticularUser = allStoriesOfParticularUser;
const showAllStories = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const status = yield stories_model_1.stories.find({ expiresAt: { $gt: new Date() } })
            .populate("createdBy", "name avatar")
            .sort({ createdAt: -1 });
        if (status.length === 0) {
            return;
        }
        return status;
    }
    catch (err) {
        throw err;
    }
});
exports.showAllStories = showAllStories;
//here we will show check what to mark green and white circle on the stories
//id is story id
const checkMark = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const status = yield stories_model_1.stories.findById(data._id);
        if (!status) {
            return;
        }
        if (status.expiresAt.getTime() < Date.now()) {
            return;
        }
        const check = status.viewedBy.some((id) => id.toString() === data.senderId.toString());
        if (check) {
            return { senderId: data.senderId, viewed: "viewed" };
        }
        else {
            return { senderId: data.senderId, viewed: "not viewed" };
        }
    }
    catch (err) {
        throw err;
    }
});
exports.checkMark = checkMark;
const markAsViewed = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findStory = yield stories_model_1.stories.findById(data._id);
        if (!findStory) {
            throw new Error("status not found");
        }
        if (findStory.expiresAt.getTime() < Date.now()) {
            throw new Error("story no longer available");
        }
        if (findStory.senderId === data.senderId) {
            return findStory;
        }
        const alreadyViewed = findStory.viewedBy.some((id) => id.toString() === data.senderId.toString());
        if (!alreadyViewed) {
            const id = new mongoose_1.default.Types.ObjectId(data.senderId);
            findStory.viewedBy.push(id);
            yield findStory.save();
        }
        return findStory;
    }
    catch (err) {
        throw err;
    }
});
exports.markAsViewed = markAsViewed;
const uploadStoryInformation = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const file = req === null || req === void 0 ? void 0 : req.file;
        if (!file) {
            return res.status(400).json({
                success: false,
                message: "file not found",
            });
        }
        const storyType = file.mimetype.startsWith("video/")
            ? "video"
            : "image";
        return res.status(200).json({
            success: true,
            message: "file uploaded successfully",
            data: {
                path: `/uploads/${file.filename}`,
                mimetype: file.mimetype,
                filename: file.filename,
                originalname: file.originalname,
                storyType,
                sizeInKb: (file.size / 1024).toFixed(2),
                sizeInMb: (file.size / (1024 * 1024)).toFixed(2),
            },
        });
    }
    catch (err) {
        next(err);
    }
});
exports.uploadStoryInformation = uploadStoryInformation;
