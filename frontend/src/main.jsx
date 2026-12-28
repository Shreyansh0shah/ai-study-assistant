import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";
import { Paperclip, X, FileText, LoaderCircle, ArrowUp, Trash2, BookOpen, Lightbulb, Code2, ListChecks } from "lucide-react";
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

  const picker = React.useRef(null);
  const [pdf, setPdf] = useState(null);
  const [reading, setReading] = useState("");
  const busy = loading || Boolean(reading);

  async function attach(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || busy) return;
    setError("");
    if (!/\.pdf$/i.test(file.name) || file.size > 10 * 1024 * 1024) {
      setError("Choose a PDF up to 10 MB.");
      return;
    }
    setReading("Opening PDF…");
    try {
      const {readPdf} = await import("./pdf.js");
      const doc = await readPdf(file, setReading);
      setPdf({...doc, id: newSessionId()});
      field.current?.focus();
    } catch (e) {
      setError(e.name === "PasswordException" ? "Choose a PDF without password protection." :
        e.constructor === Error && /^(Choose|Too much|No selectable)/.test(e.message)
        ? e.message : "Could not read this PDF. Try another text-based PDF.");
    } finally {
      setReading("");
    }
  }

  const field = React.useRef(null);
  const thread = React.useRef(null);
  const empty = messages.length === 0;
  React.useEffect(() => {
    const panel = thread.current;
    if (panel) panel.scrollTop = panel.scrollHeight;
  }, [messages, loading]);

  const clearChat = () => {

    setSessionId(newSessionId());
    setMessages([]);
    setPdf(null);
    setInput("");
    setError("");
  };

  const send = async (event) => {
    event.preventDefault();
    const message = input.trim();
    if (!message || busy) return;
    const scope = pdf?.id || sessionId;
    const history = messages.filter(m => m.scope === scope).slice(-20)
      .map(({role, content}) => ({role, content}));
    let sources;
    try {
      sources = pdf?.retrieve(message, history.at(-2)?.content);
    } catch (err) {
      setError(err.message);
      return;
    }

    setInput("");
    setError("");
    setMessages((current) => [...current, { role: "user", content: message, scope }]);
    setLoading(true);

    try {
      const { data } = await api.post("/api/chat", { message, sessionId, history, sources });
      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.answer, sources, filename: pdf?.name, scope },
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
    <main>
      <header>
        <BookOpen size={23} color="#b7a6ff" />
        <strong>AI Study Assistant</strong>
        {empty ? <small>Powered by Groq</small> :
          <button onClick={clearChat} disabled={busy}><Trash2 size={15}/> Clear</button>}
      </header>
      <div className={empty ? "welcome" : "conversation"}>
        {empty ? <>
          <svg viewBox="0 0 180 112" width="165" aria-hidden="true" fill="none">
            <defs>
              <linearGradient id="ink" x2="1" y2="1">
                <stop stopColor="#eeeaff"/><stop offset="1" stopColor="#9783ff"/>
              </linearGradient>
            </defs>
            <g stroke="#aa97ff" transform="rotate(-14 90 56)">
              <ellipse cx="90" cy="56" rx="82" ry="28" opacity=".32"/>
              <circle cx="166" cy="46" r="3" fill="#c7baff"/>
            </g>
            <path d="M90 88Q68 75 52 80L46 39Q68 34 90 50Q112 34 134 39L128 80Q112 75 90 88Z" fill="#292445" stroke="#9381f8" strokeWidth="2"/>
            <path d="M90 83Q74 68 57 70L52 30Q75 30 90 49Q105 30 128 30L123 70Q106 68 90 83Z" fill="url(#ink)"/>
            <path d="M90 49V82M62 43Q73 45 81 53M63 52Q73 54 81 62M118 43Q107 45 99 53M117 52Q107 54 99 62" stroke="#6654b1" strokeWidth="2" strokeLinecap="round"/>
            <path d="M106 4Q107 18 120 19Q107 20 106 34Q105 20 92 19Q105 18 106 4M38 61Q39 70 48 71Q39 72 38 81Q37 72 28 71Q37 70 38 61" fill="#9ce9d9"/>
          </svg>
          <h1>What are we <em>learning</em> today?</h1>
        </> : <section ref={thread} aria-live="polite">
          {messages.map(({role, content, sources, filename}, i) =>
            <article key={i} className={role}>
              {role === "user" ? content : <ReactMarkdown components={{img: () => null}}>{content}</ReactMarkdown>}
              {sources && <details>
                <summary>View excerpts · {filename}</summary>
                {sources.map(({page, text}, n) => <p key={n}><b>Page {page}</b> · {text}</p>)}
              </details>}
            </article>)}
          {loading && <small><LoaderCircle size={16} className="animate-spin"/> Thinking…</small>}
        </section>}
        {error && <p role="alert">{error}</p>}
        <input hidden type="file" ref={picker} accept=".pdf,application/pdf" onChange={attach} aria-label="Choose PDF"/>
        {reading ? <small role="status">{reading}</small> : pdf &&
          <div className="attachment">
            <FileText size={16}/><span title={pdf.name}>{pdf.name}</span>
            <small>{pdf.pages} {pdf.pages === 1 ? "page" : "pages"}</small>
            <button disabled={busy} onClick={() => {setPdf(null); setError("");}} aria-label="Remove PDF"><X size={16}/></button>
          </div>}
        <form onSubmit={send}>
          <button type="button" className="clip" disabled={busy} onClick={() => picker.current.click()}
            title="Attach PDF (10 MB, 150 pages max)" aria-label="Attach PDF"><Paperclip size={20}/></button>
          <input ref={field} value={input} readOnly={loading} onChange={e => setInput(e.target.value)}
            placeholder={pdf ? "Ask about this PDF…" : empty ? "Ask a study question…" : "Ask a follow-up…"} aria-label="Study question"/>
          <button disabled={busy || !input.trim()} aria-label="Send"><ArrowUp size={22}/></button>
        </form>
        {pdf && <small className="notice">Groq receives your question, chat context and selected excerpts. Check answers against the source.</small>}
        {empty && !reading && <div className="prompts">
          {(pdf ? [
            [BookOpen, "Summarize", "Summarize the main points in these excerpts."],
            [Lightbulb, "Key ideas", "Explain the key ideas in this PDF in simple terms."],
            [ListChecks, "Quiz me", "Quiz me on this PDF, one question at a time."]
          ] : [
            [Lightbulb, "Explain a concept", "Explain how HTTPS works using a simple analogy."],
            [Code2, "Show an example", "Show me a short Java example of binary search and walk through it."],
            [ListChecks, "Quiz me", "Quiz me on SQL joins, one question at a time."]
          ]).map(([Icon, label, prompt]) =>
            <button key={label} onClick={() => { setInput(prompt); field.current.focus(); }}>
              <Icon size={16}/>{label}
            </button>)}
        </div>}
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
