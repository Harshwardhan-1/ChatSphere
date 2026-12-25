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
const app_1 = __importDefault(require("./app"));
const env_config_1 = require("./configs/env.config");
const db_1 = require("./configs/db");
const http_1 = __importDefault(require("http"));
const socket_1 = require("./Socket/socket");
const env_config_2 = require("./configs/env.config");
const server = http_1.default.createServer(app_1.default);
(0, socket_1.userChat)(server, env_config_2.FRONTEND_URL);
server.listen(env_config_1.PORT, () => __awaiter(void 0, void 0, void 0, function* () {
    console.log(`server is listening to http://localhost:${env_config_1.PORT}`);
    yield (0, db_1.connectDb)();
}));
