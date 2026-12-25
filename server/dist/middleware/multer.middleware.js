"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.upload = void 0;
const multer_1 = __importDefault(require("multer"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const uploaddir = path_1.default.join(process.cwd(), "uploads");
if (!fs_1.default.existsSync(uploaddir)) {
    fs_1.default.mkdirSync(uploaddir, { recursive: true });
}
//_req means we find this parametre but it has no use here
const storage = multer_1.default.diskStorage({
    destination: (_req, file, cb) => {
        cb(null, uploaddir);
    },
    filename: (_req, file, cb) => {
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path_1.default.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});
//fileFilter give the type to us 
const fileFilter = (_req, file, cb) => {
    cb(null, true);
};
//max 50 mb not more than 50 mb
exports.upload = (0, multer_1.default)({
    storage,
    fileFilter,
    limits: {
        fileSize: 50 * 1024 * 1024
    },
});
//  if (file.mimetype.startsWith("image/")) {
//         cb(null, true);
//     } else {
//         cb(new Error("Only image files are allowed"));
//     }  
//    console.log(req.file);
