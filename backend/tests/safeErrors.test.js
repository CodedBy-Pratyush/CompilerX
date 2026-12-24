// Guard test: controllers must never send raw error.message to the
// user. Real errors are logged on the server; users get a fixed
// safe message. This reads the controller files as text and fails
// if the unsafe pattern comes back.
// Run from backend folder: npm test

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

test("no controller sends raw error.message in a response", () => {
  const files = [
    "../controllers/authController.js",
    "../controllers/projectController.js",
    "../controllers/aiController.js",
    "../controllers/executionController.js",
    "../app.js",
  ];
  for (const file of files) {
    const code = fs.readFileSync(path.join(__dirname, file), "utf8");
    assert.strictEqual(code.includes("msg: error.message"), false, file);
    assert.strictEqual(code.includes("output: error.message"), false, file);
    assert.strictEqual(code.includes("msg: err.message"), false, file);
  }
});
