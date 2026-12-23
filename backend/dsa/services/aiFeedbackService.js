// AI feedback service: runs AFTER submit, only for learning.
// It never decides the verdict - test cases already did that.
// It tells the user their complexity, the optimal complexity, the
// optimal approach, and (if their solution is not optimal) the
// optimal solution code in the same language.
//
// Uses the same provider setup as the existing AI fix feature:
// AI_PROVIDER (gemini or groq) + GEMINI_API_KEY / GROQ_API_KEY.
// If no key is set, it returns available: false and the verdict
// still works normally.

const LANGUAGE_NAMES = {
  java: "Java",
  python: "Python",
  javascript: "JavaScript",
  cpp: "C++",
};

function buildPrompt(problem, language, code, verdict) {
  return `
You are a DSA mentor reviewing a student's solution.

Problem: ${problem.title}
${problem.statement}
The function signature is ${problem.spec.functionName} with parameters ${problem.spec.params
    .map((param) => param.name)
    .join(", ")}.
Judge verdict: ${verdict}
Language: ${LANGUAGE_NAMES[language]}

Student code:
\`\`\`
${code}
\`\`\`

Reply with ONLY a JSON object, no extra text, in exactly this shape:
{
  "isOptimal": true or false,
  "userComplexity": "Time O(...), Space O(...)",
  "optimalComplexity": "Time O(...), Space O(...)",
  "approach": "2-3 simple lines explaining the optimal approach and what the student can improve",
  "optimalCode": "complete optimal solution code in ${LANGUAGE_NAMES[language]} with the same function signature, or empty string if the student solution is already optimal"
}
`;
}

async function callGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is missing");
  const model = process.env.GEMINI_MODEL || "gemini-3.6-flash";

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    }
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error?.message || "Gemini API error");
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

async function callGroq(prompt) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("GROQ_API_KEY is missing");
  const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error?.message || "Groq API error");
  return data?.choices?.[0]?.message?.content || "";
}

// AI sometimes wraps JSON in ```json fences. Take the {...} part only.
function parseFeedback(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("AI returned no JSON");
  const feedback = JSON.parse(text.slice(start, end + 1));

  return {
    available: true,
    isOptimal: Boolean(feedback.isOptimal),
    userComplexity: feedback.userComplexity || "",
    optimalComplexity: feedback.optimalComplexity || "",
    approach: feedback.approach || "",
    // Optimal code is only shown when the solution is not optimal.
    optimalCode: feedback.isOptimal ? "" : feedback.optimalCode || "",
  };
}

async function getAiFeedback({ problem, language, code, verdict }) {
  const provider = (process.env.AI_PROVIDER || "gemini").toLowerCase();
  const prompt = buildPrompt(problem, language, code, verdict);

  try {
    const text = provider === "groq" ? await callGroq(prompt) : await callGemini(prompt);
    if (!text) throw new Error("AI returned no response");
    return parseFeedback(text);
  } catch (error) {
    console.error("DSA AI feedback failed:", error.message);
    return {
      available: false,
      message:
        "AI feedback is not available right now. Your verdict above is still correct.",
    };
  }
}

module.exports = { getAiFeedback, parseFeedback };
