"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.groupRoutes = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../middleware/auth.middleware");
const group_management_controller_1 = require("../controllers/group.management.controller");
exports.groupRoutes = (0, express_1.Router)();
exports.groupRoutes.get("/:id", auth_middleware_1.isUserLoggedIn, group_management_controller_1.createGroupQr);
exports.groupRoutes.get("/group/join/:inviteLink", auth_middleware_1.isUserLoggedIn, group_management_controller_1.joinGroup);
