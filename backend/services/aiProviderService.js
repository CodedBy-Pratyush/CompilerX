// One shared place to call the AI providers (Gemini and Groq).
// Who uses this file?
// 1. aiService.js             -> "Fix with AI" in the editor
// 2. dsa/aiFeedbackService.js -> AI feedback after a DSA submit
// Both features only build their own prompt. The actual API call
// happens here, so we learn and rebuild this pattern only once.
// Env rule in this file: every process.env value is read inside a
// function, at call time. Nothing is read at the top of the file.

const AI_TIMEOUT_MS = 30000; // stop waiting for AI after 30 seconds

// Decide the provider in ONE place, for both callers.
// No provider given -> AI_PROVIDER from .env, else Gemini.
// A wrong provider name is an error, never a silent fallback.
function chooseProvider(provider) {
  const selected = (provider || process.env.AI_PROVIDER || "gemini").trim().toLowerCase();
  if (selected !== "gemini" && selected !== "groq") {
    throw new Error("Invalid AI provider. Use gemini or groq.");
  }
  return selected;
}

// POST JSON to a provider with a time limit, return the parsed JSON.
// Provider errors are logged on the server; the user gets a safe message.
async function postJson(providerName, url, headers, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const data = await response.json();
    if (!response.ok) {
      console.error(providerName + " API error:", data?.error?.message || response.status);
      throw new Error(providerName + " API error. Please try again.");
    }
    return data;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("AI request timed out. Please try again.");
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-3.6-flash";
  if (!apiKey) {
    console.error("GEMINI_API_KEY is missing in backend/.env");
    throw new Error("AI is not configured on the server.");
  }
  // Key goes in a header, never in the URL. URLs get logged,
  // and a logged URL would leak the key.
  const data = await postJson(
    "Gemini",
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    { "x-goog-api-key": apiKey },
    { contents: [{ parts: [{ text: prompt }] }] }
  );
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

async function callGroq(prompt) {
  const apiKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
  if (!apiKey) {
    console.error("GROQ_API_KEY is missing in backend/.env");
    throw new Error("AI is not configured on the server.");
  }
  const data = await postJson(
    "Groq",
    "https://api.groq.com/openai/v1/chat/completions",
    { Authorization: `Bearer ${apiKey}` },
    { model, messages: [{ role: "user", content: prompt }], temperature: 0.3 }
  );
  return data?.choices?.[0]?.message?.content || "";
}

// Main function both features call. Returns the provider used AND
// the AI text, so callers never guess which provider actually ran.
async function generateAIResponse(provider, prompt) {
  const selected = chooseProvider(provider);
  const text = selected === "groq" ? await callGroq(prompt) : await callGemini(prompt);
  return { provider: selected, text };
}

module.exports = { generateAIResponse, chooseProvider };
