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
exports.isAdminLoggedIn = exports.isUserLoggedIn = void 0;
const env_config_1 = require("../configs/env.config");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const user_model_1 = require("../models/user.model");
const extractToken = (req) => {
    var _a;
    const authHeader = (_a = req.headers) === null || _a === void 0 ? void 0 : _a.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
        //authHeader.substring(7) means remoce first seven of it
        return authHeader.substring(7);
    }
    return null;
};
const isUserLoggedIn = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const token = extractToken(req);
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "token not found",
            });
        }
        //after verificaton it the data that we set in token is easily identifiable by decodeddata
        let decodedData;
        try {
            decodedData = jsonwebtoken_1.default.verify(token, env_config_1.JWT_SECRET);
        }
        catch (jwtErr) {
            return res.status(401).json({
                success: false,
                message: "Access token expired or invalid",
            });
        }
        const user = yield user_model_1.User.findOne({ email: decodedData.email }).select("-password");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "please do a sign up first",
            });
        }
        req.user = user;
        next();
    }
    catch (err) {
        next(err);
    }
});
exports.isUserLoggedIn = isUserLoggedIn;
const isAdminLoggedIn = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const token = extractToken(req);
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "token not found",
            });
        }
        let decodedData;
        try {
            decodedData = jsonwebtoken_1.default.verify(token, env_config_1.JWT_SECRET);
        }
        catch (jwtErr) {
            return res.status(401).json({
                success: false,
                message: "Access token expired or invalid",
            });
        }
        const user = yield user_model_1.User.findOne({ email: decodedData.email }).select("-password");
        if (!user || user.role !== 'ADMIN') {
            return res.status(403).json({
                success: false,
                message: "Access Denied",
            });
        }
        req.user = user;
        next();
    }
    catch (err) {
        next(err);
    }
});
exports.isAdminLoggedIn = isAdminLoggedIn;
