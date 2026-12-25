"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const validate = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
        const issue = result.error.issues[0];
        res.status(400).json({
            success: false,
            errors: issue.message,
        });
        return;
    }
    req.body = result.data;
    next();
};
exports.validate = validate;
