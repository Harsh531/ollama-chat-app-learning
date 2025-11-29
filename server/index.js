import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import ollama, { Ollama } from "ollama"; // official ollama JS library

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434";
const PORT = process.env.PORT || 3001;

const client = new Ollama({ url: OLLAMA_URL });

/**
 * POST /api/chat/stream
 * body: { model: string (optional), messages: [{role, content}], prompt: string (optional) }
 *
 * Streams NDJSON lines where each line is a JSON object produced
 * by the ollama.chat async generator.
 */
app.post("/api/chat/stream", async (req, res) => {
  try {
    const { model = "gemma3:1b", messages, prompt } = req.body || {};

    // Validate input (light)
    if (!messages && !prompt) {
      return res.status(400).json({ error: "Provide messages[] or prompt" });
    }

    // Set headers for streaming (chunked)
    res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");
    res.setHeader("Cache-Control", "no-transform");

    // Build message list for ollama
    const msgs = messages ?? [{ role: "user", content: prompt }];

    // call ollama.chat with stream: true -> returns an async generator
    const stream = await client.chat({
      model,
      messages: msgs,
      stream: true,
      options : {
        
      }
    });

    // Iterate parts as they arrive and send each part as a newline JSON (NDJSON)
    for await (const part of stream) {
      // Example part schema: { message: { role, content, thinking? }, tool_calls? , ...}
      // Send one JSON line per part
      res.write(JSON.stringify(part) + "\n");
    }

    // end the response
    res.end();
  } catch (err) {
    console.error("Stream error:", err);
    if (!res.headersSent) res.status(500).json({ error: err.message || String(err) });
    else res.end();
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
  console.log(`Proxying to Ollama at ${OLLAMA_URL}`);
});
