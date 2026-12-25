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
exports.prev_mark_notification = exports.changeNotificationSetting = void 0;
const mute_notification_model_1 = require("../models/mute.notification.model");
const durationtoMs_1 = require("../helper/durationtoMs");
const changeNotificationSetting = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findUser = yield mute_notification_model_1.notification.findOne({ senderId: data.senderId, receiverId: data.receiverId });
        const mutedUntil = (0, durationtoMs_1.getMuteExpiry)(data.duration);
        if (findUser) {
            findUser.duration = data.duration;
            findUser.mutedUntil = mutedUntil;
            yield findUser.save();
            return;
        }
        const create = yield mute_notification_model_1.notification.create({
            senderId: data.senderId,
            receiverId: data.receiverId,
            duration: data.duration,
            mutedUntil,
        });
        if (!create) {
            throw new Error("failed to save your prefrence for notification");
        }
    }
    catch (err) {
        throw new Error("failed to save notification");
    }
});
exports.changeNotificationSetting = changeNotificationSetting;
const prev_mark_notification = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const findDuration = yield mute_notification_model_1.notification.findOne({
            senderId: data.senderId,
            receiverId: data.receiverId,
        });
        if (findDuration) {
            const now = Date.now();
            if (findDuration.mutedUntil != null) {
                if (now >= findDuration.mutedUntil.getTime()) {
                    findDuration.duration = "off";
                    findDuration.mutedUntil = null;
                }
            }
            yield findDuration.save();
            return findDuration.duration;
        }
    }
    catch (err) {
        throw new Error("failed to get previous marked notification");
    }
});
exports.prev_mark_notification = prev_mark_notification;
