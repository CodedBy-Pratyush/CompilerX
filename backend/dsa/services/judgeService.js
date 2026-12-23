// Judge service: runs the user's code against test cases and
// decides the verdict. AI is never used here.
//
// Flow for every test case:
// 1. driverGenerator joins the user's function + hidden driver
// 2. existing runCode() sends the full program to OnlineCompiler.io
//    with the test input as JSON, e.g. [[2,7,11,15], 9]
// 3. We compare the printed JSON answer with the expected answer
//
// Tests run 4 at a time because the free execution plan allows
// 4 runs at once.

const { runCode } = require("../../services/executionService");
const { buildFullCode } = require("./driverGenerator");

// Compare printed output with expected answer as JSON values,
// so [0, 1] and [0,1] are treated as the same answer.
function isCorrect(output, expected) {
  try {
    return JSON.stringify(JSON.parse(output.trim())) === JSON.stringify(expected);
  } catch {
    return output.trim() === JSON.stringify(expected);
  }
}

const VERDICTS = {
  compile_error: "Compilation Error",
  runtime_error: "Runtime Error",
  timeout: "Time Limit Exceeded",
  error: "Runtime Error",
};

// Run one test case. Returns a simple result object.
async function runOneTest(fullCode, language, test) {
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

  const passed = isCorrect(result.output, test.expected);
  return {
    passed,
    verdict: passed ? "Accepted" : "Wrong Answer",
    output: result.output.trim(),
  };
}

// Run a list of tests (example tests for Run, all tests for Submit).
async function judgeTests({ problem, language, code, tests }) {
  const fullCode = buildFullCode(language, problem.spec, code);
  const results = [];

  for (let i = 0; i < tests.length; i += 4) {
    const batch = tests.slice(i, i + 4);
    const batchResults = await Promise.all(
      batch.map((test) => runOneTest(fullCode, language, test))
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
  return { type: result.type, output: result.output || "" };
}

module.exports = { judgeTests, runCustomInput, isCorrect };
