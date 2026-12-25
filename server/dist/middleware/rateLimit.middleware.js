"use strict";
//npm install express-rate-limit
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginRateLimiter = exports.registerRateLimiter = void 0;
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
exports.registerRateLimiter = (0, express_rate_limit_1.default)({
    windowMs: 2 * 60 * 1000,
    limit: 20,
    //we can show this to user in real time on frontend how many request are left if we want
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (req, res) => {
        const retryAfter = Math.ceil((req.rateLimit.resetTime.getTime() - Date.now()) / 1000);
        return res.status(429).json({
            success: false,
            message: `Too many request.Try again after ${retryAfter} seconds`,
        });
    },
});
exports.loginRateLimiter = (0, express_rate_limit_1.default)({
    windowMs: 2 * 60 * 1000,
    limit: 10,
    //info
    standardHeaders: "draft-8",
    //this is old format stop 
    legacyHeaders: false,
    handler: (req, res) => {
        const retryAfter = Math.ceil((req.rateLimit.resetTime.getTime() - Date.now()) / 1000);
        return res.status(429).json({
            success: false,
            message: `Too many login attempts. Try again after ${retryAfter} seconds`,
        });
    },
});
