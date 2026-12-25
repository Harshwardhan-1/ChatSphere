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
const supertest_1 = __importDefault(require("supertest"));
const user_model_1 = require("../models/user.model");
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const app_1 = __importDefault(require("../app"));
//mock resolved value  baar baar chalenga 
//mock resolved value once ek hi baar next time undefined
//mock rejected value baar baar chalenga new Error("");
//mock rejected value once ek hi baar chalenga
jest.mock("../models/user.model");
jest.mock("groq-sdk");
jest.mock("jsonwebtoken");
jest.mock("bcrypt");
jest.mock("../middleware/rateLimit.middleware", () => ({
    registerRateLimiter: (req, res, next) => {
        next();
    },
    loginRateLimiter: (req, res, next) => {
        next();
    },
}));
describe("Auth", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });
    describe("POST /api/v1/auth/register", () => {
        it("it should registered user successfully with a status code of 200", () => __awaiter(void 0, void 0, void 0, function* () {
            user_model_1.User.findOne.mockResolvedValue(null);
            bcrypt_1.default.hash.mockResolvedValue("hashedPassword");
            user_model_1.User.create.mockResolvedValueOnce({
                _id: "123",
                name: "test",
                userName: "test1",
                email: "test@gmail.com",
                password: "Test123@",
            });
            jsonwebtoken_1.default.sign.mockReturnValue("fake_token");
            const res = yield (0, supertest_1.default)(app_1.default)
                .post("/api/v1/auth/register")
                .send({
                name: "test",
                userName: "test1",
                email: "test@gmail.com",
                password: "Test123@"
            });
            console.log(res.status, res.body, res.text);
            expect(res.status).toBe(201);
            expect(res.body.message).toBe("successfully register");
            expect(res.body.success).toBe(true);
        }));
        it("it should return user already exist with a status code of 409", () => __awaiter(void 0, void 0, void 0, function* () {
            user_model_1.User.findOne.mockResolvedValue(true);
            const res = yield (0, supertest_1.default)(app_1.default)
                .post("/api/v1/auth/register")
                .send({
                name: "test",
                userName: "test1",
                email: "test@gmail.com",
                password: "Test1@"
            });
            expect(res.status).toBe(409);
            expect(res.body).toEqual({
                success: false,
                message: "user already exist"
            });
        }));
    });
    describe("Post /api/v1/auth/login", () => {
        it("it should login user successfully with a status code of 200", () => __awaiter(void 0, void 0, void 0, function* () {
            user_model_1.User.findOne.mockResolvedValue({
                _id: "123",
                email: "test@gmail.com",
                password: "Test1@",
            });
            bcrypt_1.default.compare.mockResolvedValueOnce(true);
            jsonwebtoken_1.default.sign.mockReturnValue({
                _id: "123",
                email: "test@gmail.com",
            });
            const res = yield (0, supertest_1.default)(app_1.default)
                .post("/api/v1/auth/login")
                .send({
                email: "test@gmail.com",
                password: "Test1@",
            });
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.message).toBe("successfully verified");
        }));
        it("it should return all fields are required", () => __awaiter(void 0, void 0, void 0, function* () {
            user_model_1.User.findOne.mockResolvedValueOnce(null);
            const res = yield (0, supertest_1.default)(app_1.default)
                .post("/api/v1/auth/login")
                .send({
                email: "test@gmail.com",
                password: "Test1@",
            });
            expect(res.status).toBe(400);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toBe("please do a signup first");
        }));
        it("it should return some field are missing with a status code of 400", () => __awaiter(void 0, void 0, void 0, function* () {
            const res = yield (0, supertest_1.default)(app_1.default)
                .post("/api/v1/auth/login")
                .send({
                email: "test@gmail.com",
                password: "",
            });
            expect(res.status).toBe(400);
            expect(res.body.success).toBe(false);
            expect(res.body.errors).toBe("pssword must be atleast 1 characters");
        }));
    });
});
