// "Fix with AI" feature.
// Step 1 (this file): build the prompt from the user's code + request.
// Step 2 (aiProviderService.js): send the prompt to Gemini or Groq.
// Provider choice and validation also live in aiProviderService.js,
// so both AI features follow the exact same rule.

const { generateAIResponse } = require("./aiProviderService");

function createPrompt(code, prompt) {
  return `
You are a coding assistant.

User request:
${prompt}

Code:
\`\`\`
${code}
\`\`\`

Fix or update the code according to the request.

Return the complete updated code first.
Then give a short explanation of what you changed.
`;
}

async function fixCodeWithAI({ code, prompt, provider }) {
  const ai = await generateAIResponse(provider, createPrompt(code, prompt));

  if (!ai.text) throw new Error("AI returned no response");
  return { provider: ai.provider, result: ai.text };
}

module.exports = { fixCodeWithAI };
