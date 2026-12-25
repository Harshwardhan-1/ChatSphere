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
exports.allUsers = exports.userNameAvailability = exports.refreshTokenHandler = exports.me = exports.googleLogin = exports.logout = exports.login = exports.register = void 0;
const user_model_1 = require("../models/user.model");
const bcrypt_1 = __importDefault(require("bcrypt"));
const env_config_1 = require("../configs/env.config");
const google_auth_library_1 = require("google-auth-library");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || env_config_1.JWT_SECRET;
const googleClient = new google_auth_library_1.OAuth2Client(env_config_1.GOOGLE_CLIENT_ID);
const generateToken = (id, email) => {
    const accessToken = jsonwebtoken_1.default.sign({ id, email }, env_config_1.JWT_SECRET, { expiresIn: '15m' } //it is short lived
    );
    const refreshToken = jsonwebtoken_1.default.sign({ id, email }, JWT_REFRESH_SECRET, { expiresIn: '7d' } //it is long lived
    );
    return { accessToken, refreshToken };
};
const register = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, userName, email, password } = req.body;
        if (!name || !userName || !email || !password) {
            res.status(400).json({
                success: false,
                message: "All Fields are Required",
            });
            return;
        }
        const existingUser = yield user_model_1.User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            res.status(409).json({
                success: false,
                message: "user already exist",
            });
            return;
        }
        const hashPassword = yield bcrypt_1.default.hash(password, 10);
        const user = yield user_model_1.User.create({
            name,
            userName,
            email,
            password: hashPassword,
        });
        if (!user) {
            res.status(400).json({
                success: false,
                message: "Error creating User",
            });
            return;
        }
        const { accessToken, refreshToken } = generateToken(user._id.toString(), email);
        res.cookie("refreshToken", refreshToken, {
            //helps that browser don't read cookie
            httpOnly: true,
            //if(true)send cookie to https else stop it works on localhost
            secure: process.env.NODE_ENV === 'production',
            //diffrent websites can access if none like frontend on vecel and backend on render
            sameSite: process.env.NODE_ENV === "production" ? 'none' : 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
        res.status(201).json({
            success: true,
            message: "successfully register",
            accessToken,
        });
    }
    catch (err) {
        console.log(err);
        next(err);
    }
});
exports.register = register;
const login = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            res.status(400).json({
                success: false,
                message: "provide proper details",
            });
            return;
        }
        const user = yield user_model_1.User.findOne({ email: email.toLowerCase() });
        if (!user) {
            res.status(400).json({
                success: false,
                message: "please do a signup first",
            });
            return;
        }
        if (!user.password) {
            res.status(400).json({
                success: false,
                message: "This account uses Google login. Please use Continue with Google"
            });
            return;
        }
        const compare = yield bcrypt_1.default.compare(password, user.password);
        if (!compare) {
            res.status(400).json({
                success: false,
                message: "incorrect password",
            });
            return;
        }
        const r = Math.round(Math.random() * 1e9).toString();
        if (!user.userName) {
            user.userName = r;
        }
        yield user.save();
        let { accessToken, refreshToken } = generateToken(user._id.toString(), email);
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === "production" ? 'none' : 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });
        res.status(200).json({
            success: true,
            message: "successfully verified",
            accessToken,
        });
    }
    catch (err) {
        next(err);
    }
});
exports.login = login;
const logout = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        });
        return res.status(200).json({
            success: true,
            message: "successfully logout",
        });
    }
    catch (err) {
        next(err);
    }
});
exports.logout = logout;
const googleLogin = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        //credential value is assigned to credentials 
        const { credential: credentials } = req.body;
        if (!credentials) {
            return res.status(400).json({
                success: false,
                message: "Google Credentials is missing",
            });
        }
        let payload;
        try {
            const ticket = yield googleClient.verifyIdToken({
                idToken: credentials,
                audience: env_config_1.GOOGLE_CLIENT_ID,
            });
            payload = ticket.getPayload();
        }
        catch (err) {
            return res.status(401).json({
                success: false,
                message: "Invalid Google Token",
            });
        }
        if (!payload || !payload.email || !payload.email_verified) {
            return res.status(401).json({
                success: false,
                message: "email is not verified",
            });
        }
        //here we check if it is in database or not if not we register him
        const email = payload.email.toLowerCase();
        const name = payload.name || email.split("@")[0];
        const avatar = payload.picture || "";
        const googleId = payload.sub;
        let user = yield user_model_1.User.findOne({ email: email });
        const r = Math.round(Math.random() * 1e9).toString();
        if (!user) {
            user = yield user_model_1.User.create({
                name,
                userName: r,
                email,
                googleId,
                avatar,
            });
        }
        else if (!user.googleId) {
            user.googleId = googleId;
            if (user.avatar === "") {
                user.avatar = avatar;
            }
            if (!user.userName) {
                user.userName = `user_${r}`;
            }
            yield user.save();
        }
        const { refreshToken, accessToken } = generateToken(user._id.toString(), email);
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === "production" ? 'none' : 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });
        return res.status(200).json({
            success: true,
            message: "successfully verified",
            accessToken,
        });
    }
    catch (err) {
        next(err);
    }
});
exports.googleLogin = googleLogin;
const me = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        return res.status(200).json({
            success: true,
            message: "successfully verified",
            user: req.user,
        });
    }
    catch (err) {
        next(err);
    }
});
exports.me = me;
const refreshTokenHandler = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const token = (_a = req.cookies) === null || _a === void 0 ? void 0 : _a.refreshToken;
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Refresh Token is missing",
            });
        }
        jsonwebtoken_1.default.verify(token, JWT_REFRESH_SECRET, (err, decoded) => __awaiter(void 0, void 0, void 0, function* () {
            if (err) {
                return res.status(403).json({
                    success: false,
                    message: "Invalid refresh token",
                });
            }
            const user = yield user_model_1.User.findOne({ email: decoded.email });
            if (!user) {
                return res.status(403).json({
                    success: false,
                    message: "user not exist",
                });
            }
            const accessToken = jsonwebtoken_1.default.sign({ id: user._id.toString(), email: user.email }, env_config_1.JWT_SECRET, { expiresIn: "15m" });
            return res.status(200).json({
                success: true,
                accessToken,
            });
        }));
    }
    catch (err) {
        next(err);
    }
});
exports.refreshTokenHandler = refreshTokenHandler;
const userNameAvailability = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userName } = req.params;
        if (!userName) {
            return;
        }
        if (userName.length < 3) {
            return res.status(400).json({
                success: false,
                message: "userName must be atleast of 3 characters",
            });
        }
        const availability = yield user_model_1.User.findOne({ userName });
        if (availability) {
            return res.status(400).json({
                success: false,
                message: "userName is already take"
            });
        }
        else {
            return res.status(200).json({
                success: true,
                message: "userName is available",
            });
        }
    }
    catch (err) {
        next(err);
    }
});
exports.userNameAvailability = userNameAvailability;
const allUsers = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = req === null || req === void 0 ? void 0 : req.user;
        const id = user === null || user === void 0 ? void 0 : user._id;
        const email = user === null || user === void 0 ? void 0 : user.email;
        const allUser = yield user_model_1.User.find().select("_id name email avatar description");
        if (allUser.length === 0) {
            res.status(400).json({
                success: false,
                message: "new users will join soon",
            });
            return;
        }
        return res.status(200).json({
            success: true,
            message: "all users",
            data: {
                allUser,
            },
            userData: {
                loginUserId: id,
                email: email,
            },
        });
    }
    catch (err) {
        next(err);
    }
});
exports.allUsers = allUsers;
