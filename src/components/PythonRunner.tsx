"use client";

import React, { useState, useRef } from "react";
import { Play, Loader2, Terminal } from "lucide-react";

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<{
      runPython: (code: string) => unknown;
      runAsync?: (code: string) => Promise<unknown>;
      runPythonAsync: (code: string) => Promise<unknown>;
    }>;
  }
}

type PythonRunnerProps = {
  code: string;
  onCodeChange: (next: string) => void;
};

export function PythonRunner({ code, onCodeChange }: PythonRunnerProps) {
  const [output, setOutput] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "loading" | "running" | "error">("idle");
  const pyRef = useRef<Awaited<ReturnType<NonNullable<Window["loadPyodide"]>>> | null>(
    null
  );

  async function ensurePyodide() {
    if (pyRef.current) return pyRef.current;
    setStatus("loading");
    setOutput("Loading in-browser Python engine (Pyodide via WebAssembly)...");

    if (!window.loadPyodide) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/pyodide/v0.27.5/full/pyodide.js";
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () =>
          reject(new Error("Could not load Pyodide (check your internet connection)."));
        document.body.appendChild(script);
      });
    }

    const instance = await window.loadPyodide!({
      indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.5/full/",
    });
    pyRef.current = instance;
    return instance;
  }

  async function runPython() {
    try {
      const py = await ensurePyodide();
      setStatus("running");
      py.runPython(`
import sys, io
sys.stdout = io.StringIO()
sys.stderr = io.StringIO()
`);
      await py.runPythonAsync(code);
      const stdout = String(py.runPython("sys.stdout.getvalue()") || "");
      const stderr = String(py.runPython("sys.stderr.getvalue()") || "");
      setOutput(stderr ? `${stdout}\n${stderr}`.trim() : stdout || "(Program finished with no printed output)");
      setStatus("idle");
    } catch (err) {
      setStatus("error");
      setOutput(err instanceof Error ? err.message : "Python execution failed.");
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <textarea
        className="code-block"
        style={{
          width: "100%",
          minHeight: 140,
          resize: "vertical",
          outline: "none",
          color: "#e6f5ec",
        }}
        value={code}
        onChange={(e) => onCodeChange(e.target.value)}
        spellCheck={false}
        aria-label="Python code editor"
      />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        <button
          type="button"
          className="btn btn-blue btn-sm"
          onClick={runPython}
          disabled={status === "loading" || status === "running"}
        >
          {status === "loading" || status === "running" ? (
            <Loader2 size={15} />
          ) : (
            <Play size={15} />
          )}
          <span>
            {status === "loading"
              ? "Loading Python..."
              : status === "running"
                ? "Running..."
                : "Run Python in Browser"}
          </span>
        </button>
        <span style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>
          Powered by Pyodide (runs locally in your browser · ₹0 server cost)
        </span>
      </div>
      {(output || status === "error") && (
        <div
          style={{
            background: status === "error" ? "#2e1d1d" : "#151d1a",
            border: `1px solid ${status === "error" ? "#6b3232" : "#2b3a34"}`,
            color: status === "error" ? "#ffd0d0" : "#b8ebd0",
            borderRadius: 10,
            padding: "10px 14px",
            fontSize: "0.84rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6, opacity: 0.75, fontSize: "0.74rem" }}>
            <Terminal size={13} />
            <span>Output</span>
          </div>
          <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{output}</pre>
        </div>
      )}
    </div>
  );
}
