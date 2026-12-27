"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.downloadDocsFile = exports.updatePermission = exports.showAllEditRequest = exports.sendEditRequest = exports.docsLeave = exports.updateDocs = exports.userOpenDocs = exports.AllDocs = exports.updateDoc = exports.deleteDocs = exports.create = void 0;
const docs_model_1 = require("../models/docs.model");
const docs_validator_1 = require("../validators/docs.validator");
const mongoose_1 = __importDefault(require("mongoose"));
const Y = __importStar(require("yjs"));
const liveDocs = {};
const timers = {};
const docEditors = {};
const create = (data, socket, io, users, activeChats) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const parse = docs_validator_1.validateDocs.safeParse(data);
        if (!parse.success) {
            const msg = parse.error.issues[0].message;
            throw new Error(msg);
        }
        const { creatorId, docsName, editPermission, viewPermission } = parse.data;
        const create = yield docs_model_1.docs.create({
            creatorId,
            docsName,
            editPermission,
            viewPermission,
        });
        if (!create) {
            throw new Error("failed to create docs");
        }
        create.editPermission.push(new mongoose_1.default.Types.ObjectId(data.creatorId));
        yield create.save();
        const members = Array.from(new Set([
            ...editPermission.map(e => e.toString()),
            ...viewPermission.map(v => v.toString())
        ])).filter((id) => id.toString() !== create.creatorId.toString());
        // creator ko uski apni list turant mil jaye
        yield (0, exports.AllDocs)({ senderId: data.creatorId }, socket);
        socket.emit("docs_created", { docsId: create._id.toString() });
        // har member ko sirf docs list refresh — chat me koi message nahi jayega
        for (let i = 0; i < members.length; i++) {
            const id = members[i];
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                const allDocs = yield docs_model_1.docs.find({
                    $or: [
                        { editPermission: id },
                        { viewPermission: id },
                    ],
                }).select("-docsData").sort({ createdAt: -1 });
                io.to(receiverSocketId).emit("all_docs", ({ senderId: id, allDocs }));
            }
        }
    }
    catch (err) {
        throw err;
    }
});
exports.create = create;
const deleteDocs = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const d = yield docs_model_1.docs.findById(data.docsId);
        if (!d) {
            throw new Error("docs not found");
        }
        if (d.creatorId.toString() !== data.senderId.toString()) {
            throw new Error("don't have access to delete this docs");
        }
        yield d.deleteOne();
        const members = Array.from(new Set([
            ...d.editPermission.map((e) => e.toString()),
            ...d.viewPermission.map((v) => v.toString())
        ]));
        for (let i = 0; i < members.length; i++) {
            const id = members[i].toString();
            if (id === data.senderId.toString())
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("docs_deleted", ({ docsId: data.docsId, senderId: data.senderId, msg: "This Doc has been deleted by the owner" }));
            }
        }
        socket.emit("docs_deleted", ({ docsId: data.docsId, senderId: data.senderId, msg: "This Doc has been deleted by the owner" }));
    }
    catch (err) {
        throw err;
    }
});
exports.deleteDocs = deleteDocs;
//basically we update the name
const updateDoc = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const d = yield docs_model_1.docs.findById(data.docsId);
        if (!d) {
            throw new Error("docs not found");
        }
        if (d.creatorId.toString() !== data.senderId.toString()) {
            throw new Error("don't have access to update this docs");
        }
        d.docsName = data.name;
        yield d.save();
        const members = Array.from(new Set([
            ...d.editPermission.map((e) => e.toString()),
            ...d.viewPermission.map((v) => v.toString())
        ]));
        for (let i = 0; i < members.length; i++) {
            const id = members[i].toString();
            if (id === data.senderId.toString())
                continue;
            const receiverSocketId = users[id];
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("docs_name_updated", (data));
            }
        }
        socket.emit("docs_name_updated", (data));
    }
    catch (err) {
        throw err;
    }
});
exports.updateDoc = updateDoc;
const AllDocs = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const allDocs = yield docs_model_1.docs.find({
            $or: [
                { editPermission: data.senderId },
                { viewPermission: data.senderId },
            ],
        }).select("-docsData").sort({ createdAt: -1 });
        socket.emit("all_docs", ({ senderId: data.senderId, allDocs }));
    }
    catch (err) {
        throw err;
    }
});
exports.AllDocs = AllDocs;
const userOpenDocs = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const d = yield docs_model_1.docs.findById(data.docsId);
        if (!d) {
            throw new Error("docs not found");
        }
        const canEdit = d.editPermission.some((id) => id.toString() === data.senderId.toString());
        const canView = d.viewPermission.some((id) => id.toString() === data.senderId.toString());
        if (!canEdit && !canView) {
            throw new Error("don't have access to view this document");
        }
        const edit = canEdit ? "have_permission_to_edit" : "don't_have_permission_to_edit";
        socket.emit("docs_open", ({ senderId: data.senderId, docsId: data.docsId, edit }));
        if (!liveDocs[data.docsId]) {
            liveDocs[data.docsId] = new Y.Doc();
            docEditors[data.docsId] = new Set(d.editPermission.map(id => id.toString()));
            if (d.docsData && d.docsData.length > 0) {
                //Y binary ki value y doc ko mill jaaengi
                Y.applyUpdate(liveDocs[data.docsId], new Uint8Array(d.docsData));
            }
        }
        const room = `doc:${data.docsId}`;
        socket.join(room);
        //target this 
        socket.nsp.to(room).emit("docs_online", { docsId: data.docsId, size: ((_a = socket.nsp.adapter.rooms.get(room)) === null || _a === void 0 ? void 0 : _a.size) || 0 });
        //update ko binary format ma karka da raha ha 
        const update = Y.encodeStateAsUpdate(liveDocs[data.docsId]);
        socket.emit("docs_sync", ({
            senderId: data.senderId,
            docsId: data.docsId,
            edit,
            update: Array.from(update)
        }));
    }
    catch (err) {
        throw err;
    }
});
exports.userOpenDocs = userOpenDocs;
const updateDocs = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        if (!((_a = docEditors[data.docsId]) === null || _a === void 0 ? void 0 : _a.has(data.senderId)))
            return;
        const ydoc = liveDocs[data.docsId];
        if (!ydoc)
            return;
        Y.applyUpdate(ydoc, new Uint8Array(data.update));
        socket.to(`doc:${data.docsId}`).emit("docs_update", { docsId: data.docsId, update: data.update, senderId: data.senderId });
        if (!timers[data.docsId]) {
            timers[data.docsId] = setTimeout(() => __awaiter(void 0, void 0, void 0, function* () {
                delete timers[data.docsId];
                try {
                    yield docs_model_1.docs.updateOne({ _id: data.docsId }, { docsData: Buffer.from(Y.encodeStateAsUpdate(ydoc)) });
                }
                catch (err) {
                    console.error(err);
                }
            }), 2000);
        }
    }
    catch (err) {
        console.error(err);
    }
});
exports.updateDocs = updateDocs;
const docsLeave = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const room = `doc:${data.docsId}`;
        //it automatic handles it who leaves the room
        socket.leave(room);
        const size = ((_a = socket.nsp.adapter.rooms.get(room)) === null || _a === void 0 ? void 0 : _a.size) || 0;
        socket.nsp.to(room).emit("docs_online", ({ docsId: data.docsId, size }));
    }
    catch (err) {
        throw err;
    }
});
exports.docsLeave = docsLeave;
const sendEditRequest = (data, socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const d = yield docs_model_1.docs.findById(data.docsId).select("-docsData");
        if (!d) {
            throw new Error("docs not found");
        }
        const alreadyInEdit = d.requestToEdit.some((id) => id.toString() === data.senderId.toString());
        if (alreadyInEdit) {
            throw new Error("request already registered for edit Permission");
        }
        d.requestToEdit.push(new mongoose_1.default.Types.ObjectId(data.senderId));
        yield d.save();
        //we send edit request to receiver also
        //we send to sender because to hide the button request send
        socket.emit("request_registered_for_docs_edit", ({ data, msg: "registered" }));
        const receiverSocketId = users[d.creatorId.toString()];
        if (receiverSocketId) {
            const info = yield d.populate("requestToEdit", "name avatar");
            io.to(receiverSocketId).emit("request_for_edit_permission", ({ data, info }));
        }
    }
    catch (err) {
        throw err;
    }
});
exports.sendEditRequest = sendEditRequest;
//the persons who can view it only now they want to edit the docs
const showAllEditRequest = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const d = yield docs_model_1.docs.findById(data.docsId).select("-docsData");
        if (!d) {
            throw new Error("docs not found");
        }
        if (d.creatorId.toString() !== data.senderId.toString()) {
            throw new Error("don't have access to view the list");
        }
        yield d.populate("requestToEdit", "name avatar");
        socket.emit("allDocsEditRequest", ({ data, d }));
    }
    catch (err) {
        throw err;
    }
});
exports.showAllEditRequest = showAllEditRequest;
const updatePermission = (data, socket, io, users, activeDocs) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const d = yield docs_model_1.docs.findById(data.docsId).select("-docsData");
        if (!d) {
            throw new Error("docs not found");
        }
        if (d.creatorId.toString() !== data.senderId.toString()) {
            throw new Error("don't have access to update permission");
        }
        //first remove it from view and check also if it is not in edit then push it into edit
        d.viewPermission = d.viewPermission.filter((id) => id.toString() !== data.receiverId.toString());
        //check if it is already in edit don't push it again
        const canGivePermission = d.editPermission.some((id) => id.toString() === data.receiverId.toString());
        if (!canGivePermission) {
            d.editPermission.push(new mongoose_1.default.Types.ObjectId(data.receiverId));
        }
        d.requestToEdit = d.requestToEdit.filter((id) => id.toString() !== data.receiverId.toString());
        yield d.save();
        (_a = docEditors[data.docsId]) === null || _a === void 0 ? void 0 : _a.add(data.receiverId);
        const receiverSocketId = users[data.receiverId];
        if (receiverSocketId && activeDocs[data.receiverId] === data.docsId) {
            io.to(receiverSocketId).emit("docs_permission_update", ({ docsId: data.docsId, msg: "can_edit" }));
        }
        //to hide it from creator screen the name of that person from edit request
        socket.emit("creator_update_docs_permission", ({ senderId: data.senderId, receiverId: data.receiverId, docsId: data.docsId }));
    }
    catch (err) {
        throw err;
    }
});
exports.updatePermission = updatePermission;
const downloadDocsFile = (data, socket) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const d = yield docs_model_1.docs.findById(data.docsId);
        if (!d) {
            throw new Error("docs not found");
        }
        const check = d.download.some((id) => id.toString() === data.senderId.toString());
        //only those person who are in edit and view can download this file
        const isMember = d.editPermission.some((id) => id.toString() === data.senderId.toString()) ||
            d.viewPermission.some((id) => id.toString() === data.senderId.toString());
        if (!isMember) {
            throw new Error("don't have access to download this file");
        }
        if (!check) {
            d.download.push(new mongoose_1.default.Types.ObjectId(data.senderId));
            yield d.save();
        }
        const length = d.download.length;
        const room = `doc:${data.docsId}`;
        socket.nsp.to(room).emit("total_docs_downloads", ({ docsId: data.docsId, downloadsCounts: length }));
    }
    catch (err) {
        throw err;
    }
});
exports.downloadDocsFile = downloadDocsFile;
