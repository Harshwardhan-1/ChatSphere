"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateDocs = void 0;
const zod_1 = __importDefault(require("zod"));
exports.validateDocs = zod_1.default.object({
    creatorId: zod_1.default.string(),
    docsName: zod_1.default.string()
        .min(3, 'docs name must be atleast 3 characters')
        .max(100, 'docs name must not be greater than 100 characters'),
    editPermission: zod_1.default.array(zod_1.default.string(), 'supports array format'),
    viewPermission: zod_1.default.array(zod_1.default.string(), 'supports array format')
});
