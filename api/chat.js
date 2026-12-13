import fs from "node:fs";
import path from "node:path";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // 1. Verify the Firebase login token
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  if (!token) return res.status(401).json({ error: "Not logged in" });

  const firebaseApiKey = process.env.FIREBASE_API_KEY ||
    "AIzaSyDUVAY22Jmi22E6p83efCxd1JoX2jRJU48";
  const verify = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseApiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: token }),
    }
  );
  if (!verify.ok) return res.status(401).json({ error: "Invalid session" });

  // 2. Validate messages
  const { messages } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "messages required" });
  }
  const safeMessages = messages.slice(-20).map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: String(m.content).slice(0, 4000),
  }));

  // 3. Call Groq (key stays on the server)
  try {
    let groqApiKey = (process.env.GROQ_API_KEY || "").trim();
    if (!groqApiKey) {
      try {
        const envFile = fs.readFileSync(path.join(process.cwd(), ".env.local"), "utf8");
        const match = envFile.match(/^GROQ_API_KEY\s*= *(.*)$/m);
        if (match) groqApiKey = match[1].trim().replace(/^["']|["']$/g, "");
      } catch {
        // The key will normally be supplied by the deployment environment.
      }
    }
    if (!groqApiKey) {
      return res.status(500).json({ error: "Groq API key is not configured" });
    }

    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqApiKey}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        messages: [
          { role: "system", content: "You are a helpful, concise assistant. Format responses in clear Markdown: use headings, short paragraphs, bullets or numbered lists, bold emphasis, and tables when structured data improves clarity." },
          ...safeMessages,
        ],
      }),
    });
    const data = await groqRes.json();
    if (!groqRes.ok) {
      return res.status(500).json({ error: data.error?.message || "Groq error" });
    }
    return res.status(200).json({ reply: data.choices[0].message.content });
  } catch (e) {
    return res.status(500).json({ error: "Server error" });
  }
}
