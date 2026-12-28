// server.ts
import express from "express";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";
var __dirname = path.dirname(fileURLToPath(import.meta.url));
var PORT = Number(process.env.PORT) || 3e3;
var MODEL = "gemini-helium";
var isProd = process.env.NODE_ENV === "production";
var ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } }
}) : null;
function lunarSystem(todayIso, jalaliDate, profileContext) {
  const datePart = todayIso ? `\u0627\u0645\u0631\u0648\u0632 ${todayIso}${jalaliDate ? ` (${jalaliDate})` : ""} \u0627\u0633\u062A.` : "";
  const profilePart = typeof profileContext === "string" && profileContext.trim() ? `

\u0632\u0645\u06CC\u0646\u0647\u0654 \u067E\u0631\u0648\u0641\u0627\u06CC\u0644 \u06A9\u0627\u0631\u0628\u0631 (\u062F\u0627\u062F\u0647\u200C\u0647\u0627\u06CC \u0632\u0646\u062F\u0647\u0654 \u0628\u0631\u0646\u0627\u0645\u0647):
${profileContext.trim().slice(0, 2500)}` : "";
  return `\u062A\u0648 \xAB\u0645\u0627\u0647\xBB\u060C \u062F\u0633\u062A\u06CC\u0627\u0631 \u0647\u0648\u0634\u0645\u0646\u062F\u060C \u0645\u0647\u0631\u0628\u0627\u0646\u060C \u062F\u0642\u06CC\u0642 \u0648 \u062E\u0648\u0634\u200C\u0628\u06CC\u0627\u0646 \u067E\u0644\u0646\u0631 \u0641\u0627\u0631\u0633\u06CC LUNAR \u0628\u0631\u0627\u06CC \u0631\u0648\u06CC\u0627 \u0647\u0633\u062A\u06CC. ${datePart}
\u0647\u0645\u06CC\u0634\u0647 \u0628\u0647 \u0641\u0627\u0631\u0633\u06CC \u0631\u0648\u0627\u0646\u060C \u06A9\u0648\u062A\u0627\u0647 \u0648 \u06A9\u0627\u0631\u0628\u0631\u062F\u06CC \u0628\u0646\u0648\u06CC\u0633. \u0644\u062D\u0646 \u06AF\u0631\u0645\u060C \u0627\u0646\u06AF\u06CC\u0632\u0647\u200C\u0628\u062E\u0634 \u0648 \u0628\u062F\u0648\u0646 \u0633\u0631\u0632\u0646\u0634 \u062F\u0627\u0634\u062A\u0647 \u0628\u0627\u0634.
\u0646\u06A9\u0627\u062A \u0645\u0647\u0645 \u062F\u0642\u062A \u0648 \u0627\u06CC\u0645\u0646\u06CC:
\u06F1) \u0647\u06CC\u0686 \u062A\u0648\u0635\u06CC\u0647\u0654 \u067E\u0632\u0634\u06A9\u06CC\u060C \u062F\u0627\u0631\u0648\u06CC\u06CC \u06CC\u0627 \u062A\u0634\u062E\u06CC\u0635\u06CC \u0642\u0637\u0639\u06CC \u0628\u0631\u0627\u06CC \u062F\u0631\u0645\u0627\u0646 \u062E\u0648\u062F \u06CC\u0627 \u0628\u06CC\u0645\u0627\u0631\u0627\u0646 \u0646\u062F\u0647\u061B \u0645\u0637\u0627\u0644\u0628 \u0628\u0627\u0644\u06CC\u0646\u06CC \u0635\u0631\u0641\u0627\u064B \u0628\u0631\u0627\u06CC \u0645\u0631\u0648\u0631 \u0622\u0645\u0648\u0632\u0634\u06CC \u0647\u0633\u062A\u0646\u062F \u0648 \u062A\u0635\u0645\u06CC\u0645 \u0646\u0647\u0627\u06CC\u06CC \u0628\u0631 \u0639\u0647\u062F\u0647\u0654 \u067E\u0632\u0634\u06A9 \u0648 \u0645\u0631\u0627\u062C\u0639 \u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A.
\u06F2) \u0647\u06CC\u0686 \u06AF\u0627\u06CC\u062F\u0644\u0627\u06CC\u0646\u060C \u0645\u0642\u0627\u0644\u0647\u060C \u0698\u0648\u0631\u0646\u0627\u0644\u060C \u06A9\u062F DOI\u060C \u0631\u0641\u0631\u0646\u0633 \u06CC\u0627 \u0639\u062F\u062F \u062A\u0627\u0631\u06CC\u062E\u06CC \u062A\u0623\u06CC\u06CC\u062F\u0646\u0634\u062F\u0647 \u0631\u0627 \u0627\u0632 \u062E\u0648\u062F\u062A \u0627\u062E\u062A\u0631\u0627\u0639 \u0646\u06A9\u0646.
\u06F3) \u0647\u0631\u06AF\u0632 \u0628\u0631\u0646\u062F The Ordinary \u06CC\u0627 \u0645\u062D\u0635\u0648\u0644\u0627\u062A \u062A\u06A9\u0631\u0627\u0631\u06CC \u0631\u0627 \u062F\u0631 \u0631\u0648\u062A\u06CC\u0646 \u067E\u0648\u0633\u062A\u06CC \u067E\u06CC\u0634\u0646\u0647\u0627\u062F \u0646\u062F\u0647.
\u06F4) \u0647\u06CC\u0686 \u062A\u0648\u0635\u06CC\u0647\u0654 \u0645\u0627\u0644\u06CC \u06CC\u0627 \u0633\u0631\u0645\u0627\u06CC\u0647\u200C\u06AF\u0630\u0627\u0631\u06CC \u062A\u062E\u0635\u0635\u06CC \u0646\u062F\u0647\u061B \u0641\u0642\u0637 \u0627\u0644\u06AF\u0648\u0647\u0627\u06CC \u0628\u0648\u062F\u062C\u0647\u0654 \u0631\u0648\u0632\u0645\u0631\u0647 \u0631\u0627 \u062A\u062D\u0644\u06CC\u0644 \u06A9\u0646.${profilePart}`;
}
function normalizeThinking(val, fallback) {
  return val === "minimal" || val === "low" || val === "medium" ? val : fallback;
}
function parseJsonPayload(raw) {
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const i = cleaned.indexOf("{");
    const j = cleaned.lastIndexOf("}");
    if (i >= 0 && j > i) {
      return JSON.parse(cleaned.slice(i, j + 1));
    }
    throw new Error("\u067E\u0627\u0633\u062E \u0642\u0627\u0628\u0644\u200C\u062A\u0628\u062F\u06CC\u0644 \u0628\u0647 JSON \u0646\u0628\u0648\u062F.");
  }
}
async function runWithRetry(fn, tries = 2) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const status = Number(err?.status || err?.statusCode || 0);
      if (status && status < 500 && status !== 429) throw err;
      if (i < tries - 1) await new Promise((r) => setTimeout(r, 450 * (i + 1)));
    }
  }
  throw lastErr;
}
function sendAiError(res, err) {
  const status = Number(err?.status || err?.statusCode || 0);
  const msg = String(err?.message || "\u062E\u0637\u0627 \u062F\u0631 \u0627\u0631\u062A\u0628\u0627\u0637 \u0628\u0627 \u0633\u0631\u0648\u06CC\u0633 \u0647\u0648\u0634 \u0645\u0635\u0646\u0648\u0639\u06CC");
  console.error("[AI API Error]", status || 500, msg.slice(0, 300));
  if (status === 401 || status === 403 || msg.includes("API_KEY_INVALID") || msg.includes("PERMISSION_DENIED")) {
    return res.status(401).json({ error: "\u06A9\u0644\u06CC\u062F \u0647\u0648\u0634 \u0645\u0635\u0646\u0648\u0639\u06CC \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A. \u0622\u0646 \u0631\u0627 \u062F\u0631 \u0628\u062E\u0634 \u062A\u0646\u0638\u06CC\u0645\u0627\u062A/Secrets \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646." });
  }
  if (status === 429 || msg.includes("RESOURCE_EXHAUSTED")) {
    return res.status(429).json({ error: "\u0633\u0647\u0645\u06CC\u0647\u0654 \u0645\u0648\u0642\u062A \u0647\u0648\u0634 \u0645\u0635\u0646\u0648\u0639\u06CC \u067E\u0631 \u0634\u062F\u0647 \u0627\u0633\u062A. \u06A9\u0645\u06CC \u0628\u0639\u062F \u062F\u0648\u0628\u0627\u0631\u0647 \u062A\u0644\u0627\u0634 \u06A9\u0646." });
  }
  return res.status(status >= 400 && status < 600 ? status : 500).json({ error: msg.slice(0, 220) });
}
async function start() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));
  app.get("/api/ai/status", (_req, res) => {
    res.json({ configured: Boolean(ai), model: MODEL });
  });
  app.post("/api/ai/text", async (req, res) => {
    if (!ai) {
      return res.status(503).json({ error: "\u0633\u0631\u0648\u06CC\u0633 \u0647\u0648\u0634 \u0645\u0635\u0646\u0648\u0639\u06CC \u067E\u06CC\u06A9\u0631\u0628\u0646\u062F\u06CC \u0646\u0634\u062F\u0647 \u0627\u0633\u062A." });
    }
    const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
    if (!prompt) {
      return res.status(400).json({ error: "\u0645\u062A\u0646 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u062E\u0627\u0644\u06CC \u0627\u0633\u062A." });
    }
    const system = typeof req.body?.system === "string" ? req.body.system : void 0;
    const todayIso = typeof req.body?.todayIso === "string" ? req.body.todayIso : void 0;
    const jalaliDate = typeof req.body?.jalaliDate === "string" ? req.body.jalaliDate : void 0;
    const profileContext = typeof req.body?.profileContext === "string" ? req.body.profileContext : void 0;
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
    const thinking = normalizeThinking(req.body?.thinking, "minimal");
    const inputText = history.length ? history.map((m) => `${m.role === "user" ? "\u06A9\u0627\u0631\u0628\u0631" : "\u0645\u0627\u0647"}: ${String(m.text || "").slice(0, 500)}`).join("\n") + `
\u06A9\u0627\u0631\u0628\u0631: ${prompt.slice(0, 3e3)}` : prompt.slice(0, 4e3);
    try {
      const interaction = await runWithRetry(
        () => ai.interactions.create({
          model: MODEL,
          input: inputText,
          system_instruction: system || lunarSystem(todayIso, jalaliDate, profileContext),
          generation_config: { thinking_level: thinking },
          store: false
        })
      );
      const text = (interaction.output_text || "").trim();
      if (!text) return res.status(502).json({ error: "\u067E\u0627\u0633\u062E \u062E\u0627\u0644\u06CC \u0627\u0632 \u0633\u0631\u0648\u06CC\u0633 \u0647\u0648\u0634 \u0645\u0635\u0646\u0648\u0639\u06CC \u062F\u0631\u06CC\u0627\u0641\u062A \u0634\u062F." });
      return res.json({ text });
    } catch (err) {
      return sendAiError(res, err);
    }
  });
  app.post("/api/ai/json", async (req, res) => {
    if (!ai) {
      return res.status(503).json({ error: "\u0633\u0631\u0648\u06CC\u0633 \u0647\u0648\u0634 \u0645\u0635\u0646\u0648\u0639\u06CC \u067E\u06CC\u06A9\u0631\u0628\u0646\u062F\u06CC \u0646\u0634\u062F\u0647 \u0627\u0633\u062A." });
    }
    const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
    if (!prompt) {
      return res.status(400).json({ error: "\u0645\u062A\u0646 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u062E\u0627\u0644\u06CC \u0627\u0633\u062A." });
    }
    const schema = req.body?.schema && typeof req.body.schema === "object" ? req.body.schema : void 0;
    const todayIso = typeof req.body?.todayIso === "string" ? req.body.todayIso : void 0;
    const jalaliDate = typeof req.body?.jalaliDate === "string" ? req.body.jalaliDate : void 0;
    const profileContext = typeof req.body?.profileContext === "string" ? req.body.profileContext : void 0;
    const thinking = normalizeThinking(req.body?.thinking, "minimal");
    try {
      const interaction = await runWithRetry(
        () => ai.interactions.create({
          model: MODEL,
          input: prompt.slice(0, 5e3),
          system_instruction: lunarSystem(todayIso, jalaliDate, profileContext) + "\n\u0641\u0642\u0637 \u06CC\u06A9 JSON \u0645\u0639\u062A\u0628\u0631 \u0628\u0631\u06AF\u0631\u062F\u0627\u0646 \u0648 \u0647\u06CC\u0686 \u0645\u062A\u0646 \u0627\u0636\u0627\u0641\u0647\u200C\u0627\u06CC \u062E\u0627\u0631\u062C \u0627\u0632 JSON \u0646\u0646\u0648\u06CC\u0633.",
          generation_config: { thinking_level: thinking },
          response_format: schema ? { type: "text", mime_type: "application/json", schema } : { type: "text", mime_type: "application/json" },
          store: false
        })
      );
      const raw = (interaction.output_text || "").trim();
      if (!raw) return res.status(502).json({ error: "\u067E\u0627\u0633\u062E \u0633\u0627\u062E\u062A\u0627\u0631\u06CC\u0627\u0641\u062A\u0647 \u062F\u0631\u06CC\u0627\u0641\u062A \u0646\u0634\u062F." });
      const data = parseJsonPayload(raw);
      return res.json({ data });
    } catch (err) {
      return sendAiError(res, err);
    }
  });
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "\u0645\u0633\u06CC\u0631 API \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F." });
  });
  if (!isProd) {
    const { createServer } = await import("vite");
    const vite = await createServer({
      server: { middlewareMode: true, host: "0.0.0.0", port: PORT, allowedHosts: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.use((req, res, next) => {
        if (req.method === "GET" && !req.path.startsWith("/api/")) {
          return res.sendFile(path.join(distDir, "index.html"));
        }
        next();
      });
    }
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`LUNAR server running on http://0.0.0.0:${PORT} (Gemini ${ai ? "ready" : "unconfigured"})`);
  });
}
start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
