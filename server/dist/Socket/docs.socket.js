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
exports.docsSocket = void 0;
const docs_controller_1 = require("../controllers/docs.controller");
const docsSocket = (socket, io, users, activeChats, activeDocs) => {
    const safe = (fn) => (data) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield fn(data);
        }
        catch (err) {
            socket.emit("docs_error", err instanceof Error ? err.message : "Unknown Error");
        }
    });
    socket.on("create_docs", safe((data) => (0, docs_controller_1.create)(data, socket, io, users, activeChats)));
    socket.on("get_all_docs", safe((data) => (0, docs_controller_1.AllDocs)(data, socket)));
    socket.on("active_docs", (data) => {
        activeDocs[data.senderId] = data.docsId;
    });
    socket.on("not_active_docs", safe((data) => __awaiter(void 0, void 0, void 0, function* () {
        if (activeDocs[data.senderId] === data.docsId)
            delete activeDocs[data.senderId];
        yield (0, docs_controller_1.docsLeave)(data, socket);
    })));
    socket.on("user_open_docs", safe((data) => (0, docs_controller_1.userOpenDocs)(data, socket)));
    socket.on("update_docs", safe((data) => (0, docs_controller_1.updateDocs)(data, socket)));
    socket.on("send_edit_request", safe((data) => (0, docs_controller_1.sendEditRequest)(data, socket, io, users)));
    socket.on("show_all_edit_request", safe((data) => (0, docs_controller_1.showAllEditRequest)(data, socket)));
    socket.on("update_docs_permission", safe((data) => (0, docs_controller_1.updatePermission)(data, socket, io, users, activeDocs)));
    socket.on("delete_docs", (data) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield (0, docs_controller_1.deleteDocs)(data, socket, io, users);
        }
        catch (err) {
            const error = err instanceof Error ? err.message : "Unknown Error";
            socket.emit("docs_error", (error));
        }
    }));
    socket.on("update_docs_name", (data) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield (0, docs_controller_1.updateDoc)(data, socket, io, users);
        }
        catch (err) {
            const error = err instanceof Error ? err.message : "Unknown Error";
            socket.emit("docs_error", (error));
        }
    }));
    socket.on("download_docs_file", safe((data) => (0, docs_controller_1.downloadDocsFile)(data, socket)));
    socket.on("disconnecting", () => {
        var _a;
        for (const room of socket.rooms) {
            if (room.startsWith("doc:")) {
                const size = (((_a = socket.nsp.adapter.rooms.get(room)) === null || _a === void 0 ? void 0 : _a.size) || 1) - 1; // khud ko hatao
                socket.to(room).emit("docs_online", { docsId: room.slice(4), size });
            }
        }
    });
};
exports.docsSocket = docsSocket;
