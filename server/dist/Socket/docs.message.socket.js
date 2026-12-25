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
exports.docsMessageSocket = void 0;
const docs_message_controller_1 = require("../controllers/docs.message.controller");
const docsMessageSocket = (socket, io, users, activeDocs) => {
    const safe = (fn) => (data) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield fn(data);
        }
        catch (err) {
            socket.emit("docs_message_error", err instanceof Error ? err.message : "Unknown Error");
        }
    });
    socket.on("docs_msg_send", safe((data) => (0, docs_message_controller_1.createDocsMsg)(data, socket, io, users, activeDocs)));
    socket.on("docs_msg_delete", safe((data) => (0, docs_message_controller_1.deleteMsg)(data, socket, io, users, activeDocs)));
    socket.on("docs_msg_update", safe((data) => (0, docs_message_controller_1.updateMsg)(data, socket, io, users, activeDocs)));
    socket.on("docs_msg_toggle_like", safe((data) => (0, docs_message_controller_1.toggleLike)(data, socket, io, users, activeDocs)));
    socket.on("docs_msg_react", safe((data) => (0, docs_message_controller_1.docsReaction)(data, socket, io, users, activeDocs)));
    socket.on("docs_msg_reply", safe((data) => (0, docs_message_controller_1.parentReply)(data, socket, io, users, activeDocs)));
    socket.on("docs_msg_get_all", safe((data) => (0, docs_message_controller_1.allMsg)(data, socket)));
    socket.on("docs_msg_mark_viewed", safe((data) => (0, docs_message_controller_1.viewed)(data)));
    socket.on("docs_msg_get_viewed_by", safe((data) => (0, docs_message_controller_1.getAllViewed)(data, socket)));
};
exports.docsMessageSocket = docsMessageSocket;
