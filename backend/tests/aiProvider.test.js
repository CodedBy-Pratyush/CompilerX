// AI provider tests with a fake fetch. No real API key or internet.
// Run from backend folder: npm test

const test = require("node:test");
const assert = require("node:assert");
const { generateAIResponse, chooseProvider } = require("../services/aiProviderService");

test("wrong provider name is an error, never a silent fallback", async () => {
  assert.throws(() => chooseProvider("gemni"), /Invalid AI provider/);
  await assert.rejects(() => generateAIResponse("openai", "hi"), /Invalid AI provider/);
});

test("no provider given uses AI_PROVIDER from env", () => {
  process.env.AI_PROVIDER = "groq";
  assert.strictEqual(chooseProvider(undefined), "groq");
  delete process.env.AI_PROVIDER;
  assert.strictEqual(chooseProvider(undefined), "gemini");
});

test("gemini: key goes in header, never in the URL", async () => {
  process.env.GEMINI_API_KEY = "test-key";
  let seenUrl = "";
  let seenHeaders = {};
  global.fetch = async (url, options) => {
    seenUrl = url;
    seenHeaders = options.headers;
    assert.ok(options.signal, "fetch must receive a timeout signal");
    return {
      ok: true,
      json: async () => ({ candidates: [{ content: { parts: [{ text: "gemini-ok" }] } }] }),
    };
  };

  const ai = await generateAIResponse("gemini", "hi");
  assert.deepStrictEqual(ai, { provider: "gemini", text: "gemini-ok" });
  assert.strictEqual(seenUrl.includes("test-key"), false);
  assert.strictEqual(seenHeaders["x-goog-api-key"], "test-key");
});

test("groq: returns provider and text", async () => {
  process.env.GROQ_API_KEY = "test-key";
  global.fetch = async () => ({
    ok: true,
    json: async () => ({ choices: [{ message: { content: "groq-ok" } }] }),
  });

  const ai = await generateAIResponse("groq", "hi");
  assert.deepStrictEqual(ai, { provider: "groq", text: "groq-ok" });
});

test("timeout abort becomes a clear timeout error", async () => {
  process.env.GEMINI_API_KEY = "test-key";
  global.fetch = async () => {
    const error = new Error("aborted");
    error.name = "AbortError";
    throw error;
  };
  await assert.rejects(() => generateAIResponse("gemini", "hi"), /timed out/);
});

test("missing API key gives a safe error, not the key name to users", async () => {
  delete process.env.GEMINI_API_KEY;
  await assert.rejects(
    () => generateAIResponse("gemini", "hi"),
    /AI is not configured/
  );
});
