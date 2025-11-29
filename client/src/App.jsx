import React, { useState, useRef } from "react";

const API = "http://localhost:3001/api/chat/stream"; // change if backend port differs

export default function App() {
  const [messages, setMessages] = useState([]); // {role, text}
  const [input, setInput] = useState("");
  const controllerRef = useRef(null);

  const handleStop = () => {
    if (controllerRef.current) controllerRef.current.abort();
  };

  async function sendMessage() {
    if (!input.trim()) return;

    // add user message
    setMessages((m) => [...m, { role: "user", text: input }]);
    // add assistant placeholder
    setMessages((m) => [...m, { role: "assistant", text: "" }]);
    const currentAssistantIndex = messages.length + 1;

    // make fetch streaming request
    try {
      // abort controller to cancel if needed
      if (controllerRef.current) controllerRef.current.abort();
      controllerRef.current = new AbortController();

      const body = {
        model: "gemma3:1b",
        messages: [...messages, { role: "user", content: input }]
      };

      setInput("");

      const resp = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controllerRef.current.signal
      });

      if (!resp.ok) {
        const err = await resp.text();
        throw new Error(err || `HTTP ${resp.status}`);
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // NDJSON: split completed lines
        const lines = buffer.split("\n");
        buffer = lines.pop(); // last may be partial

        for (const line of lines) {
          if (!line.trim()) continue;
          let part;
          try {
            part = JSON.parse(line);
          } catch (e) {
            console.warn("Invalid JSON chunk:", line, e);
            continue;
          }

          // Extract content depending on the part shape:
          // many Ollama stream parts include part.message.content
          const token = part?.message?.content ?? "";
          // append to the last assistant message
          setMessages((prev) => {
            const copy = [...prev];
            // safe guard index
            const idx = Math.min(currentAssistantIndex, copy.length - 1);
            copy[idx] = { ...copy[idx], text: (copy[idx].text || "") + token };
            return copy;
          });
        }
      }
    } catch (err) {
      console.error("Stream read error:", err);
      // show error in assistant bubble
      setMessages((prev) => {
        const copy = [...prev];
        const idx = copy.length - 1;
        copy[idx] = { ...copy[idx], text: (copy[idx].text || "") + `\n\n[Error: ${err.message}]` };
        return copy;
      });
    }
  }

  console.log(messages, "messages")

  return (
    <div style={{ maxWidth: 800, margin: "24px auto", fontFamily: "Arial, sans-serif" }}>
      <h2>Ollama Stream Chat (React)</h2>

      <div style={{ border: "1px solid #ddd", padding: 12, minHeight: 300 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ margin: "8px 0" }}>
            <div style={{ fontSize: 12, color: "#666" }}>{m.role}</div>
            <div style={{
              background: m.role === "user" ? "#e6f7ff" : "#f7f7f7",
              padding: 8, borderRadius: 6, whiteSpace: "pre-wrap"
            }}>{m.text}</div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Type your message..."
          style={{ flex: 1, padding: 8, fontSize: 14 }}
        />
        <button onClick={sendMessage} style={{ padding: "8px 12px" }}>Send</button>
        <button onClick={handleStop} style={{ padding: "8px 12px" }}>Stop</button>
      </div>
    </div>
  );
}
