import React from "react";
import { formatValue } from "./TestCasePanel";

// Shows the result of Run (example tests + custom output) or
// Submit (all tests). result comes from the backend judge.
const VerdictPanel = ({ result, isSubmit }) => {
  if (!result) return null;

  const accepted = result.verdict === "Accepted";

  return (
    <div className="border-t border-border p-4">
      <p
        className={`m-0 text-lg font-semibold ${
          accepted ? "verdict-accepted" : "verdict-failed"
        }`}
      >
        {result.verdict}
        {!accepted && result.failedIndex >= 0 && (
          <span className="text-sm font-normal text-muted">
            {" "}
            on test {result.failedIndex + 1}
          </span>
        )}
      </p>
      <p className="mt-1 text-sm text-muted">
        {result.passed} / {result.total} test cases passed
        {isSubmit ? "" : " (example tests)"}
      </p>

      <div className="mt-3 flex flex-col gap-2">
        {result.results.map((testResult, index) => (
          <div key={index} className="dsa-block">
            <span className={testResult.passed ? "verdict-accepted" : "verdict-failed"}>
              {testResult.passed ? "✓" : "✗"} Test {index + 1}
              {testResult.hidden ? " (hidden)" : ""}
            </span>
            {!testResult.hidden && (
              <>
                {"\n"}Input:{" "}
                {testResult.args.map((arg) => formatValue(arg)).join(", ")}
                {"\n"}Expected: {formatValue(testResult.expected)}
                {"\n"}Output: {testResult.output || "(no output)"}
              </>
            )}
          </div>
        ))}

        {result.custom && (
          <div className="dsa-block">
            Custom input output:{"\n"}
            {result.custom.output || "(no output)"}
          </div>
        )}
      </div>
    </div>
  );
};

export default VerdictPanel;
