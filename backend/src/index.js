import "dotenv/config";
import cors from "cors";
import express from "express";
import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";
import { ChatOpenAI } from "@langchain/openai";

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

const sessions = new Map();

const placeholderKeys = new Set([
  "your_groq_api_key",
  "replace_with_your_groq_api_key",
]);

function getGroqApiKey() {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key || placeholderKeys.has(key.toLowerCase())) return null;
  return key;
}

function createModel() {
  const apiKey = getGroqApiKey();
  if (!apiKey) return null;

  return new ChatOpenAI({
    model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
    apiKey,
    configuration: {
      baseURL: process.env.GROQ_BASE_URL || "https://api.groq.com/openai/v1",
    },
    temperature: 0.2,
  });
}

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.post("/api/chat", async (request, response) => {
  const { message, sessionId = "default" } = request.body ?? {};

  if (typeof message !== "string" || !message.trim()) {
    return response.status(400).json({ error: "message is required" });
  }

  if (!getGroqApiKey()) {
    return response.status(500).json({
      error: "Groq is not configured.",
    });
  }

  try {
    const model = createModel();
    if (!model) {
      return response.status(500).json({ error: "Groq is not configured." });
    }

    const history = sessions.get(sessionId) ?? [];
    const messages = [
      new SystemMessage(
        "You are a concise, encouraging study assistant. Explain concepts clearly and ask a brief follow-up question when useful."
      ),
      ...history,
      new HumanMessage(message.trim()),
    ];

    const result = await model.invoke(messages);
    const answer = typeof result.content === "string"
      ? result.content
      : result.content.map((part) => part.type === "text" ? part.text : "").join("");

    const nextHistory = [
      ...history,
      new HumanMessage(message.trim()),
      new AIMessage(answer),
    ].slice(-20);
    sessions.set(sessionId, nextHistory);

    return response.json({ answer, sessionId });
  } catch (error) {
    console.error(
      "Groq request failed",
      error instanceof Error ? error.message : "Unknown error",
    );
    return response.status(502).json({
      error: "The AI request could not be completed.",
    });
  }
});

app.delete("/api/chat/:sessionId", (request, response) => {
  sessions.delete(request.params.sessionId);
  response.status(204).end();
});

const port = Number(process.env.PORT || 3001);
app.listen(port, () => {
  console.log(`AI Study Assistant backend listening on http://localhost:${port}`);
});
