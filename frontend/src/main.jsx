import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";
import { LoaderCircle, Send, Trash2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import "./styles.css";

const newSessionId = () => crypto.randomUUID();
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "",
});

function App() {
  const [sessionId, setSessionId] = useState(newSessionId);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const clearChat = () => {

    setSessionId(newSessionId());
    setMessages([]);
    setError("");
  };

  const send = async (event) => {
    event.preventDefault();
    const message = input.trim();
    if (!message || loading) return;

    setInput("");
    setError("");
    setMessages((current) => [...current, { role: "user", content: message }]);
    setLoading(true);

    try {
      const { data } = await api.post("/api/chat", { message, sessionId, history: messages.slice(-20) });
      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.answer },
      ]);
    } catch (requestError) {
      setMessages(current => current.slice(0, -1));
      setInput(message);
      const detail =
        requestError.response?.data?.error ||
        "Unable to reach the study assistant.";
      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-4xl flex-col px-4 py-6">
        <header className="mb-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">AI Study Assistant</h1>
            <p className="text-sm text-slate-400">Groq-powered study chat</p>
          </div>
          <button
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800"
            disabled={loading} onClick={clearChat}
          >
            <Trash2 size={16} /> Clear
          </button>
        </header>

        <section className="flex-1 space-y-4 overflow-y-auto rounded-xl border border-slate-800 bg-slate-900 p-4">
          {messages.length === 0 && (
            <p className="text-slate-400">
              Ask about a concept, request a simple example, or begin an explanation.
            </p>
          )}
          {messages.map((message, index) => (
            <article
              key={`${message.role}-${index}`}
              className={`max-w-[85%] rounded-lg px-4 py-3 ${
                message.role === "user"
                  ? "ml-auto bg-indigo-600"
                  : "bg-slate-800"
              }`}
            >
              {message.role === "assistant" ? (
                <ReactMarkdown>{message.content}</ReactMarkdown>
              ) : (
                message.content
              )}
            </article>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-slate-400">
              <LoaderCircle className="animate-spin" size={18} /> Thinking…
            </div>
          )}
          {error && (
            <p className="rounded-lg border border-red-900 bg-red-950 p-3 text-red-200">
              {error}
            </p>
          )}
        </section>

        <form onSubmit={send} className="mt-4 flex gap-2">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 outline-none focus:border-indigo-500"
            placeholder="Ask a study question…"
            aria-label="Study question"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-indigo-600 px-4 py-3 hover:bg-indigo-500 disabled:opacity-50"
            aria-label="Send"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
