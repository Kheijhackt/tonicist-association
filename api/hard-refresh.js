// api/hard-refresh.js
import { verifyAdminPassword } from "./admin-auth.js";
import { runGistRefresh } from "../gist-refresh-core.mjs";

// A channel scan fetches every recap watch page, so allow more than the default.
export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!verifyAdminPassword(req.body?.password)) {
    return res.status(401).json({ error: "Unauthorized Access" });
  }

  try {
    const summary = await runGistRefresh("hard");
    res.status(200).json({ success: true, ...summary });
  } catch (err) {
    res.status(502).json({ error: "Hard refresh failed", details: err.message });
  }
}
