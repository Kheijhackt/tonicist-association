import process from "node:process";

const GROQ_CHAT_COMPLETIONS_URL =
  "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "openai/gpt-oss-120b";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { GROQ_API_KEY } = process.env;
  if (!GROQ_API_KEY) {
    return res.status(500).json({ error: "Server misconfiguration" });
  }

  const { messages, systemPrompt } = req.body ?? {};
  if (
    !Array.isArray(messages) ||
    messages.length === 0 ||
    typeof systemPrompt !== "string" ||
    !systemPrompt.trim() ||
    messages.some(
      (message) =>
        !message ||
        !["user", "assistant"].includes(message.role) ||
        typeof message.content !== "string" ||
        !message.content.trim(),
    )
  ) {
    return res.status(400).json({ error: "Invalid assistant request" });
  }

  const recentMessages = messages.slice(-20).map(({ role, content }) => ({
    role,
    content,
  }));
  const payload = {
    model: GROQ_MODEL,
    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      ...recentMessages,
    ],
    temperature: 0.2,
    reasoning_effort: "low",
    max_completion_tokens: 300,
  };

  try {
    const response = await fetch(GROQ_CHAT_COMPLETIONS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      return res.status(response.status).json({
        error: "Assistant provider request failed",
        details: data?.error?.message || `Groq returned HTTP ${response.status}`,
      });
    }

    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      return res.status(502).json({ error: "Invalid assistant provider response" });
    }

    return res.status(200).json({ reply });
  } catch (err) {
    console.error("Groq assistant request failed");
    return res.status(502).json({
      error: "Assistant provider request failed",
      details: err instanceof Error ? err.message : "Unknown error",
    });
  }
}
