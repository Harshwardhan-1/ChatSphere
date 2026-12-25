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
exports.generateChatTitle = void 0;
const env_config_1 = require("../configs/env.config");
const groq_sdk_1 = __importDefault(require("groq-sdk"));
const groq = new groq_sdk_1.default({
    apiKey: env_config_1.GROQ_API_KEY,
});
const titleSystemPrompt = `
You are a chat title generator, similar to WhatsApp/ChatGPT auto-naming.

TASK:
Given the user's first message in a new chat, generate a short title for that chat.

RULES:
- Output ONLY the title text. No quotes, no punctuation at the end, no explanation.
- Max 4-5 words.
- Capture the core topic/intent of the message.
- If the message is a greeting or too vague to summarize (e.g. "hi", "hello"), output: "New Chat".
- Never invent details not present in the message.
`;
const fallbackTitle = (msg) => {
    const words = msg.trim().split(/\s+/).slice(0, 5).join(" ");
    if (!words)
        return "New Chat";
    return words.length > 40 ? words.slice(0, 40) + "…" : words;
};
const cleanTitle = (t) => t.replace(/^["'`]+|["'`]+$/g, "").replace(/[.!?]+$/, "").trim();
const generateChatTitle = (firstMessage) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    const trimmed = firstMessage.trim();
    if (!trimmed)
        return "New Chat";
    try {
        const completion = yield groq.chat.completions.create({
            messages: [
                { role: "system", content: titleSystemPrompt },
                { role: "user", content: trimmed },
            ],
            model: "openai/gpt-oss-120b",
            temperature: 0.3,
            reasoning_effort: "low",
            max_completion_tokens: 512,
        });
        console.log("title raw:", JSON.stringify((_a = completion.choices[0]) === null || _a === void 0 ? void 0 : _a.message));
        const title = cleanTitle((_d = (_c = (_b = completion.choices[0]) === null || _b === void 0 ? void 0 : _b.message) === null || _c === void 0 ? void 0 : _c.content) !== null && _d !== void 0 ? _d : "");
        return title || fallbackTitle(trimmed);
    }
    catch (error) {
        console.error("Groq title generation error:", error);
        return fallbackTitle(trimmed);
    }
});
exports.generateChatTitle = generateChatTitle;
