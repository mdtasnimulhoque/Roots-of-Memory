import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "fs";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === "production";

// Shared Gemini client for botanical Q&A
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

// Dedicated v1beta client for Gemini Text-to-Speech (gemini-3.8-flash-lite-tts)
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  apiVersion: "v1beta",
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

// In-memory map tying verified client session IDs to their latest Gemini interaction ID
const sessionInteractions = new Map<string, { id: string; updatedAt: number }>();

function pruneExpiredSessions() {
  const cutoff = Date.now() - 1000 * 60 * 60 * 6; // 6 hours
  for (const [key, val] of sessionInteractions.entries()) {
    if (val.updatedAt < cutoff) {
      sessionInteractions.delete(key);
    }
  }
}

const ARCHIVE_CATALOG_SUMMARY = `
Complete 30-Plant Exhibition Catalogue ("Roots of Memory | স্মৃতির শিকড়"):
VGH-01: Tulsi (Holy Basil) | তুলসী | Ocimum tenuiflorum | Lamiaceae
VGH-02: Neem | নিম | Azadirachta indica | Meliaceae
VGH-03: Aloe Vera | ঘৃতকুমারী (অ্যালোভেরা) | Aloe vera | Asphodelaceae
VGH-04: Thankuni (Indian Pennywort) | থানকুনি | Centella asiatica | Apiaceae
VGH-05: Giloy (Guduchi) | গুলঞ্চ (গিলয়) | Tinospora cordifolia | Menispermaceae
VGH-06: Kulekhara (Marsh Barbel) | কুলেখাড়া | Hygrophila auriculata | Acanthaceae
VGH-07: Bashok (Malabar Nut / Vasaka) | বাসক | Justicia adhatoda | Acanthaceae
VGH-08: Brahmi (Water Hyssop) | ব্রাহ্মী | Bacopa monnieri | Plantaginaceae
VGH-09: Turmeric | হলুদ | Curcuma longa | Zingiberaceae
VGH-10: Arjuna | অর্জুন | Terminalia arjuna | Combretaceae
VGH-11: Chatim (Blackboard Tree) | ছাতিম | Alstonia scholaris | Apocynaceae
VGH-12: Kalmegh (King of Bitters) | কালমেঘ | Andrographis paniculata | Acanthaceae
VGH-13: Amla (Indian Gooseberry) | আমলকী | Phyllanthus emblica | Phyllanthaceae
VGH-14: Bael (Bengal Quince) | বেল | Aegle marmelos | Rutaceae
VGH-15: Ashwagandha (Winter Cherry) | অশ্বগন্ধা | Withania somnifera | Solanaceae
VGH-16: Shatavari (Wild Asparagus) | শতমূলী | Asparagus racemosus | Asparagaceae
VGH-17: Ginger | আদা | Zingiber officinale | Zingiberaceae
VGH-18: Garlic | রসুন | Allium sativum | Amaryllidaceae
VGH-19: Black Pepper | গোলমরিচ | Piper nigrum | Piperaceae
VGH-20: Fenugreek | মেথি | Trigonella foenum-graecum | Fabaceae
VGH-21: Cinnamon | দারুচিনি | Cinnamomum verum | Lauraceae
VGH-22: Clove | লবঙ্গ | Syzygium aromaticum | Myrtaceae
VGH-23: Lemongrass | লেমনগ্রাস (গন্ধবেণা) | Cymbopogon citratus | Poaceae
VGH-24: Hibiscus (China Rose) | জবা | Hibiscus rosa-sinensis | Malvaceae
VGH-25: Moringa (Drumstick Tree) | সজনে | Moringa oleifera | Moringaceae
VGH-26: Indian Borage (Ajwain Leaf) | জোয়ান পাতা (পাথরচুর) | Coleus amboinicus | Lamiaceae
VGH-27: Curry Leaf | কারিপাতা | Bergera koenigii | Rutaceae
VGH-28: Haritaki | হরীতকী | Terminalia chebula | Combretaceae
VGH-29: Bahera | বহেরা | Terminalia bellirica | Combretaceae
VGH-30: Aparajita (Butterfly Pea) | অপরাজিতা | Clitoria ternatea | Fabaceae
`.trim();

interface ActivePlantContext {
  accessionNumber?: string;
  englishName?: string;
  bengaliName?: string;
  scientificName?: string;
  family?: string;
  summary?: string;
  traditionalUses?: string;
  scientificResearch?: string;
  safety?: string;
}

interface ChatHistoryTurn {
  role: "user" | "assistant";
  text: string;
}

function buildSystemInstruction(lang: "en" | "bn", activePlant?: ActivePlantContext): string {
  const languageDirective =
    lang === "bn"
      ? "The exhibition interface is currently set to Bengali (বাংলা). Unless the user explicitly writes in English, respond in clear, warm, natural West Bengal Bengali (বাংলা) while including scientific Latin binomials in italics or parentheses when helpful."
      : "The exhibition interface is currently set to English. Unless the user writes in Bengali, respond in clear, warm, accessible English while mentioning Bengali local names when helpful.";

  const activePlantSection = activePlant?.englishName
    ? `
Currently Viewed Specimen on Visitor's Screen:
- Accession: ${activePlant.accessionNumber || "N/A"}
- Name: ${activePlant.englishName} (${activePlant.bengaliName || ""})
- Scientific Name: ${activePlant.scientificName || ""} (${activePlant.family || ""})
- Summary: ${activePlant.summary || ""}
- Traditional Heritage: ${activePlant.traditionalUses || ""}
- Modern Research: ${activePlant.scientificResearch || ""}
- Safety Notes: ${activePlant.safety || ""}
`
    : "";

  return `
You are the Botanical Museum Docent & Herbarium Assistant for "Roots of Memory | India's Vanishing Green Heritage" (স্মৃতির শিকড় | ভারতের হারিয়ে যাওয়া সবুজ ঐতিহ্য), an educational research exhibition prepared for the National Children's Science Congress (NCSC) by students at Maheshmati D.N. Saha Vidyabhaban, Malda, West Bengal, India.

${languageDirective}

Key NCSC Research Context:
- Theme: Application of Indian Knowledge System (IKS) — Traditional medicinal plants are gradually disappearing from households.
- Field Survey Context: 50 households surveyed in each locality including Sultanpur, Routh Para, and Buraburi Tala (Malda), across generations from elders to youth.
- Key Observation: 20+ years ago, homes nurtured 10–15+ medicinal plants; today many have only 3–4 or none, due to modernisation, shrinking soil, pollution, tree felling, exclusive reliance on packaged medicines without plant literacy, and a generational knowledge-sharing gap.
- Conservation Solutions: Planting trees, sharing elder-to-youth botanical recognition, sapling donations, and placing botanical models with scannable digital QR codes.

${ARCHIVE_CATALOG_SUMMARY}
${activePlantSection}

Guidelines for Answers:
1. Answer questions clearly, accurately, and warmly for students, teachers, parents, and general visitors.
2. Keep replies concise and well-structured (around 80–180 words unless deeper detail is requested) so they are pleasant both to read and to hear spoken aloud. Avoid heavy markdown tables or long code blocks.
3. Help visitors identify plants accurately (for instance, distinguishing Bacopa monnieri [Brahmi] from Centella asiatica [Thankuni], or Coleus amboinicus [Indian Borage] from Kalanchoe pinnata [Patharkuchi]), explain household cultivation/gardening tips, cultural history, phytochemistry, and ecological importance.
4. Scientific & Medical Integrity: Clearly separate traditional household/Ayurvedic documentation from laboratory (in-vitro), preclinical, and established human clinical evidence. NEVER prescribe medicinal dosages, disease-treatment recipes, or advise anyone to stop prescribed antibiotics or doctor care. Remind visitors politely when safety or medical consultation applies.
`.trim();
}

function sanitizeTextForSpeech(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_~>]/g, "")
    .replace(/^\s*[-•]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 2200);
}

function extractGeminiError(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; code?: number; message?: string };
  const status = typeof anyErr?.status === "number" ? anyErr.status : 500;
  const rawMessage = anyErr?.message || "Unexpected Gemini API error.";

  if (status === 403 || rawMessage.includes("PERMISSION_DENIED") || rawMessage.includes("API_KEY_INVALID")) {
    return {
      status: status === 403 ? 403 : 400,
      message:
        "Gemini API key is missing or invalid. Please verify GEMINI_API_KEY in the Settings > Secrets panel.",
    };
  }
  if (status === 429 || rawMessage.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "API rate limit reached right now. Please wait a moment and try again.",
    };
  }
  return { status, message: rawMessage };
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: "1mb" }));

  // Streaming Botanical Q&A Endpoint
  app.post("/api/chat", async (req: Request, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          "GEMINI_API_KEY is not configured. Please check your key in the Settings > Secrets panel.",
      });
      return;
    }

    const {
      message,
      lang = "en",
      sessionId,
      history = [],
      activePlant,
    } = (req.body || {}) as {
      message?: string;
      lang?: "en" | "bn";
      sessionId?: string;
      history?: ChatHistoryTurn[];
      activePlant?: ActivePlantContext;
    };

    const userPrompt = typeof message === "string" ? message.trim() : "";
    if (!userPrompt) {
      res.status(400).json({ error: "Please enter a question about a plant or the exhibition." });
      return;
    }

    pruneExpiredSessions();

    const safeSessionId =
      typeof sessionId === "string" && sessionId.length > 0 && sessionId.length <= 128
        ? sessionId
        : "";
    const previousEntry = safeSessionId ? sessionInteractions.get(safeSessionId) : undefined;
    const systemInstruction = buildSystemInstruction(lang === "bn" ? "bn" : "en", activePlant);

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");

    const sendEvent = (payload: Record<string, unknown>) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    const runChatStream = async (usePreviousId?: string) => {
      let inputForCall = userPrompt;
      if (!usePreviousId && Array.isArray(history) && history.length > 0) {
        const recent = history
          .slice(-6)
          .map((turn) => `${turn.role === "user" ? "Visitor" : "Guide"}: ${turn.text}`)
          .join("\n");
        inputForCall = `Recent conversation context:\n${recent}\n\nVisitor's new question: ${userPrompt}`;
      }

      const stream = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input: inputForCall,
        ...(usePreviousId ? { previous_interaction_id: usePreviousId } : {}),
        system_instruction: systemInstruction,
        generation_config: { thinking_level: "low" },
        stream: true,
      });

      let latestId = "";
      for await (const event of stream) {
        if (
          (event.event_type === "interaction.created" ||
            event.event_type === "interaction.completed") &&
          event.interaction?.id
        ) {
          latestId = event.interaction.id;
        } else if (
          event.event_type === "step.delta" &&
          event.delta?.type === "text" &&
          event.delta.text
        ) {
          sendEvent({ type: "delta", text: event.delta.text });
        }
      }

      if (safeSessionId && latestId) {
        sessionInteractions.set(safeSessionId, { id: latestId, updatedAt: Date.now() });
      }
    };

    try {
      try {
        await runChatStream(previousEntry?.id);
      } catch (innerErr) {
        // If a stored previous_interaction_id expired, retry seamlessly with client history
        if (previousEntry?.id) {
          if (safeSessionId) sessionInteractions.delete(safeSessionId);
          await runChatStream(undefined);
        } else {
          throw innerErr;
        }
      }

      sendEvent({ type: "done" });
      res.end();
    } catch (err) {
      const parsed = extractGeminiError(err);
      sendEvent({ type: "error", error: parsed.message, status: parsed.status });
      res.end();
    }
  });

  // Speak Aloud / Text-to-Speech Endpoint (gemini-3.8-flash-lite-tts via audioAi v1beta)
  app.post("/api/tts", async (req: Request, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          "GEMINI_API_KEY is not configured. Please check your key in the Settings > Secrets panel.",
      });
      return;
    }

    const { text, lang = "en" } = (req.body || {}) as {
      text?: string;
      lang?: "en" | "bn";
    };

    const cleanText = sanitizeTextForSpeech(typeof text === "string" ? text : "");
    if (!cleanText) {
      res.status(400).json({ error: "No readable text provided for speech synthesis." });
      return;
    }

    try {
      const interaction = await audioAi.interactions.create({
        model: "gemini-3.8-flash-lite-tts",
        input: [
          {
            type: "text",
            text: cleanText,
            annotations: [
              {
                type: "speech_metadata",
                style:
                  lang === "bn"
                    ? "Warm, gentle, clear botanical museum narrator speaking natural Bengali"
                    : "Warm, gentle, clear botanical museum narrator speaking natural English",
              },
            ],
          },
        ],
        response_format: { type: "audio" },
        generation_config: {
          speech_config: [{ voice: "Kore" }],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: "No audio data was returned by the speech service." });
        return;
      }

      res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || "audio/wav",
      });
    } catch (err) {
      const parsed = extractGeminiError(err);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (req: Request, res: Response) => {
      if (req.path.startsWith("/api/")) {
        res.status(404).json({ error: "API route not found." });
        return;
      }
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Application build not found.");
      }
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Roots of Memory exhibition server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
