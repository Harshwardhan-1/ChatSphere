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
exports.fileupload = void 0;
const fileupload = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const file = req === null || req === void 0 ? void 0 : req.file;
        if (!file) {
            return res.status(400).json({
                success: false,
                message: "file is missing",
            });
        }
        console.log(req.file);
        const sizeInKb = Number(file.size / 1024).toFixed(2);
        const sizeInMb = Number(file.size / 1024 * 1024).toFixed(2);
        return res.status(200).json({
            success: true,
            message: "file uploaded successfully",
            data: {
                path: `/uploads/${file.filename}`,
                mimetype: file.mimetype,
                name: file.originalname,
                sizeInKb: sizeInKb,
                sizeInMb: sizeInMb,
                originalname: file === null || file === void 0 ? void 0 : file.originalname,
            }
        });
    }
    catch (err) {
        next(err);
    }
});
exports.fileupload = fileupload;
