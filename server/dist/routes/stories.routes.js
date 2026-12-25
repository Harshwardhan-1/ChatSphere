"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.storyRoutes = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../middleware/auth.middleware");
const stories_middleware_1 = require("../middleware/stories.middleware");
const stories_controller_1 = require("../controllers/stories.controller");
exports.storyRoutes = (0, express_1.Router)();
exports.storyRoutes.post("/uploadStory", auth_middleware_1.isUserLoggedIn, stories_middleware_1.storiesUpload.single("story"), stories_controller_1.uploadStoryInformation);
