// Code execution uses the Judge0-compatible API of OnlineCompiler.io.
// Its free plan gives 100,000 runs/month with no credit card, and it
// understands the same language ids and responses as Judge0.
// The free public Judge0 server (ce.judge0.com) goes down often, so we
// do not depend on it anymore.
//
// Needed in backend/.env (and in Render Environment for production):
//   JUDGE0_API_URL=https://api.onlinecompiler.io/api/judge0
//   JUDGE0_API_KEY=your_onlinecompiler_api_key
const JUDGE0_API_URL = (
  process.env.JUDGE0_API_URL || "https://api.onlinecompiler.io/api/judge0"
).replace(/\/$/, "");
const JUDGE0_API_KEY = process.env.JUDGE0_API_KEY || "";
const REQUEST_TIMEOUT_MS = 15000;

const LANGUAGE_IDS = {
  javascript: 63, // Node.js
  python: 71,     // Python 3
  java: 62,       // OpenJDK
  c: 50,          // GCC
  cpp: 54,        // GCC (C++)
};

function statusToType(statusId) {
  if (statusId === 3) return "success";
  if (statusId === 5) return "timeout";
  if (statusId === 6) return "compile_error";
  if (statusId >= 7 && statusId <= 12) return "runtime_error";
  return "error";
}

// OnlineCompiler.io takes the key in the X-Auth-Token header.
// (If JUDGE0_API_URL is ever pointed at RapidAPI, its headers are sent.)
function buildHeaders() {
  const headers = {
    "Content-Type": "application/json",
  };

  if (JUDGE0_API_KEY) {
    const host = new URL(JUDGE0_API_URL).hostname;
    if (host.includes("rapidapi")) {
      headers["X-RapidAPI-Key"] = JUDGE0_API_KEY;
      headers["X-RapidAPI-Host"] = host;
    } else {
      headers["X-Auth-Token"] = JUDGE0_API_KEY;
    }
  }

  return headers;
}

// One HTTP call to Judge0. Throws an error if Judge0 does not answer OK.
async function judge0Request(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${JUDGE0_API_URL}${path}`, {
      ...options,
      headers: buildHeaders(),
      signal: controller.signal,
    });

    if (!response.ok) {
      const text = await response.text();
      console.error(`Judge0 HTTP ${response.status}:`, text.slice(0, 300));
      throw new Error(`Judge0 responded with HTTP ${response.status}`);
    }

    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Step 1: send the code to Judge0, it gives back a token.
// Step 2: keep asking with that token until the result is ready.
// (wait=true is not reliable on every Judge0 host, polling always works.)
async function submitToJudge0(languageId, code, stdin) {
  const submission = await judge0Request(
    "/submissions?base64_encoded=false&wait=false",
    {
      method: "POST",
      body: JSON.stringify({
        source_code: code || "",
        language_id: languageId,
        stdin: stdin || "",
      }),
    }
  );

  // Status 1 = In Queue, 2 = Processing. Anything above 2 is finished.
  for (let attempt = 0; attempt < 30; attempt++) {
    const result = await judge0Request(
      `/submissions/${submission.token}?base64_encoded=false`
    );

    if (result.status?.id > 2) {
      return result;
    }

    await sleep(1000);
  }

  throw new Error("Judge0 result timed out");
}

async function runCode({ language, code, stdin }) {
  const languageId = LANGUAGE_IDS[language];

  if (!languageId) {
    return { success: false, type: "error", output: "Unsupported language" };
  }

  try {
    const result = await submitToJudge0(languageId, code, stdin);
    const type = statusToType(result.status?.id);

    if (type === "success") {
      return { success: true, type: "success", output: result.stdout || "" };
    }

    if (type === "compile_error") {
      return {
        success: false,
        type,
        output: result.compile_output || "Compilation failed.",
      };
    }

    if (type === "timeout") {
      return { success: false, type, output: "Execution timed out." };
    }

    if (type === "runtime_error") {
      return {
        success: false,
        type,
        output: result.stderr || result.message || "Runtime error.",
      };
    }

    return {
      success: false,
      type: "error",
      output:
        result.stderr ||
        result.message ||
        result.status?.description ||
        "Something went wrong while running your code.",
    };
  } catch (error) {
    console.error("Judge0 execution failed:", error.message);

    if (error.name === "AbortError" || error.message.includes("timed out")) {
      return { success: false, type: "timeout", output: "Execution timed out." };
    }

    if (error.message.includes("HTTP 429")) {
      return {
        success: false,
        type: "error",
        output: "Code execution limit reached. Please try again later.",
      };
    }

    return {
      success: false,
      type: "error",
      output: "Could not reach the code execution service. Please try again.",
    };
  }
}

module.exports = { runCode };
