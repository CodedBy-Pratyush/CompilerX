// Judge answer-checking tests.
// Run from backend folder: npm test
// No database, no API keys, no internet needed for these tests.

const test = require("node:test");
const assert = require("node:assert");
const { isCorrect, extractAnswer } = require("../dsa/services/judgeService");

test("exact checker: same answer passes, different answer fails", () => {
  assert.strictEqual(isCorrect("__ANSWER__[0,1]", [0, 1]), true);
  assert.strictEqual(isCorrect("__ANSWER__[0,2]", [0, 1]), false);
  assert.strictEqual(isCorrect("__ANSWER__6", 6), true);
  assert.strictEqual(isCorrect('__ANSWER__"abc"', "abc"), true);
  assert.strictEqual(isCorrect("__ANSWER__true", true), true);
});

test("exact checker: order matters when checker is exact", () => {
  // Move Zeroes [1,3,12,0,0] in another order is NOT correct.
  assert.strictEqual(isCorrect("__ANSWER__[0,0,1,3,12]", [1, 3, 12, 0, 0]), false);
});

test("anyOrder checker: Two Sum [1,0] is correct for expected [0,1]", () => {
  assert.strictEqual(isCorrect("__ANSWER__[1,0]", [0, 1], "anyOrder"), true);
  assert.strictEqual(isCorrect("__ANSWER__[0,1]", [0, 1], "anyOrder"), true);
  // Wrong values still fail, and duplicates are counted.
  assert.strictEqual(isCorrect("__ANSWER__[0,2]", [0, 1], "anyOrder"), false);
  assert.strictEqual(isCorrect("__ANSWER__[1,1]", [0, 1], "anyOrder"), false);
});

test("debug prints before the answer do not break a correct answer", () => {
  const output = "debug: checking nums\ndebug: found pair\n__ANSWER__[1,0]";
  assert.strictEqual(isCorrect(output, [0, 1], "anyOrder"), true);
});

test("debug print without newline still works (marker is searched)", () => {
  const output = "debug without newline__ANSWER__[0,1]";
  assert.strictEqual(isCorrect(output, [0, 1]), true);
});

test("no valid JSON answer means wrong answer, not a crash", () => {
  assert.strictEqual(isCorrect("hello", [0, 1]), false);
  assert.strictEqual(isCorrect("", 6), false);
  assert.strictEqual(extractAnswer("hello").found, false);
});
