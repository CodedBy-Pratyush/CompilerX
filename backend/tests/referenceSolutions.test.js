// Every problem, every test case: the reference solution's answer
// must be accepted by the judge. This proves the expected outputs
// in problems.js are right and the checker accepts correct answers.
// Run from backend folder: npm test

const test = require("node:test");
const assert = require("node:assert");
const { PROBLEMS } = require("../dsa/data/problems");
const { REFERENCE_SOLUTIONS } = require("../dsa/data/referenceSolutions");
const { isCorrect } = require("../dsa/services/judgeService");

test("there are 30 problems and every one has a reference solution", () => {
  assert.strictEqual(PROBLEMS.length, 30);
  for (const problem of PROBLEMS) {
    assert.ok(REFERENCE_SOLUTIONS[problem.slug], `missing solution: ${problem.slug}`);
    assert.strictEqual(problem.tests.length, 8, `${problem.slug} should have 8 tests`);
  }
});

test("all 240 reference answers are accepted by the judge", () => {
  let checked = 0;
  for (const problem of PROBLEMS) {
    const solve = REFERENCE_SOLUTIONS[problem.slug];
    for (const testCase of problem.tests) {
      // Deep-copy args: some solutions change the input array.
      const args = JSON.parse(JSON.stringify(testCase.args));
      const answer = solve(...args);
      const printed = "__ANSWER__" + JSON.stringify(answer);
      assert.strictEqual(
        isCorrect(printed, testCase.expected, problem.checker),
        true,
        `${problem.slug} failed for args ${JSON.stringify(testCase.args)}`
      );
      checked++;
    }
  }
  assert.strictEqual(checked, 240);
});
