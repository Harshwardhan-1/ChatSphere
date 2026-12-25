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
exports.promptSocket = void 0;
const ai_chat_controller_1 = require("../controllers/ai.chat.controller");
const getError = (err) => (err instanceof Error ? err.message : "Unknown Error");
const promptSocket = (socket, io, users) => __awaiter(void 0, void 0, void 0, function* () {
    const handle = (event, fn) => {
        socket.on(event, (data) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                yield fn(data, socket);
            }
            catch (err) {
                socket.emit("prompt_error", getError(err));
            }
        }));
    };
    handle("get_all_chat_list", ai_chat_controller_1.allChatList);
    handle("create_chat_list_msg", ai_chat_controller_1.createChatListMessage);
    handle("get_all_chat_message", ai_chat_controller_1.allMsg);
    handle("create_prompt_msg", ai_chat_controller_1.create);
    handle("delete_prompt_msg", ai_chat_controller_1.deleteMsg);
    handle("delete_chat_list_item", ai_chat_controller_1.deleteChatListItem);
    handle("rename_chat_list_item", ai_chat_controller_1.renameChatListItem);
    handle("prompt_reaction", ai_chat_controller_1.reaction);
});
exports.promptSocket = promptSocket;
