import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Editor2 from "@monaco-editor/react";
import { FiArrowLeft, FiPlay } from "react-icons/fi";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";
import TestCasePanel, { formatValue, parseCustomArgs } from "../components/TestCasePanel";
import VerdictPanel from "../components/VerdictPanel";
import AiFeedbackPanel from "../components/AiFeedbackPanel";
import {
  getProblem,
  runProblem,
  submitProblem,
  getAiFeedback,
} from "../services/dsaApi";
import "../dsa.css";

const LANGUAGE_LABELS = {
  java: "Java",
  python: "Python",
  javascript: "JavaScript",
  cpp: "C++",
};

// Same Monaco colours as the main editor page.
const setEditorTheme = (monaco) => {
  monaco.editor.defineTheme("compilex-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#0a0a0a",
      "editorLineNumber.foreground": "#55575a",
      "editorLineNumber.activeForeground": "#a3a3a3",
      "editor.lineHighlightBackground": "#141516",
    },
  });
};

const ProblemPage = () => {
  const { slug } = useParams();

  const [problem, setProblem] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [tab, setTab] = useState("description"); // description | submissions
  const [showHint, setShowHint] = useState(false);

  const [language, setLanguage] = useState("java");
  const [codes, setCodes] = useState({}); // code per language, edits are kept
  const [customValues, setCustomValues] = useState({});

  const [result, setResult] = useState(null);
  const [isSubmitResult, setIsSubmitResult] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [feedback, setFeedback] = useState(null);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { ok, data } = await getProblem(slug);
      if (!ok) {
        toast.error(data?.msg || "Could not load problem");
        return;
      }
      setProblem(data.problem);
      setSubmissions(data.submissions);
      setCodes(data.problem.starterCode);

      // Custom input fields start with the first example's values.
      const firstExample = data.problem.examples[0];
      const values = {};
      data.problem.spec.params.forEach((param, index) => {
        values[param.name] = formatValue(firstExample.args[index]);
      });
      setCustomValues(values);
    };
    load();
  }, [slug]);

  if (!problem) {
    return (
      <div className="min-h-screen bg-bg">
        <Navbar />
        <p className="px-6 py-10 text-sm text-muted">Loading problem...</p>
      </div>
    );
  }

  const code = codes[language] || "";

  const handleRun = async () => {
    const customArgs = parseCustomArgs(problem.spec, customValues);
    if (!customArgs) {
      toast.error("Custom input format is wrong. Check the fields below the editor.");
      return;
    }
    setIsRunning(true);
    setFeedback(null);
    const { ok, data } = await runProblem(slug, language, code, customArgs);
    setIsRunning(false);
    if (!ok) {
      toast.error(data?.msg || "Could not run your code");
      return;
    }
    setResult(data);
    setIsSubmitResult(false);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setFeedback(null);
    const { ok, data } = await submitProblem(slug, language, code);
    setIsSubmitting(false);
    if (!ok) {
      toast.error(data?.msg || "Could not submit your code");
      return;
    }
    setResult(data);
    setIsSubmitResult(true);

    // Refresh submission history, then ask AI for feedback.
    const refreshed = await getProblem(slug);
    if (refreshed.ok) setSubmissions(refreshed.data.submissions);

    setIsLoadingFeedback(true);
    const feedbackResponse = await getAiFeedback(slug, language, code, data.verdict);
    setIsLoadingFeedback(false);
    if (feedbackResponse.ok) setFeedback(feedbackResponse.data.feedback);
  };

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      <div className="flex flex-col lg:flex-row">
        {/* Left: statement / submissions */}
        <section className="w-full border-b border-border p-5 lg:h-[calc(100vh-48px)] lg:w-[42%] lg:overflow-y-auto lg:border-b-0 lg:border-r">
          <Link to="/practice" className="flex items-center gap-2 text-sm text-muted hover:text-white">
            <FiArrowLeft /> All problems
          </Link>

          <h1 className="mt-4 text-[22px] font-semibold tracking-tight">
            {problem.title}
          </h1>
          <p className="mt-1 text-sm text-muted">
            <span className={`difficulty-${problem.difficulty.toLowerCase()}`}>
              {problem.difficulty}
            </span>{" "}
            · {problem.topic} ·{" "}
            <a
              href={problem.link}
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-white"
            >
              Striver / LeetCode link
            </a>
          </p>

          <div className="mt-5 flex gap-2">
            <button
              onClick={() => setTab("description")}
              className={`dsa-chip ${tab === "description" ? "dsa-chip-active" : ""}`}
            >
              Description
            </button>
            <button
              onClick={() => setTab("submissions")}
              className={`dsa-chip ${tab === "submissions" ? "dsa-chip-active" : ""}`}
            >
              Submissions ({submissions.length})
            </button>
          </div>

          {tab === "description" ? (
            <div className="mt-4">
              <p className="text-sm leading-6 text-[#e5e5e5]">{problem.statement}</p>

              {problem.examples.map((example, index) => (
                <div key={index} className="dsa-block mt-3">
                  Example {index + 1}
                  {"\n"}Input:{" "}
                  {problem.spec.params
                    .map((param, i) => `${param.name} = ${formatValue(example.args[i])}`)
                    .join(", ")}
                  {"\n"}Output: {formatValue(example.expected)}
                </div>
              ))}

              <p className="mt-5 text-[11px] font-semibold uppercase tracking-wide text-muted">
                Constraints
              </p>
              <ul className="mt-2 list-disc pl-5 text-sm leading-6 text-[#d4d4d4]">
                {problem.constraints.map((constraint) => (
                  <li key={constraint}>{constraint}</li>
                ))}
              </ul>

              <button
                onClick={() => setShowHint(!showHint)}
                className="btnNormal btn-outline mt-5 !w-fit px-4 py-2 text-sm"
              >
                {showHint ? "Hide Hint" : "Show Hint"}
              </button>
              {showHint && (
                <p className="mt-3 text-sm leading-6 text-[#d4d4d4]">{problem.hint}</p>
              )}
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-2">
              {submissions.length === 0 ? (
                <p className="text-sm text-muted">No submissions yet. Submit your first solution.</p>
              ) : (
                submissions.map((submission) => (
                  <div
                    key={submission._id}
                    className="flex items-center justify-between rounded-md border border-border bg-surface px-4 py-3 text-sm"
                  >
                    <span
                      className={
                        submission.verdict === "Accepted"
                          ? "verdict-accepted font-medium"
                          : "verdict-failed font-medium"
                      }
                    >
                      {submission.verdict}
                    </span>
                    <span className="text-muted">
                      {LANGUAGE_LABELS[submission.language] || submission.language} ·{" "}
                      {submission.passed}/{submission.total} ·{" "}
                      {new Date(submission.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </section>

        {/* Right: editor + test cases + result */}
        <section className="w-full lg:h-[calc(100vh-48px)] lg:w-[58%] lg:overflow-y-auto">
          <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2.5">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="h-9 rounded-md border border-border bg-surface px-2 text-sm text-white outline-none"
            >
              {problem.languages.map((lang) => (
                <option key={lang} value={lang}>
                  {LANGUAGE_LABELS[lang]}
                </option>
              ))}
            </select>

            <div className="ml-auto flex gap-2">
              <button
                onClick={handleRun}
                disabled={isRunning || isSubmitting}
                className="btnNormal btn-outline flex !w-fit items-center gap-1.5 px-4 py-2 text-sm disabled:opacity-50"
              >
                <FiPlay /> {isRunning ? "Running..." : "Run"}
              </button>
              <button
                onClick={handleSubmit}
                disabled={isRunning || isSubmitting}
                className="btnNormal btn-primary !w-fit px-4 py-2 text-sm font-semibold disabled:opacity-50"
              >
                {isSubmitting ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>

          <div className="h-[420px]">
            <Editor2
              language={language}
              theme="compilex-dark"
              beforeMount={setEditorTheme}
              value={code}
              onChange={(value) => setCodes({ ...codes, [language]: value || "" })}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                scrollBeyondLastLine: false,
                automaticLayout: true,
              }}
            />
          </div>

          <TestCasePanel
            problem={problem}
            customValues={customValues}
            setCustomValues={setCustomValues}
          />

          <VerdictPanel result={result} isSubmit={isSubmitResult} />
          <AiFeedbackPanel feedback={feedback} isLoading={isLoadingFeedback} />
        </section>
      </div>
    </div>
  );
};

export default ProblemPage;
