"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signinschema = exports.signupschema = void 0;
const zod_1 = __importDefault(require("zod"));
exports.signupschema = zod_1.default.object({
    name: zod_1.default
        .string()
        .nonempty('name field cannot be empty')
        .min(3, 'name must be at least 3 characters')
        .max(50, 'name should not be greater than 50 characters'),
    userName: zod_1.default.string().
        nonempty("userName is required").
        min(3, 'userName must be atleast 3 characters').
        max(20, 'userName cannot be more than 100 characters'),
    email: zod_1.default
        .string()
        .email('invalid email format')
        .trim()
        .nonempty('email field cannot be empty')
        .toLowerCase(),
    password: zod_1.default.string()
        .min(3, 'pssword must be atleast 3 characters')
        .max(32, 'password cannot be more than 32 characters')
        .regex(/[A-Z]/, 'password must contain atleast one uppercase letter')
        .regex(/[a-z]/, 'password must contain atleast one lowercase letter')
        .regex(/[0-9]/, 'password must contain atleast one number'),
});
exports.signinschema = zod_1.default.object({
    email: zod_1.default.string().email('Invalid email format').trim().toLowerCase(),
    password: zod_1.default.string().min(1, 'pssword must be atleast 1 characters'),
});
