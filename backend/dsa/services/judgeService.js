// Judge service: runs the user's code against test cases and
// decides the verdict. AI is never used here.
//
// Flow: driverGenerator joins user function + hidden driver,
// runCode() sends it to OnlineCompiler.io with JSON input, the
// driver prints __ANSWER__ + answer JSON, and we compare only the
// text after the LAST __ANSWER__ (debug prints cannot break a
// correct answer) using the problem's checker type.
// Tests run 4 at a time (free plan allows 4 runs at once).

const { runCode } = require("../../services/executionService");
const { buildFullCode } = require("./driverGenerator");

const ANSWER_MARKER = "__ANSWER__";

// Take the real answer out of everything the program printed.
// Returns { found, value, text }: value is the parsed JSON answer,
// text is the answer as printed (for showing in the UI).
function extractAnswer(output) {
  const index = output.lastIndexOf(ANSWER_MARKER);
  const text = (index === -1 ? output : output.slice(index + ANSWER_MARKER.length)).trim();

  try {
    return { found: true, value: JSON.parse(text), text };
  } catch {
    return { found: false, value: null, text };
  }
}

// Remove the marker for custom-input runs, where the user should
// see their own prints plus the answer, without our marker.
function removeMarker(output) {
  const index = output.lastIndexOf(ANSWER_MARKER);
  if (index === -1) return output.trim();
  return (output.slice(0, index) + output.slice(index + ANSWER_MARKER.length)).trim();
}

// Is the printed answer correct? Checker type comes from the
// problem data (problems.js) — the general approach for all questions:
// - "exact" (default): match exactly, order matters (most problems).
// - "anyOrder": same array values any order (Two Sum [1,0] = [0,1]).
// Future multiple-answer problem = one checker line in problems.js.
// A truly new answer kind (e.g. decimal tolerance) = one new
// checker type here, in this one function.
function isCorrect(output, expected, checker = "exact") {
  const answer = extractAnswer(output);
  if (!answer.found) return false;

  if (checker === "anyOrder" && Array.isArray(answer.value) && Array.isArray(expected)) {
    // Compare as sorted copies, so order does not matter but
    // every value must still be present the same number of times.
    const sortedCopy = (arr) => arr.map((v) => JSON.stringify(v)).sort();
    return JSON.stringify(sortedCopy(answer.value)) === JSON.stringify(sortedCopy(expected));
  }

  // Exact compare as JSON values, so [0, 1] and [0,1] are the same.
  return JSON.stringify(answer.value) === JSON.stringify(expected);
}

const VERDICTS = {
  compile_error: "Compilation Error",
  runtime_error: "Runtime Error",
  timeout: "Time Limit Exceeded",
  error: "Runtime Error",
};

// Run one test case. Returns a simple result object.
async function runOneTest(fullCode, language, test, checker) {
  const result = await runCode({
    language,
    code: fullCode,
    stdin: JSON.stringify(test.args),
  });

  if (result.type !== "success") {
    return {
      passed: false,
      verdict: VERDICTS[result.type] || "Runtime Error",
      output: result.output || "",
    };
  }

  const passed = isCorrect(result.output, test.expected, checker);
  return {
    passed,
    verdict: passed ? "Accepted" : "Wrong Answer",
    // Show the clean answer in the UI, not debug prints or marker.
    output: extractAnswer(result.output).text,
  };
}

// Run a list of tests (example tests for Run, all tests for Submit).
async function judgeTests({ problem, language, code, tests }) {
  const fullCode = buildFullCode(language, problem.spec, code);
  const results = [];

  for (let i = 0; i < tests.length; i += 4) {
    const batch = tests.slice(i, i + 4);
    const batchResults = await Promise.all(
      batch.map((test) => runOneTest(fullCode, language, test, problem.checker))
    );
    results.push(...batchResults);
  }

  const passed = results.filter((result) => result.passed).length;
  const firstFailure = results.find((result) => !result.passed);

  return {
    verdict: firstFailure ? firstFailure.verdict : "Accepted",
    passed,
    total: tests.length,
    // Index of the first failed test (for "Wrong Answer on test 3").
    failedIndex: firstFailure ? results.indexOf(firstFailure) : -1,
    results,
  };
}

// Custom input run: only show the output, no verdict.
async function runCustomInput({ problem, language, code, args }) {
  const fullCode = buildFullCode(language, problem.spec, code);
  const result = await runCode({
    language,
    code: fullCode,
    stdin: JSON.stringify(args),
  });
  return { type: result.type, output: removeMarker(result.output || "") };
}

module.exports = { judgeTests, runCustomInput, isCorrect, extractAnswer };
