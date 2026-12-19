import {
  useEffect,
  useMemo,
  useState
} from "react";

import type { ReactNode } from "react";

import {
  CheckCircle2,
  Copy,
  Download,
  RotateCcw,
  ShieldCheck,
  ArrowRight,
  Activity,
  AlertCircle
} from "lucide-react";

import { Link, useParams } from "react-router-dom";

import {
  MAX_TEXT_LENGTH,
  cleanText,
  defaultCleanerOptions,
  formatJson,
  measureText
} from "./engine";

import type {
  CleanerOptions,
  JsonMode
} from "./engine";

import { getTool } from "../../data/tools";

import type { ToolId } from "../../data/tools";

import { useWorkspace } from "../../hooks/useWorkspace";

import {
  copyText,
  downloadText
} from "../../utils/output";

interface InputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  code?: boolean;
}

function SourceEditor({
  value,
  onChange,
  placeholder,
  code = false
}: InputProps) {
  const [error, setError] = useState("");

  return (
    <div className="editor-panel glass">
      <div className="row-between">
        <h2>Original input</h2>

        <span className="small-label">
          {value.length.toLocaleString()} /{" "}
          {MAX_TEXT_LENGTH.toLocaleString()}
        </span>
      </div>

      <textarea
        aria-label="Original input"
        className={code ? "editor code" : "editor"}
        value={value}
        spellCheck={!code}
        placeholder={placeholder}
        onPaste={event => {
          const pasted =
            event.clipboardData.getData("text/plain");

          const target = event.currentTarget;

          const replaced =
            target.selectionEnd - target.selectionStart;

          if (
            value.length - replaced + pasted.length >
            MAX_TEXT_LENGTH
          ) {
            event.preventDefault();

            setError(
              "This paste exceeds the 250,000 UTF-16 unit input limit. Please split the content."
            );
          }
        }}
        onChange={event => {
          const next = event.target.value;

          if (next.length > MAX_TEXT_LENGTH) {
            setError(
              "The input is too long. Please split the content."
            );
            return;
          }

          setError("");
          onChange(next);
        }}
      />

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

interface WorkspaceProps {
  id: ToolId;
  output: string;
  filename: string;
  onReset: () => void;
  children: ReactNode;
  mime?: string;
}

function Workspace({
  id,
  output,
  filename,
  onReset,
  children,
  mime
}: WorkspaceProps) {
  const tool = getTool(id)!;

  const { complete } = useWorkspace();

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [copying, setCopying] = useState(false);

  useEffect(() => {
    setMessage("");
    setError("");
  }, [output]);

  async function handleCopy() {
    setCopying(true);
    setMessage("");
    setError("");

    try {
      await copyText(output);

      setMessage("Copied to clipboard.");
      complete(id);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Unable to copy the result."
      );
    } finally {
      setCopying(false);
    }
  }

  function handleDownload() {
    setMessage("");
    setError("");

    try {
      downloadText(output, filename, mime);

      setMessage("Download requested.");
      complete(id);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Unable to start the download."
      );
    }
  }

  return (
    <div className="container page tool-page">
      <Link className="text-link" to="/explore">
        ← Explore tools
      </Link>

      <div className="workspace-heading">
        <div>
          <div className="eyebrow">
            PRODUCTIVITY WORKSHOP
          </div>

          <h1>{tool.name}</h1>

          <p>{tool.description}</p>
        </div>

        <button
          type="button"
          className="button secondary"
          onClick={() => {
            onReset();
            setMessage("");
            setError("");
          }}
        >
          <RotateCcw size={17} />
          Reset
        </button>
      </div>

      <div className="privacy-label">
        <ShieldCheck size={17} />
        Your input stays in this browser tab.
      </div>

      {children}

      <div className="output-actions glass">
        <div aria-live="polite">
          {error ? (
            <span className="error-message">{error}</span>
          ) : message ? (
            <span className="success-message">{message}</span>
          ) : (
            <span className="small-label">
              {output
                ? "Result ready for review"
                : "Enter valid content to generate a result."}
            </span>
          )}
        </div>

        <div className="action-group">
          <button
            type="button"
            className="button secondary"
            disabled={!output || copying}
            onClick={handleCopy}
          >
            <Copy size={17} />
            {copying ? "Copying…" : "Copy result"}
          </button>

          <button
            type="button"
            className="button primary"
            disabled={!output}
            onClick={handleDownload}
          >
            <Download size={17} />
            Download
          </button>
        </div>
      </div>

      <section className="guide glass">
        <h2>How to use this tool</h2>
        <p>{tool.guide}</p>

        <h3>Example</h3>
        <p>{tool.example}</p>
      </section>
    </div>
  );
}

function WordCounter() {
  const [input, setInput] = useState("");
  const [speed, setSpeed] = useState(225);
  const [resetKey, setResetKey] = useState(0);

  const stats = useMemo(
    () => measureText(input, speed),
    [input, speed]
  );

  const minutes = Math.floor(stats.readingSeconds / 60);
  const seconds = stats.readingSeconds % 60;

  const report = input.trim()
    ? [
        "TaskNova — Text Statistics",
        "",
        `Words: ${stats.words}`,
        `Characters: ${stats.characters}`,
        `Characters without whitespace: ${stats.charactersWithoutSpaces}`,
        `Sentences: ${stats.sentences}`,
        `Paragraphs: ${stats.paragraphs}`,
        `Reading speed: ${speed} words per minute`,
        `Estimated reading time: ${minutes}m ${seconds}s`
      ].join("\n")
    : "";

  const measurements = [
    ["Words", stats.words],
    ["Characters", stats.characters],
    ["Without spaces", stats.charactersWithoutSpaces],
    ["Sentences", stats.sentences],
    ["Paragraphs", stats.paragraphs]
  ] as const;

  return (
    <Workspace
      id="word-counter"
      filename="tasknova-text-report.txt"
      output={report}
      onReset={() => {
        setInput("");
        setSpeed(225);
        setResetKey(key => key + 1);
      }}
    >
      <div className="workspace-grid">
        <SourceEditor
          key={resetKey}
          value={input}
          onChange={setInput}
          placeholder="Type or paste your article, essay or message…"
        />

        <div className="telemetry glass">
          <div className="row-between">
            <h2>Reading telemetry</h2>
            <Activity size={21} />
          </div>

          <div className="reading-display">
            <span className="small-label">
              ESTIMATED READING TIME
            </span>

            <strong>
              {minutes}m {seconds}s
            </strong>

            <label htmlFor="reading-speed">
              {speed} words per minute
            </label>

            <input
              aria-label="Reading speed"
              id="reading-speed"
              type="range"
              min="100"
              max="450"
              step="25"
              value={speed}
              onChange={event =>
                setSpeed(Number(event.target.value))
              }
            />
          </div>

          <dl className="measurements">
            {measurements.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value.toLocaleString()}</dd>
              </div>
            ))}
          </dl>

          <p className="small-label">
            Word and sentence boundaries depend on the
            browser's language segmentation support.
            Paragraphs are separated by blank lines.
          </p>
        </div>
      </div>

      {report && (
        <details className="guide glass">
          <summary>Preview downloadable report</summary>
          <pre className="report-preview">{report}</pre>
        </details>
      )}
    </Workspace>
  );
}

const cleanerControls = [
  ["trimLines", "Trim line edges"],
  ["collapseSpaces", "Repair extra spaces"],
  ["removeDuplicates", "Remove duplicate lines"],
  ["removeBlankLines", "Remove blank lines"],
  ["joinLines", "Join lines"]
] as const;

function TextCleaner() {
  const [input, setInput] = useState("");

  const [options, setOptions] =
    useState<CleanerOptions>(defaultCleanerOptions);

  const [resetKey, setResetKey] = useState(0);

  const output = useMemo(
    () => cleanText(input, options),
    [input, options]
  );

  return (
    <Workspace
      id="text-cleaner"
      filename="tasknova-cleaned-text.txt"
      output={output.trim() ? output : ""}
      onReset={() => {
        setInput("");
        setOptions(defaultCleanerOptions);
        setResetKey(key => key + 1);
      }}
    >
      <section className="glass repair-controls">
        <div className="row-between">
          <h2>Repair pipeline</h2>

          <span className="small-label">
            Live transformation
          </span>
        </div>

        <div className="repair-options">
          {cleanerControls.map(([key, label]) => (
            <label
              key={key}
              className={
                options[key]
                  ? "repair-option enabled"
                  : "repair-option"
              }
            >
              <input
                type="checkbox"
                checked={options[key]}
                onChange={event =>
                  setOptions(previous => ({
                    ...previous,
                    [key]: event.target.checked
                  }))
                }
              />

              {label}
            </label>
          ))}

          <label className="select-label">
            Letter case

            <select
              value={options.letterCase}
              onChange={event =>
                setOptions(previous => ({
                  ...previous,
                  letterCase:
                    event.target.value as CleanerOptions["letterCase"]
                }))
              }
            >
              <option value="preserve">Preserve case</option>
              <option value="upper">UPPERCASE</option>
              <option value="lower">lowercase</option>
              <option value="title">Title Case</option>
            </select>
          </label>
        </div>

        <p className="small-label">
          Duplicate removal keeps the first occurrence.
          Case conversion happens before duplicate removal.
        </p>
      </section>

      <div className="workspace-grid">
        <SourceEditor
          key={resetKey}
          value={input}
          onChange={setInput}
          placeholder="Paste copied or messy text…"
        />

        <div className="editor-panel glass repaired">
          <div className="row-between">
            <h2>Repaired output</h2>

            <ArrowRight size={21} />
          </div>

          <textarea
            className="editor"
            readOnly
            value={output}
            aria-label="Repaired text"
            placeholder="Your cleaned text appears here."
          />

          <div className="small-label">
            {input.length.toLocaleString()} →{" "}
            {output.length.toLocaleString()} UTF-16 units
          </div>
        </div>
      </div>
    </Workspace>
  );
}

function JsonFormatter() {
  const [input, setInput] = useState("");

  const [mode, setMode] = useState<JsonMode>("pretty");

  const [indentation, setIndentation] =
    useState<2 | 4>(2);

  const [resetKey, setResetKey] = useState(0);

  const result = useMemo(
    () => formatJson(input, mode, indentation),
    [input, mode, indentation]
  );

  return (
    <Workspace
      id="json-formatter"
      filename="tasknova-data.json"
      mime="application/json;charset=utf-8"
      output={result.valid ? result.output : ""}
      onReset={() => {
        setInput("");
        setMode("pretty");
        setIndentation(2);
        setResetKey(key => key + 1);
      }}
    >
      <section className="glass json-controls">
        <div className="filters">
          <button
            type="button"
            className={
              mode === "pretty"
                ? "chip selected"
                : "chip"
            }
            aria-pressed={mode === "pretty"}
            onClick={() => setMode("pretty")}
          >
            Pretty print
          </button>

          <button
            type="button"
            className={
              mode === "minify"
                ? "chip selected"
                : "chip"
            }
            aria-pressed={mode === "minify"}
            onClick={() => setMode("minify")}
          >
            Minify
          </button>

          <label className="select-label">
            Indentation

            <select
              disabled={mode === "minify"}
              value={indentation}
              onChange={event =>
                setIndentation(
                  Number(event.target.value) as 2 | 4
                )
              }
            >
              <option value="2">2 spaces</option>
              <option value="4">4 spaces</option>
            </select>
          </label>
        </div>

        <div aria-live="polite">
          {!input.trim() ? (
            <span className="small-label">
              Waiting for JSON input
            </span>
          ) : result.valid ? (
            <span className="validation-ok">
              <CheckCircle2 size={18} />
              Valid JSON · {result.root}
            </span>
          ) : (
            <span className="validation-error">
              <AlertCircle size={18} />
              {result.error}
            </span>
          )}
        </div>
      </section>

      <div className="workspace-grid">
        <SourceEditor
          key={resetKey}
          value={input}
          onChange={setInput}
          code
          placeholder={'{"project":"TaskNova","active":true}'}
        />

        <div className="editor-panel glass json-output">
          <div className="row-between">
            <h2>Structured output</h2>
            <span className="small-label">JSON</span>
          </div>

          <textarea
            className="editor code"
            spellCheck={false}
            readOnly
            value={result.valid ? result.output : ""}
            placeholder="Valid formatted JSON appears here."
            aria-label="Formatted JSON"
          />

          <p className="small-label">
            Syntax validation only. This does not validate
            a JSON Schema or guarantee unique object keys.
          </p>
        </div>
      </div>
    </Workspace>
  );
}

export default function TextWorkspace() {
  const { toolId } = useParams();

  const tool = getTool(toolId ?? "");

  const { openTool } = useWorkspace();

  useEffect(() => {
    if (tool) openTool(tool.id);
  }, [tool, openTool]);

  switch (tool?.id) {
    case "word-counter":
      return <WordCounter />;

    case "text-cleaner":
      return <TextCleaner />;

    case "json-formatter":
      return <JsonFormatter />;

    default:
      return (
        <div className="container page">
          <h1>Tool not found</h1>

          <Link to="/explore" className="text-link">
            Explore available tools
          </Link>
        </div>
      );
  }
}