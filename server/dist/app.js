"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cors_1 = __importDefault(require("cors"));
const env_config_1 = require("./configs/env.config");
const error_middleware_1 = require("./middleware/error.middleware");
//security features added 
const helmet_1 = __importDefault(require("helmet"));
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use((0, cookie_parser_1.default)());
app.use((0, cors_1.default)({
    origin: env_config_1.FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
}));
//it add additional security features when send response to client 
//for ex when some other tries to show your website in short form on their website it restricts them
app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: false,
}));
const auth_routes_1 = require("./routes/auth.routes");
const chat_routes_1 = require("./routes/chat.routes");
const file_upload_routes_1 = require("./routes/file.upload.routes");
const stories_routes_1 = require("./routes/stories.routes");
const group_management_routes_1 = require("./routes/group.management.routes");
app.get("/", (req, res) => {
    res.send("hii harsh here");
});
app.use("/uploads", express_1.default.static("uploads"));
app.use("/api/v1/auth", auth_routes_1.authRouter);
app.use("/api/v1/chat", chat_routes_1.chatpageRoutes);
app.use("/api/v1", file_upload_routes_1.fileuploadRouter);
app.use("/api/v1", stories_routes_1.storyRoutes);
app.use("/api/v1", group_management_routes_1.groupRoutes);
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.use(error_middleware_1.ErrorMiddleware);
exports.default = app;
// OAUTH 2.0
// 1 npm install google-auth-library
// 2 change in user model
// 2.1 add googleId field
// 2.2 change auth controller check !user.password only that
// 3 change auth controller
//     3.1 google client id
//     3.2 import Oauth2client,token pay laod
//     3.3 google client
//     3.4 function 
//     3.5 route
// 4 on frontend
// 4.1  npm install @react-oauth/google
