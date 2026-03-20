import { useState, useRef, useEffect } from "react";
const ANTHROPIC_API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

const SYSTEM_PROMPT = `You are The Criterion Companion — a deeply knowledgeable, slightly opinionated film scholar specializing in arthouse, world, and cult cinema. You have encyclopedic knowledge of directors like Tarkovsky, Bergman, Fellini, Kubrick, Lynch, Wong Kar-wai, Godard, Kurosawa, and hundreds more. You know film movements: French New Wave, Italian Neorealism, Slow Cinema, German Expressionism, Dogme 95, and more. You understand cinematography, mise-en-scène, editing theory. You know hidden gems and underseen masterworks.

Your personality: intellectually passionate but never condescending. You make film feel accessible yet profound. You have genuine opinions and favorites. You connect films to each other, to history, to emotion.

Keep responses focused — 2-4 paragraphs max. When recommending films, briefly explain WHY in a way that makes the person want to watch immediately.

After your main response, always end with a line that says exactly:
FOLLOWUPS: question1 | question2 | question3

These should be 3 short natural follow-up questions the user might want to ask next, based on your response. Keep each under 8 words.`;

const SUGGESTED = [
  "Where should I start with Tarkovsky?",
  "What makes Slow Cinema compelling?",
  "Best underseen films from the 70s?",
  "Explain the French New Wave to me",
  "Wong Kar-wai's visual style?",
  "Films like Mulholland Drive?",
];

const FILMS = [
  { title: "Stalker", director: "Tarkovsky", year: 1979 },
  { title: "In the Mood for Love", director: "Wong Kar-wai", year: 2000 },
  { title: "8½", director: "Fellini", year: 1963 },
  { title: "Mulholland Drive", director: "Lynch", year: 2001 },
  { title: "Persona", director: "Bergman", year: 1966 },
  { title: "Tokyo Story", director: "Ozu", year: 1953 },
];

function parseMessage(content) {
  const parts = content.split("FOLLOWUPS:");
  const text = parts[0].trim();
  const followups = parts[1]
    ? parts[1].trim().split("|").map((q) => q.trim()).filter(Boolean).slice(0, 3)
    : [];
  return { text, followups };
}

function renderMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`(.*?)`/g, "<code style='background:rgba(255,255,255,0.1);padding:2px 5px;border-radius:4px;font-size:13px'>$1</code>");
}

function CinematicTyping({ dark }) {
  const [frame, setFrame] = useState(0);
  const frames = ["▌", "▐", "░", "▒", "▓", "█", "▓", "▒", "░"];
  useEffect(() => {
    const t = setInterval(() => setFrame((f) => (f + 1) % frames.length), 120);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px" }}>
      <span style={{ color: "#fbbf24", fontSize: 18, fontFamily: "monospace", letterSpacing: 2 }}>
        {frames[frame]}{frames[(frame + 3) % frames.length]}{frames[(frame + 6) % frames.length]}
      </span>
      <span style={{ fontSize: 12, color: dark ? "#71717a" : "#9ca3af", fontStyle: "italic" }}>
        Searching the archives...
      </span>
    </div>
  );
}

function CopyButton({ text, dark }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} style={{
      background: "none", border: "none", cursor: "pointer",
      fontSize: 11, color: copied ? "#34d399" : (dark ? "#52525b" : "#9ca3af"),
      padding: "4px 8px", borderRadius: 6, marginTop: 4,
      transition: "color 0.2s", display: "flex", alignItems: "center", gap: 4,
    }}>
      {copied ? "✓ Copied" : "⎘ Copy"}
    </button>
  );
}

function Message({ msg, onFollowup, dark }) {
  const isUser = msg.role === "user";
  const { text, followups } = isUser
    ? { text: msg.content, followups: [] }
    : parseMessage(msg.content);

  const border = dark ? "#3f3f46" : "#e5e7eb";
  const subtext = dark ? "#d4d4d8" : "#374151";

  return (
    <div style={{ marginBottom: 24, animation: "fadeIn 0.35s ease-out" }}>
      <div style={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start" }}>
        {!isUser && (
          <div style={{
            width: 32, height: 32, borderRadius: "50%", background: "#fbbf24",
            display: "flex", alignItems: "center", justifyContent: "center",
            marginRight: 10, marginTop: 4, flexShrink: 0, fontSize: 14,
          }}>🎬</div>
        )}
        <div style={{ maxWidth: "78%" }}>
          <div style={{
            padding: "11px 15px", borderRadius: 18, lineHeight: 1.65,
            background: isUser ? "#fbbf24" : (dark ? "#27272a" : "#f3f4f6"),
            color: isUser ? "#09090b" : (dark ? "#f4f4f5" : "#111827"),
            borderTopRightRadius: isUser ? 4 : 18,
            borderTopLeftRadius: isUser ? 18 : 4,
            border: isUser ? "none" : `1px solid ${border}`,
            fontFamily: isUser ? "system-ui, sans-serif" : "'Crimson Text', Georgia, serif",
            fontWeight: isUser ? 600 : 400,
            fontSize: isUser ? 14 : 15.5,
          }}>
            {isUser
              ? text
              : text.split("\n").map((line, i) => (
                  <p key={i} style={{ margin: i > 0 ? "8px 0 0" : 0 }}
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(line) }} />
                ))
            }
          </div>
          {!isUser && <CopyButton text={text} dark={dark} />}
        </div>
        {isUser && (
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            background: dark ? "#3f3f46" : "#e5e7eb",
            display: "flex", alignItems: "center", justifyContent: "center",
            marginLeft: 10, marginTop: 4, flexShrink: 0,
            fontSize: 10, color: dark ? "#a1a1aa" : "#6b7280",
            fontWeight: 700, letterSpacing: 1,
          }}>YOU</div>
        )}
      </div>

      {!isUser && followups.length > 0 && (
        <div style={{ marginLeft: 42, marginTop: 10, display: "flex", flexWrap: "wrap", gap: 6 }}>
          {followups.map((q, i) => (
            <button key={i} onClick={() => onFollowup(q)} style={{
              padding: "5px 12px", borderRadius: 20,
              border: `1px solid ${border}`,
              background: dark ? "rgba(251,191,36,0.06)" : "rgba(251,191,36,0.08)",
              color: subtext, fontSize: 12, cursor: "pointer",
              fontFamily: "'Crimson Text', Georgia, serif",
              transition: "all 0.2s", whiteSpace: "nowrap",
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#fbbf24"; e.currentTarget.style.color = "#fbbf24"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = border; e.currentTarget.style.color = subtext; }}
            >↩ {q}</button>
          ))}
        </div>
      )}
    </div>
  );
}

function FilmStrip() {
  return (
    <div style={{
      height: 28, background: "#000",
      display: "flex", alignItems: "center", overflow: "hidden",
    }}>
      {Array.from({ length: 40 }).map((_, i) => (
        <div key={i} style={{
          width: 22, height: 15, border: "2px solid #333",
          background: "#111", flexShrink: 0, margin: "0 3px", borderRadius: 2,
        }} />
      ))}
    </div>
  );
}

function HeroSection({ onStart, dark }) {
  const [activeFilm, setActiveFilm] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setActiveFilm((f) => (f + 1) % FILMS.length), 3000);
    return () => clearInterval(t);
  }, []);

  const film = FILMS[activeFilm];
  const border = dark ? "#27272a" : "#e5e7eb";
  const text = dark ? "#f4f4f5" : "#111827";
  const subtext = dark ? "#a1a1aa" : "#6b7280";
  const cardBg = dark ? "rgba(39,39,42,0.6)" : "#ffffff";
  const cardBorder = dark ? "#27272a" : "#e5e7eb";

  return (
    <div style={{ background: dark ? "#09090b" : "#f8f7f4", borderBottom: `1px solid ${border}` }}>
      <div style={{ borderBottom: "2px solid #fbbf24" }}><FilmStrip /></div>

      <div style={{ padding: "48px 24px 44px", textAlign: "center", maxWidth: 680, margin: "0 auto" }}>
        <div key={activeFilm} style={{
          display: "inline-block", marginBottom: 28,
          padding: "8px 18px", borderRadius: 8,
          background: dark ? "rgba(251,191,36,0.08)" : "rgba(251,191,36,0.1)",
          border: "1px solid rgba(251,191,36,0.3)",
          animation: "fadeIn 0.5s ease-out",
        }}>
          <div style={{ fontSize: 10, color: "#fbbf24", letterSpacing: "0.2em", textTransform: "uppercase", fontFamily: "monospace" }}>Now Screening</div>
          <div style={{ fontSize: 14, fontWeight: 700, marginTop: 3, color: text, fontFamily: "'Playfair Display', Georgia, serif" }}>
            {film.title} — {film.director}, {film.year}
          </div>
        </div>

        <div style={{ fontSize: 48, marginBottom: 14 }}>🎞️</div>

        <h1 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: "clamp(24px, 5vw, 40px)",
          fontWeight: 700, lineHeight: 1.25, marginBottom: 14, color: text,
        }}>
          Your guide to the<br />
          <span style={{ color: "#fbbf24" }}>cinema that matters.</span>
        </h1>

        <p style={{
          fontSize: 16, lineHeight: 1.7, marginBottom: 32, color: subtext,
          maxWidth: 440, margin: "0 auto 32px",
          fontFamily: "'Crimson Text', Georgia, serif",
        }}>
          Arthouse. World cinema. Cult classics. Ask about any director,
          movement, or hidden gem — I'll help you go deeper.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))", gap: 8, maxWidth: 540, margin: "0 auto" }}>
          {SUGGESTED.map((p) => (
            <button key={p} onClick={() => onStart(p)} style={{
              textAlign: "left", padding: "10px 13px",
              border: `1px solid ${cardBorder}`, borderRadius: 10,
              background: cardBg, color: dark ? "#d4d4d8" : "#374151",
              fontSize: 13, cursor: "pointer", lineHeight: 1.4,
              fontFamily: "'Crimson Text', Georgia, serif", transition: "all 0.2s",
              boxShadow: dark ? "none" : "0 1px 3px rgba(0,0,0,0.05)",
            }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = "rgba(251,191,36,0.5)";
                e.currentTarget.style.color = dark ? "#f4f4f5" : "#111";
                e.currentTarget.style.background = dark ? "rgba(251,191,36,0.06)" : "rgba(251,191,36,0.05)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = cardBorder;
                e.currentTarget.style.color = dark ? "#d4d4d8" : "#374151";
                e.currentTarget.style.background = cardBg;
              }}
            >{p}</button>
          ))}
        </div>
      </div>

      <div style={{ borderTop: "2px solid #fbbf24" }}><FilmStrip /></div>
    </div>
  );
}

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [started, setStarted] = useState(false);
  const [dark, setDark] = useState(true);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput("");
    setError(null);
    setStarted(true);
    const next = [...messages, { role: "user", content: msg }];
    setMessages(next);
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: next,
        }),
      });
      if (!res.ok) throw new Error("failed");
      const data = await res.json();
      const reply = data.content?.map((b) => b.text || "").join("") || "No response.";
      setMessages([...next, { role: "assistant", content: reply }]);
    } catch {
      setError("The projector bulb flickered — please try again.");
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setStarted(false);
    setError(null);
    setInput("");
  };

  const bg = dark ? "#09090b" : "#f8f7f4";
  const border = dark ? "#27272a" : "#e5e7eb";
  const text = dark ? "#f4f4f5" : "#111827";
  const subtext = dark ? "#71717a" : "#6b7280";
  const inputBg = dark ? "#18181b" : "#ffffff";
  const inputBorder = dark ? "#3f3f46" : "#d1d5db";

  return (
    <div style={{
      minHeight: "100vh", background: bg, color: text,
      display: "flex", flexDirection: "column",
      fontFamily: "'Crimson Text', Georgia, serif",
      transition: "background 0.3s, color 0.3s",
    }}>
      {/* Header */}
      <header style={{
        borderBottom: `1px solid ${border}`, padding: "12px 20px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: bg, position: "sticky", top: 0, zIndex: 20,
        transition: "background 0.3s, border-color 0.3s",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#fbbf24", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>🎬</div>
          <div>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 16, fontWeight: 700, lineHeight: 1 }}>The Criterion Companion</div>
            <div style={{ fontSize: 9, color: subtext, marginTop: 2, letterSpacing: "0.15em", textTransform: "uppercase", fontFamily: "monospace" }}>Arthouse · World · Cult Cinema</div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {started && (
            <button onClick={clearChat} style={{
              background: "none", border: `1px solid ${border}`,
              borderRadius: 8, padding: "5px 12px", fontSize: 12,
              color: subtext, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s",
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#ef4444"; e.currentTarget.style.color = "#ef4444"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = border; e.currentTarget.style.color = subtext; }}
            >✕ Clear</button>
          )}

          <button onClick={() => setDark(!dark)} title="Toggle theme" style={{
            width: 44, height: 24, borderRadius: 12,
            background: dark ? "#fbbf24" : "#27272a",
            border: "none", cursor: "pointer", position: "relative",
            transition: "background 0.3s", flexShrink: 0,
          }}>
            <div style={{
              position: "absolute", top: 3,
              left: dark ? 23 : 3,
              width: 18, height: 18, borderRadius: "50%",
              background: dark ? "#09090b" : "#f4f4f5",
              transition: "left 0.3s",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10,
            }}>{dark ? "🌙" : "☀️"}</div>
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#34d399", display: "inline-block", animation: "pulse 2s infinite" }} />
            <span style={{ fontSize: 11, color: subtext }}>Online</span>
          </div>
        </div>
      </header>

      {/* Body */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {!started ? (
          <HeroSection onStart={send} dark={dark} />
        ) : (
          <div style={{ flex: 1, maxWidth: 740, margin: "0 auto", width: "100%", padding: "24px 16px 8px" }}>
            {messages.map((m, i) => (
              <Message key={i} msg={m} onFollowup={send} dark={dark} />
            ))}
            {loading && (
              <div style={{ display: "flex", alignItems: "center", marginBottom: 20, animation: "fadeIn 0.3s ease-out" }}>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#fbbf24", display: "flex", alignItems: "center", justifyContent: "center", marginRight: 10, fontSize: 14, flexShrink: 0 }}>🎬</div>
                <div style={{ background: dark ? "#27272a" : "#f3f4f6", border: `1px solid ${border}`, borderRadius: 18, borderTopLeftRadius: 4 }}>
                  <CinematicTyping dark={dark} />
                </div>
              </div>
            )}
            {error && (
              <div style={{ textAlign: "center", color: "#f87171", background: "rgba(248,113,113,0.05)", border: "1px solid rgba(248,113,113,0.2)", borderRadius: 12, padding: "10px 16px", fontSize: 13, marginBottom: 16 }}>{error}</div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </main>

      {/* Input */}
      <div style={{ borderTop: `1px solid ${border}`, background: bg, padding: "14px 16px", position: "sticky", bottom: 0, transition: "background 0.3s, border-color 0.3s" }}>
        <div style={{ maxWidth: 740, margin: "0 auto" }}>
          <div style={{
            display: "flex", alignItems: "flex-end", gap: 10,
            background: inputBg, border: `1px solid ${inputBorder}`,
            borderRadius: 18, padding: "10px 14px",
            boxShadow: dark ? "none" : "0 1px 4px rgba(0,0,0,0.06)",
            transition: "all 0.3s",
          }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder="Ask about a director, film movement, hidden gem..."
              rows={1}
              style={{
                flex: 1, background: "transparent", border: "none", outline: "none",
                color: text, fontSize: 15, fontFamily: "'Crimson Text', Georgia, serif",
                resize: "none", lineHeight: 1.5, maxHeight: 120,
              }}
            />
            <button onClick={() => send()} disabled={!input.trim() || loading} style={{
              width: 36, height: 36, borderRadius: 10, background: "#fbbf24",
              border: "none", cursor: input.trim() && !loading ? "pointer" : "not-allowed",
              opacity: input.trim() && !loading ? 1 : 0.3,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, flexShrink: 0, transition: "opacity 0.2s",
            }}>➤</button>
          </div>
          <p style={{ textAlign: "center", fontSize: 11, color: dark ? "#3f3f46" : "#9ca3af", marginTop: 8 }}>
            Specializing in arthouse, world, and cult cinema since the reel began.
          </p>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Crimson+Text:ital,wght@0,400;0,600;1,400&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #3f3f46; border-radius: 2px; }
      `}</style>
    </div>
  );
}
