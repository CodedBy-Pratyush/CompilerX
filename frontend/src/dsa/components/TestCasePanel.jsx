import React, { useState } from "react";

// Shows example test cases as tabs, plus a Custom tab where the user
// types their own input. Every parameter gets its own field, so the
// input format is always clear.

// How a value is shown in a field, e.g. [2,7,11,15] or 9 or hello.
export function formatValue(value) {
  return typeof value === "string" ? value : JSON.stringify(value);
}

// Turn the text in custom fields back into real values for the backend.
// Returns null if something cannot be parsed.
export function parseCustomArgs(spec, customValues) {
  const args = [];
  for (const param of spec.params) {
    const text = (customValues[param.name] ?? "").trim();
    try {
      if (param.type === "int") {
        const number = Number(text);
        if (text === "" || !Number.isInteger(number)) return null;
        args.push(number);
      } else if (param.type === "bool") {
        args.push(text === "true");
      } else if (param.type === "string") {
        args.push(customValues[param.name] ?? "");
      } else if (param.type === "int[]") {
        if (text === "" || text === "[]") args.push([]);
        else if (text.startsWith("[")) args.push(JSON.parse(text));
        else args.push(text.split(",").map((part) => Number(part.trim())));
      } else if (param.type === "string[]") {
        if (text === "" || text === "[]") args.push([]);
        else if (text.startsWith("[")) args.push(JSON.parse(text));
        else args.push(text.split(",").map((part) => part.trim()));
      }
    } catch {
      return null;
    }
  }
  return args;
}

const TestCasePanel = ({ problem, customValues, setCustomValues }) => {
  const [selected, setSelected] = useState(0); // example index, or "custom"
  const examples = problem.examples;

  return (
    <div className="border-t border-border p-4">
      <p className="m-0 pb-3 text-[11px] font-semibold uppercase tracking-wide text-muted">
        Test Cases
      </p>

      <div className="flex flex-wrap gap-2">
        {examples.map((example, index) => (
          <button
            key={index}
            onClick={() => setSelected(index)}
            className={`dsa-chip ${selected === index ? "dsa-chip-active" : ""}`}
          >
            Case {index + 1}
          </button>
        ))}
        <button
          onClick={() => setSelected("custom")}
          className={`dsa-chip ${selected === "custom" ? "dsa-chip-active" : ""}`}
        >
          + Custom
        </button>
      </div>

      <div className="mt-3 flex flex-col gap-2">
        {selected !== "custom" ? (
          <>
            {problem.spec.params.map((param, index) => (
              <div key={param.name} className="dsa-block">
                {param.name} = {formatValue(examples[selected].args[index])}
              </div>
            ))}
            <div className="dsa-block">
              Expected = {formatValue(examples[selected].expected)}
            </div>
          </>
        ) : (
          <>
            {problem.spec.params.map((param) => (
              <label key={param.name} className="flex items-center gap-3 text-sm">
                <span className="w-24 shrink-0 font-mono text-muted">
                  {param.name} =
                </span>
                {param.type === "bool" ? (
                  <select
                    value={customValues[param.name] ?? "true"}
                    onChange={(e) =>
                      setCustomValues({ ...customValues, [param.name]: e.target.value })
                    }
                    className="h-9 flex-1 rounded-md border border-border bg-surface px-3 text-white outline-none"
                  >
                    <option value="true">true</option>
                    <option value="false">false</option>
                  </select>
                ) : (
                  <input
                    value={customValues[param.name] ?? ""}
                    onChange={(e) =>
                      setCustomValues({ ...customValues, [param.name]: e.target.value })
                    }
                    placeholder={
                      param.type === "int[]"
                        ? "[1, 2, 3]"
                        : param.type === "string[]"
                          ? '["a", "b"]'
                          : param.type
                    }
                    className="h-9 min-w-0 flex-1 rounded-md border border-border bg-surface px-3 font-mono text-white outline-none focus:border-[#555555]"
                  />
                )}
              </label>
            ))}
            <p className="m-0 text-xs text-muted">
              Press Run to see the output for your custom input.
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default TestCasePanel;
