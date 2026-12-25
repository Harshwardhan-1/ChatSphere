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
exports.createLiveKitToken = void 0;
const livekit_server_sdk_1 = require("livekit-server-sdk");
const env_config_1 = require("../configs/env.config");
const env_config_2 = require("../configs/env.config");
const createLiveKitToken = (userId, roomName) => __awaiter(void 0, void 0, void 0, function* () {
    const token = new livekit_server_sdk_1.AccessToken(env_config_1.LIVEKIT_API_KEY, env_config_2.LIVEKIT_API_SECRET, { identity: userId, });
    token.addGrant({
        roomJoin: true,
        room: roomName,
        canPublish: true,
        canSubscribe: true,
    });
    return yield token.toJwt();
});
exports.createLiveKitToken = createLiveKitToken;
