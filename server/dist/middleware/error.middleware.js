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
exports.ErrorMiddleware = void 0;
const ErrorMiddleware = (err, req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let error = Object.assign({}, err);
        let message = error.message;
        //mongoose bad object
        if (err.name === 'CastError') {
            message = "Resource not found",
                error = new Error(message);
            error.statusCode = 404;
            //{message:"",statusCode:"404"} it will make new error like this
        }
        if (err.code === 11000) {
            message = "Duplicate value entered",
                error = new Error(message);
            error.statusCode(400);
        }
        if (err.name === 'ValidationError') {
            const message = Object.values(err.errors).map((val) => val.message).join(",");
            error = new Error(message);
            error.statusCode = 400;
        }
        if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
            error = new Error("Access token expired or invalid");
            error.statusCode = 401;
        }
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message,
        });
    }
    catch (err) {
        console.log(err);
        return res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
});
exports.ErrorMiddleware = ErrorMiddleware;
