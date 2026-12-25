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
exports.getAllViewed = exports.viewed = exports.allMsg = exports.parentReply = exports.docsReaction = exports.toggleLike = exports.updateMsg = exports.deleteMsg = exports.createDocsMsg = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const docs_model_1 = require("../models/docs.model");
const docs_message_model_1 = require("../models/docs.message.model");
const createDocsMsg = (data, socket, io, users, activeDocs) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const d = yield docs_model_1.docs.findById(data.docsId);
        if (!d) {
            throw new Error("docs not found");
        }
        //we check if it is the member or not
        const isMember = d.editPermission.some((id) => id.toString() === data.senderId.toString()) ||
            d.viewPermission.some((id) => id.toString() === data.senderId.toString());
        if (!isMember) {
            throw new Error("don't have access to send message in this doc's chat");
        }
        const create = yield docs_message_model_1.docsMessage.create({
            docsId: data.docsId,
            senderId: data.senderId,
            message: data.message,
        });
        if (!create) {
            throw new Error("failed to create Msg");
        }
        create.viewedBy.push(new mongoose_1.default.Types.ObjectId(data.senderId));
        const members = Array.from(new Set([
            ...d.editPermission.map((id) => id.toString()),
            ...d.viewPermission.map((id) => id.toString())
        ]));
        for (let i = 0; i < members.length; i++) {
            const id = members[i].toString();
            if (id === data.senderId)
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId && activeDocs[id] === data.docsId) {
                io.to(receiverSocketId).emit("docs_message", ({ data, create }));
            }
        }
        yield create.save();
        socket.emit("docs_message", ({ data, create }));
    }
    catch (err) {
        throw err;
    }
});
exports.createDocsMsg = createDocsMsg;
const deleteMsg = (data, socket, io, users, activeDocs) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [d, msg] = yield Promise.all([
            docs_model_1.docs.findById(data.docsId),
            docs_message_model_1.docsMessage.findById(data.msgId)
        ]);
        if (!d) {
            throw new Error("docs not found");
        }
        if (!msg) {
            throw new Error("msg not found");
        }
        if (msg.senderId.toString() !== data.senderId.toString()) {
            throw new Error("don't have access to delete this msg");
        }
        msg.message = "This Message Is Deleted";
        yield msg.save();
        const members = Array.from(new Set([
            ...d.editPermission.map((id) => id.toString()),
            ...d.viewPermission.map((id) => id.toString())
        ]));
        for (let i = 0; i < members.length; i++) {
            const id = members[i].toString();
            if (id === data.senderId)
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId && activeDocs[id] === data.docsId) {
                io.to(receiverSocketId).emit("docs_message_deleted", ({ docsId: data.docsId, msgId: data.msgId, msg: msg.message }));
            }
        }
        socket.emit("docs_message_deleted", ({ docsId: data.docsId, msgId: data.msgId, msg: msg.message }));
    }
    catch (err) {
        throw err;
    }
});
exports.deleteMsg = deleteMsg;
const updateMsg = (data, socket, io, users, activeDocs) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [d, msg] = yield Promise.all([
            docs_model_1.docs.findById(data.docsId),
            docs_message_model_1.docsMessage.findById(data.msgId)
        ]);
        if (!d) {
            throw new Error('docs not found');
        }
        if (!msg) {
            throw new Error("msg not found");
        }
        if (msg.senderId.toString() !== data.senderId.toString()) {
            throw new Error("don't have access to update this msg");
        }
        msg.message = data.message;
        yield msg.save();
        const members = Array.from(new Set([
            ...d.editPermission.map((id) => id.toString()),
            ...d.viewPermission.map((id) => id.toString())
        ]));
        for (let i = 0; i < members.length; i++) {
            const id = members[i].toString();
            const receiverSocketId = users[id];
            if (id === data.senderId.toString())
                continue;
            if (receiverSocketId && activeDocs[id] === data.docsId) {
                io.to(receiverSocketId).emit("docs_message_updated", (data));
            }
        }
        socket.emit("docs_message_updated", (data));
    }
    catch (err) {
        throw err;
    }
});
exports.updateMsg = updateMsg;
const toggleLike = (data, socket, io, users, activeDocs) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [d, msg] = yield Promise.all([
            docs_model_1.docs.findById(data.docsId),
            docs_message_model_1.docsMessage.findById(data.msgId),
        ]);
        if (!d) {
            throw new Error("docs not found");
        }
        if (!msg) {
            throw new Error("msg not found");
        }
        const alreadyLike = msg.toggleLike.some((id) => id.toString() === data.senderId.toString());
        if (alreadyLike) {
            msg.toggleLike = msg.toggleLike.filter((id) => id.toString() !== data.senderId.toString());
        }
        else {
            msg.toggleLike.push(new mongoose_1.default.Types.ObjectId(data.senderId));
        }
        yield msg.save();
        const length = msg.toggleLike.length;
        const members = Array.from(new Set([
            ...d.editPermission.map((id) => id.toString()),
            ...d.viewPermission.map((id) => id.toString())
        ]));
        for (let i = 0; i < members.length; i++) {
            const id = members[i].toString();
            const receiverSocketId = users[id];
            if (id === data.senderId.toString())
                continue;
            if (receiverSocketId && activeDocs[id] === data.docsId) {
                io.to(receiverSocketId).emit("toggle_docs_msg", ({ data, length }));
            }
        }
        socket.emit("toggle_docs_msg", ({ data, length }));
    }
    catch (err) {
        throw err;
    }
});
exports.toggleLike = toggleLike;
const docsReaction = (data, socket, io, users, activeDocs) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [d, msg] = yield Promise.all([
            docs_model_1.docs.findById(data.docsId),
            docs_message_model_1.docsMessage.findById(data.msgId),
        ]);
        if (!d) {
            throw new Error("docs not found");
        }
        if (!msg) {
            throw new Error("msg not found");
        }
        const checkReaction = msg.reaction.find((id) => id.userId.toString() === data.senderId.toString());
        if (checkReaction) {
            if (checkReaction.emoji === data.emoji) {
                msg.reaction = msg.reaction.filter((id) => id._id.toString() !== checkReaction._id.toString());
            }
            else {
                checkReaction.emoji = data.emoji;
            }
        }
        else {
            const id = new mongoose_1.default.Types.ObjectId(data.senderId);
            msg.reaction.push({ userId: id, emoji: data.emoji });
        }
        yield msg.save();
        const members = Array.from(new Set([
            ...d.editPermission.map((id) => id.toString()),
            ...d.viewPermission.map((id) => id.toString())
        ]));
        for (let i = 0; i < members.length; i++) {
            const id = members[i].toString();
            const receiverSocketId = users[id];
            if (id === data.senderId.toString())
                continue;
            if (receiverSocketId && activeDocs[id] === data.docsId) {
                io.to(receiverSocketId).emit("docs_msg_reaction", ({ data, msg }));
            }
        }
        socket.emit("docs_msg_reaction", ({ data, msg }));
    }
    catch (err) {
        throw err;
    }
});
exports.docsReaction = docsReaction;
//we will not show user option at frontend to reply on this 
//if it is deleted or mark this message is deleted
const parentReply = (data, socket, io, users, activeDocs) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const d = yield docs_model_1.docs.findById(data.docsId);
        if (!d) {
            throw new Error("docs not found");
        }
        const create = yield docs_message_model_1.docsMessage.create({
            docsId: data.docsId,
            senderId: data.senderId,
            message: data.message,
            reply: [
                {
                    parentId: data.parentData.parentId,
                    senderId: data.senderId,
                    message: data.message,
                },
            ],
        });
        if (!create) {
            throw new Error("failed to create message");
        }
        const members = Array.from(new Set([
            ...d.editPermission.map((id) => id.toString()),
            ...d.viewPermission.map((id) => id.toString())
        ]));
        for (let i = 0; i < members.length; i++) {
            const id = members[i].toString();
            if (id === data.senderId.toString())
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId && activeDocs[id] === data.docsId) {
                io.to(receiverSocketId).emit("docs_parent_reply", ({ data, create }));
            }
        }
        socket.emit("docs_parent_reply", ({ data, create }));
    }
    catch (err) {
        throw err;
    }
});
exports.parentReply = parentReply;
const allMsg = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const d = yield docs_model_1.docs.findById(data.docsId);
        if (!d) {
            throw new Error("docs not found");
        }
        const msg = yield docs_message_model_1.docsMessage.find({ docsId: data.docsId }).sort({ createdAt: 1 });
        socket.emit("all_docs_message", ({ docsId: data.docsId, msg }));
    }
    catch (err) {
        throw err;
    }
});
exports.allMsg = allMsg;
const viewed = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const d = yield docs_model_1.docs.findById(data.docsId);
        if (!d) {
            throw new Error("docs not found");
        }
        const msg = yield docs_message_model_1.docsMessage.find({ docsId: data.docsId });
        for (let i = 0; i < msg.length; i++) {
            const check = msg[i].viewedBy.some((id) => id.toString() === data.senderId.toString());
            if (!check) {
                msg[i].viewedBy.push(new mongoose_1.default.Types.ObjectId(data.senderId));
                yield msg[i].save();
            }
        }
    }
    catch (err) {
        throw err;
    }
});
exports.viewed = viewed;
const getAllViewed = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [d, msg] = yield Promise.all([
            docs_model_1.docs.findById(data.docsId),
            docs_message_model_1.docsMessage.findById(data.msgId)
        ]);
        if (!d) {
            throw new Error("docs not found");
        }
        if (!msg) {
            throw new Error("message not found");
        }
        if (msg.senderId.toString() !== data.senderId.toString()) {
            throw new Error("msg not found");
        }
        yield msg.populate("viewedBy", "name avatar");
        socket.emit("docs_viewedBy_data", (msg));
    }
    catch (err) {
        throw err;
    }
});
exports.getAllViewed = getAllViewed;
