"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.JWT_REFRESH_SECRET = exports.GROQ_API_KEY = exports.GOOGLE_CLIENT_SECRET = exports.GOOGLE_CLIENT_ID = exports.LIVEKIT_API_SECRET = exports.LIVEKIT_API_KEY = exports.LIVEKIT_URL = exports.JWT_EXPIRES_IN = exports.PORT = exports.NODE_ENV = exports.SALT_ROUND = exports.JWT_SECRET = exports.FRONTEND_URL = exports.MONGO_URI = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config({ path: `.env.${process.env.NODE_ENV || 'development'}.local` });
_a = process.env, exports.MONGO_URI = _a.MONGO_URI, exports.FRONTEND_URL = _a.FRONTEND_URL, exports.JWT_SECRET = _a.JWT_SECRET, exports.SALT_ROUND = _a.SALT_ROUND, exports.NODE_ENV = _a.NODE_ENV, exports.PORT = _a.PORT, exports.JWT_EXPIRES_IN = _a.JWT_EXPIRES_IN, exports.LIVEKIT_URL = _a.LIVEKIT_URL, exports.LIVEKIT_API_KEY = _a.LIVEKIT_API_KEY, exports.LIVEKIT_API_SECRET = _a.LIVEKIT_API_SECRET, exports.GOOGLE_CLIENT_ID = _a.GOOGLE_CLIENT_ID, exports.GOOGLE_CLIENT_SECRET = _a.GOOGLE_CLIENT_SECRET, exports.GROQ_API_KEY = _a.GROQ_API_KEY, exports.JWT_REFRESH_SECRET = _a.JWT_REFRESH_SECRET;
