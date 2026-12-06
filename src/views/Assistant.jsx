import "../styles/Assistant.css";
import ContentContext from "../utils/ContentContext";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { convertDrivePdfToEmbedLink } from "../utils/linksCleaner";
import { buildEntries, buildIndex, composeReply } from "../utils/faqAssistant";
import extraContextText from "../../ai-resources/ai-extra-context.txt?raw";

// Typing delay is cosmetic: retrieval itself is synchronous and sub-millisecond,
// but an instant DOM insert reads as a glitch rather than a reply.
const REPLY_DELAY_MS = 400;

function Assistant() {
  const rawContents = useContext(ContentContext);

  const faqs = rawContents?.faqs ?? {};
  const about = rawContents?.about ?? null;

  const index = useMemo(
    () => buildIndex(buildEntries({ faqItems: faqs.items, about, extraContextText })),
    [faqs.items, about],
  );

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastTopic, setLastTopic] = useState(null);
  const [turn, setTurn] = useState(0);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const ask = (question) => {
    const text = String(question ?? "").trim();
    if (!text || loading) return;

    const result = composeReply(index, text, { lastTopic, turn: turn + 1 });
    const reply = {
      role: "assistant",
      content: result.text,
      title: result.title,
      sourceLabel: result.sourceLabel,
      pdfPath: result.pdfPath,
      chips: result.chips,
    };

    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setLoading(true);

    window.setTimeout(() => {
      setMessages((prev) => [...prev, reply]);
      setLastTopic(result.topic ?? null);
      setTurn((t) => t + 1);
      setLoading(false);
    }, REPLY_DELAY_MS);
  };

  const handleSend = () => ask(input);

  return (
    <>
      <h1>AI Assistant</h1>
      <div className="assistant-container">
        <div className="chat-history">
          {messages.map((msg, i) => (
            <div key={i} className={`chat-message ${msg.role}`}>
              {msg.role === "assistant" ? (
                <div className="message-markdown">
                  {msg.title && <strong className="answer-title">{msg.title}</strong>}
                  <ReactMarkdown skipHtml>{msg.content}</ReactMarkdown>
                  {msg.pdfPath && (
                    <iframe
                      src={convertDrivePdfToEmbedLink(msg.pdfPath)}
                      title={`PDF-${i}`}
                      style={pdfStyles}
                    />
                  )}
                  {msg.sourceLabel && (
                    <div className="answer-source">{msg.sourceLabel}</div>
                  )}
                  {msg.chips?.length > 0 && (
                    <div className="answer-chips">
                      {msg.chips.map((chip) => (
                        <button
                          key={chip.id}
                          type="button"
                          className="chip"
                          onClick={() => ask(chip.label)}
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p>{msg.content}</p>
              )}
            </div>
          ))}
          {loading && (
            <div className="chat-message assistant">
              <p>Typing...</p>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="chat-input-area">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask a question..."
            rows={2}
            disabled={loading}
          />
          <button onClick={handleSend} disabled={loading}>
            Send
          </button>
        </div>
      </div>
    </>
  );
}

const pdfStyles = {
  width: "100%",
  height: "320px",
  border: "1px solid #ccc",
  borderRadius: "8px",
  marginTop: "10px",
};

export default Assistant;
