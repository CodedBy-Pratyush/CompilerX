import React, { useCallback, useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import AIFixModal from "../components/AIFixModal";
import Editor2 from "@monaco-editor/react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../helper";
import { toast } from "react-toastify";
import { getMonacoLanguage } from "../constants/languages";
import { FiArrowLeft, FiCode, FiPlay, FiSave } from "react-icons/fi";

const OUTPUT_TITLES = {
  success: "Output",
  compile_error: "Compilation Error",
  runtime_error: "Runtime Error",
  timeout: "Timed Out",
  api_error: "Execution Error",
};

const HISTORY_LABELS = {
  success: "Success",
  compile_error: "Compile Error",
  runtime_error: "Runtime Error",
  timeout: "Timeout",
  api_error: "Error",
};


const OutputPanel = ({ output, outputTitle, isError, onClear }) => (
  <div className="flex-1 overflow-auto border-b border-border p-4">
    <div className="flex items-center justify-between pb-3">
      <p className={`m-0 p-0 text-[11px] font-semibold uppercase tracking-wide ${isError ? "text-red-400" : "text-muted"}`}>
        {outputTitle}
      </p>
      <button
        onClick={onClear}
        className="text-xs text-muted transition-all hover:text-white"
      >
        Clear
      </button>
    </div>
    <pre
      className={`w-full whitespace-pre-wrap break-words text-[13px] leading-6 ${
        isError ? "text-red-400" : output ? "text-[#d4d4d4]" : "text-[#666669]"
      }`}
    >
      {output || "Run your code to see output."}
    </pre>
  </div>
);

const HistoryPanel = ({ history }) => (
  <div className="overflow-auto p-4" style={{ maxHeight: "35%" }}>
    <p className="m-0 p-0 pb-3 text-[11px] font-semibold uppercase tracking-wide text-muted">
      Execution History
    </p>
    {history.length === 0 ? (
      <p className="text-[13px] text-[#666669]">No runs yet.</p>
    ) : (
      <div className="flex flex-col gap-2">
        {history.map((entry) => (
          <div key={entry._id} className="rounded-md border border-border bg-surface p-3">
            <div className="flex items-center justify-between">
              <span
                className={
                  entry.status === "success"
                    ? "text-[12px] font-medium text-green-400"
                    : "text-[12px] font-medium text-red-400"
                }
              >
                {HISTORY_LABELS[entry.status] || entry.status}
              </span>
              <span className="text-[11px] text-muted">
                {new Date(entry.createdAt).toLocaleTimeString()}
              </span>
            </div>
            <pre className="m-0 mt-1 max-h-[60px] overflow-hidden whitespace-pre-wrap break-words text-[12px] text-muted">
              {entry.output || "(no output)"}
            </pre>
          </div>
        ))}
      </div>
    )}
  </div>
);

// Monaco colours to match the black editor UI in the screenshot.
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

const Editor = () => {
  const { id } = useParams();

  
  const [code, setCode] = useState("");
  const [project, setProject] = useState(null);

  const [stdin, setStdin] = useState("");
  const [output, setOutput] = useState("");
  const [outputTitle, setOutputTitle] = useState("Output");
  const [isError, setIsError] = useState(false);


  const [isRunning, setIsRunning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [history, setHistory] = useState([]);

  
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);


  const lastSavedCodeRef = useRef(null);
  const autosaveTimerRef = useRef(null);

  
  useEffect(() => {
    let cancelled = false;

    const loadProject = async () => {
      try {
        const { data } = await apiFetch("/getProject", {
          method: "POST",
          body: JSON.stringify({ projectId: id }),
        });

        if (cancelled) return;

        if (data.success) {
          setCode(data.project.code);
          setProject(data.project);
          lastSavedCodeRef.current = data.project.code;
          loadHistory(); 
        } else {
          toast.error(data.msg);
        }
      } catch (err) {
        if (!cancelled) toast.error("Failed to load project.");
      }
    };

    loadProject();
    return () => {
      cancelled = true;
    };
  }, [id]);

  
  useEffect(() => {
    if (!project || code === lastSavedCodeRef.current) return;

    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);

    autosaveTimerRef.current = setTimeout(() => {
      saveProject(true);
    }, 1000);

    return () => clearTimeout(autosaveTimerRef.current);
  }, [code, project]);

  
  useEffect(() => {
    const handleSave = (e) => {
      if (e.ctrlKey && e.key === "s") {
        e.preventDefault();
        if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
        saveProject(false); 
      }
    };

    window.addEventListener("keydown", handleSave);
    return () => window.removeEventListener("keydown", handleSave);
  }, []);

  

  const loadHistory = async () => {
    try {
      const { data } = await apiFetch("/getExecutionHistory", {
        method: "POST",
        body: JSON.stringify({ projectId: id }),
      });
      if (data.success) setHistory(data.history);
    } catch (err) {
    
    }
  };

  const saveProject = async (silent = false) => {
    if (!project || code === lastSavedCodeRef.current) return;

    setIsSaving(true);
    try {
      const { data } = await apiFetch("/saveProject", {
        method: "POST",
        body: JSON.stringify({ projectId: id, code }),
      });

      if (data.success) {
        lastSavedCodeRef.current = code;
        if (!silent) toast.success("Saved!");
      } else if (!silent) {
        toast.error(data.msg);
      }
    } catch (err) {
      if (!silent) toast.error("Save failed.");
    } finally {
      setIsSaving(false);
    }
  };

  const runProject = async () => {
    if (isRunning) return;

    setIsRunning(true);
    setOutput("");

    try {
      const { data } = await apiFetch("/execute", {
        method: "POST",
        body: JSON.stringify({ projectId: id, code, stdin }),
      });

      setOutputTitle(OUTPUT_TITLES[data.type] || "Output");
      setIsError(!data.success);
      setOutput(data.output || (data.success ? "(no output)" : "Error"));
      loadHistory();
    } catch (err) {
      setOutputTitle("Execution Error");
      setIsError(true);
      setOutput("Connection failed. Check your internet.");
    } finally {
      setIsRunning(false);
    }
  };


  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

    
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-bg px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/" className="text-muted hover:text-white" aria-label="Back to projects">
            <FiArrowLeft />
          </Link>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border text-[15px] text-white">
            <FiCode />
          </span>
          <span className="text-muted">/</span>
          <p className="m-0 truncate font-medium">{project?.name || "Loading..."}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 flex items-center gap-2 text-[13px] text-muted">
            <span className={`h-2 w-2 rounded-full ${isSaving ? "bg-yellow-400" : "bg-green-500"}`} />
            {isSaving ? "Saving..." : "Saved"}
          </span>
          <button
            className="btnNormal btn-outline !w-fit flex items-center gap-2 px-4 disabled:opacity-50"
            onClick={() => saveProject(false)}
            disabled={isSaving || !project}
          >
            <FiSave /> {isSaving ? "Saving..." : "Save"}
          </button>
          <button
            className="btnNormal btn-outline !w-fit flex items-center gap-2 px-4"
            onClick={() => setIsAIModalOpen(true)}
          >
            Fix with AI
          </button>
          <button
            className="btnNormal btn-primary !w-fit flex items-center gap-2 px-4 disabled:opacity-50"
            onClick={runProject}
            disabled={isRunning || !project}
          >
            <FiPlay /> {isRunning ? "Running..." : "Run"}
          </button>
        </div>
      </div>

      <div
        className="flex flex-col md:flex-row"
        style={{ height: "calc(100vh - 101px)" }}
      >
        <div className="h-[52%] w-full md:h-full md:w-[60%]">
          <Editor2
            onChange={(newCode) => setCode(newCode || "")}
            beforeMount={setEditorTheme}
            theme="compilex-dark"
            height="100%"
            width="100%"
            language={getMonacoLanguage(project?.projLanguage)}
            value={code}
            options={{
              automaticLayout: true,
              fontSize: 14,
              minimap: { enabled: false },
              padding: { top: 12 },
              scrollBeyondLastLine: false,
            }}
          />
        </div>

        <div className="flex h-[48%] w-full flex-col overflow-hidden border-t border-border bg-bg md:h-full md:w-[40%] md:border-l md:border-t-0">
          <div className="border-b border-border p-4">
            <p className="m-0 p-0 pb-3 text-[11px] font-semibold uppercase tracking-wide text-muted">
              Input (stdin)
            </p>
            <textarea
              className="h-[72px] w-full resize-none bg-transparent text-sm text-white outline-none placeholder:text-[#666669]"
              placeholder="Optional input for your program"
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
            />
          </div>

          <OutputPanel
            output={output}
            outputTitle={outputTitle}
            isError={isError}
            onClear={() => {
              setOutput("");
              setOutputTitle("Output");
              setIsError(false);
            }}
          />

          <HistoryPanel history={history} />
        </div>
      </div>

      <AIFixModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        initialCode={code}
      />
    </div>
  );
};

export default Editor;
