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
const docs_model_1 = require("../models/docs.model");
const docs_controller_1 = require("../controllers/docs.controller");
jest.mock("../models/docs.model");
describe("docs_controller", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });
    describe("create", () => {
        const input = {
            creatorId: "507f1f77bcf86cd799439011",
            docsName: "test",
            editPermission: ["123", "456"],
            viewPermission: ["987", "654"],
        };
        it("it should create docs successfully", () => __awaiter(void 0, void 0, void 0, function* () {
            const socket = { emit: jest.fn() };
            const io = { to: jest.fn().mockReturnValue({ emit: jest.fn() }) };
            const save = jest.fn();
            docs_model_1.docs.create.mockResolvedValue({
                _id: "123",
                creatorId: "123docs",
                docsName: "test",
                editPermission: ["122", "456"],
                viewPermission: ["122", "456"],
                save,
            });
            docs_model_1.docs.find.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    sort: jest.fn().mockResolvedValue([])
                })
            });
            yield (0, docs_controller_1.create)({
                creatorId: "507f1f77bcf86cd799439011",
                docsName: "test",
                editPermission: ["123", "456"],
                viewPermission: ["987", "654"],
            }, socket, io, {}, {});
            expect(docs_model_1.docs.create).toHaveBeenCalled();
            expect(save).toHaveBeenCalled();
            expect(socket.emit).toHaveBeenCalledWith("docs_created", { docsId: "123" });
        }));
        it("it should give parsed error", () => __awaiter(void 0, void 0, void 0, function* () {
            const socket = { emit: jest.fn() };
            const io = { to: jest.fn().mockReturnValue({ emit: jest.fn() }) };
            yield expect((0, docs_controller_1.create)({
                creatorId: "507f1f77bcf86cd799439011",
                docsName: "te",
                editPermission: ["123", "456"],
                viewPermission: ["987", "654"],
            }, socket, io, {}, {})).rejects.toThrow("docs name must be atleast 3 characters");
            expect(docs_model_1.docs.create).not.toHaveBeenCalled();
        }));
        it("it should return failed to create docs", () => __awaiter(void 0, void 0, void 0, function* () {
            const socket = { emit: jest.fn() };
            const io = { to: jest.fn().mockReturnValue({ emit: jest.fn() }) };
            docs_model_1.docs.create.mockResolvedValue(null);
            yield expect((0, docs_controller_1.create)(input, socket, io, {}, {})).rejects.toThrow("failed to create docs");
            expect(docs_model_1.docs.create).toHaveBeenCalled();
        }));
    });
    //delete
    describe("delete", () => {
        const socket = { emit: jest.fn() };
        const io = { to: jest.fn().mockReturnValue({ emit: jest.fn() }) };
        it("it should delete docs successfully", () => __awaiter(void 0, void 0, void 0, function* () {
            const input = {
                docsId: "123",
                senderId: "456",
            };
            docs_model_1.docs.findById.mockResolvedValue({
                _id: "123",
                creatorId: "456",
                editPermission: ["123", "456"],
                viewPermission: ["789", "987"],
                deleteOne: jest.fn().mockResolvedValue({}),
            });
            yield (0, docs_controller_1.deleteDocs)(input, socket, io, { "789": "receiverSocketId" });
            expect(socket.emit).toHaveBeenCalledWith("docs_deleted", { docsId: "123", senderId: "456", msg: "This Doc has been deleted by the owner" });
            expect(io.to).toHaveBeenCalledWith("receiverSocketId");
        }));
        it("it should give permission denied", () => __awaiter(void 0, void 0, void 0, function* () {
            const input = {
                docsId: "1",
                senderId: "12",
            };
            docs_model_1.docs.findById.mockResolvedValue({
                docsId: "123",
                creatorId: "456",
                editPermission: ["123", "456"],
                viewPermission: ["789", "654"],
                deleteOne: jest.fn().mockResolvedValue({}),
            });
            yield expect((0, docs_controller_1.deleteDocs)(input, socket, io, {})).rejects.toThrow("don't have access to delete this docs");
        }));
        it("it should give 404 not found", () => __awaiter(void 0, void 0, void 0, function* () {
            const input = {
                docsId: "1",
                senderId: "12",
            };
            docs_model_1.docs.findById.mockResolvedValue(null);
            yield expect((0, docs_controller_1.deleteDocs)(input, socket, io, {})).rejects.toThrow("docs not found");
        }));
    });
});
