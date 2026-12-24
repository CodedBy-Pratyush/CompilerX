// Driver tests: the generated program must print __ANSWER__ before
// the answer, in every language, and a real run with debug prints
// plus reversed Two Sum indices must be judged correct.
// Run from backend folder: npm test

const test = require("node:test");
const assert = require("node:assert");
const { execFileSync } = require("node:child_process");
const { getProblem } = require("../dsa/data/problems");
const { buildFullCode } = require("../dsa/services/driverGenerator");
const { isCorrect } = require("../dsa/services/judgeService");

test("every language driver prints the __ANSWER__ marker", () => {
  const problem = getProblem("two-sum");
  for (const language of ["javascript", "python", "java", "cpp"]) {
    const code = buildFullCode(language, problem.spec, "// user code");
    assert.ok(code.includes("__ANSWER__"), `${language} driver missing marker`);
  }
});

test("real JS run: debug print + [1,0] answer is accepted for Two Sum", () => {
  const problem = getProblem("two-sum");
  const userCode = `
function twoSum(nums, target) {
  console.log("debug: starting");
  return [1, 0];
}`;
  const fullCode = buildFullCode("javascript", problem.spec, userCode);
  const output = execFileSync("node", ["-e", fullCode], {
    input: JSON.stringify([[2, 7, 11, 15], 9]),
    encoding: "utf8",
  });
  assert.strictEqual(isCorrect(output, [0, 1], problem.checker), true);
});
