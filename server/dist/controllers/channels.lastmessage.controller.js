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
exports.channel_last_message_edit = exports.update_last_message_delete = exports.storeLastMessage = void 0;
const channel_lastmessage_model_1 = require("../models/channel.lastmessage.model");
const mongoose_1 = __importDefault(require("mongoose"));
const channels_message_model_1 = require("../models/channels.message.model");
const storeLastMessage = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lastMsg = yield channel_lastmessage_model_1.channelLastMessage.findOne({ channelId: data.channelId });
        if (lastMsg) {
            lastMsg.channelId = new mongoose_1.default.Types.ObjectId(data.channelId);
            lastMsg.senderId = new mongoose_1.default.Types.ObjectId(data.senderId),
                lastMsg.msgId = data.msgId,
                lastMsg.message = data.message;
            lastMsg.messageType = data.messageType;
            lastMsg.orignalname = data === null || data === void 0 ? void 0 : data.orignalname;
            lastMsg.mimetype = data === null || data === void 0 ? void 0 : data.mimetype;
            yield lastMsg.save();
            return lastMsg;
        }
        else {
            const create = yield channel_lastmessage_model_1.channelLastMessage.create({
                channelId: data.channelId,
                senderId: data.senderId,
                msgId: data.msgId,
                message: data.message,
                messageType: data.messageType,
                orignalname: data === null || data === void 0 ? void 0 : data.orignalname,
                mimetype: data === null || data === void 0 ? void 0 : data.mimetype,
            });
            if (!create) {
                throw new Error("failed to create last message");
            }
            return create;
        }
    }
    catch (err) {
        throw err;
    }
});
exports.storeLastMessage = storeLastMessage;
//message delet sa pahala delhenga
const update_last_message_delete = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // sabse naya message chahiye, isliye _id descending sort
        const lastMessage = yield channels_message_model_1.channelMessage.findOne({ channelId: data.channelId, messageType: { $nin: ["system"] } }).sort({ _id: -1 });
        const lastMsg = yield channel_lastmessage_model_1.channelLastMessage.findOne({ channelId: data.channelId });
        if (!lastMsg)
            return;
        // koi message bacha hi nahi: record hata do, aur frontend ko khali preview bhejo
        if (!lastMessage) {
            yield lastMsg.deleteOne();
            return { channelId: data.channelId, message: "", messageType: "text", updatedAt: new Date() };
        }
        lastMsg.senderId = lastMessage.senderId;
        lastMsg.msgId = lastMessage._id.toString();
        lastMsg.message = lastMessage.message;
        lastMsg.messageType = lastMessage.messageType;
        lastMsg.orignalname = lastMessage.orignalname;
        lastMsg.mimetype = lastMessage.mimetype;
        yield lastMsg.save();
        return lastMsg;
    }
    catch (err) {
        throw err;
    }
});
exports.update_last_message_delete = update_last_message_delete;
//we will only update chat list in edit if it is the last message of the channel
//other wise we will not update the chatlist
const channel_last_message_edit = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lastMsg = yield channel_lastmessage_model_1.channelLastMessage.findOne({ channelId: data.channelId, messageType: { $nin: ["system"] } });
        if (!lastMsg) {
            return;
        }
        if (lastMsg.msgId.toString() !== data.msgId.toString()) {
            return;
        }
        lastMsg.message = data.message;
        yield lastMsg.save();
        return lastMsg;
    }
    catch (err) {
        throw err;
    }
});
exports.channel_last_message_edit = channel_last_message_edit;
