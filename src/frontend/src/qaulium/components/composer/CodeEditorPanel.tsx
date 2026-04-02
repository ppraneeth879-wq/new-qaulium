/**
 * Qaulium AI - Code Editor Panel
 * Displays circuit as OpenQASM / Qiskit Python code with bidirectional sync.
 */

import { useMemo, useCallback } from "react";
import { useComposerStore } from "../../stores/composerStore";
import { generateQASM, generateQiskitPython } from "../../ir/qasm-generator";
import { parseQASM } from "../../ir/qasm-parser";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import ForwardedIconComponent from "@/components/common/genericIconComponent";
import Editor, { useMonaco } from "@monaco-editor/react";

export default function CodeEditorPanel() {
  const {
    circuit,
    codeEditorOpen,
    codeViewMode,
    setCodeViewMode,
    setCircuit,
  } = useComposerStore();

  const monaco = useMonaco();

  const qasmCode = useMemo(() => generateQASM(circuit), [circuit]);
  const qiskitCode = useMemo(() => generateQiskitPython(circuit), [circuit]);

  const displayCode = codeViewMode === "qasm" ? qasmCode : qiskitCode;

  // Attempt real-time QASM parsing on edit
  const handleEditorChange = useCallback(
    (value: string | undefined) => {
      if (codeViewMode !== "qasm" || !value) return;
      try {
        const parsed = parseQASM(value);
        if (parsed && parsed.numQubits > 0) {
          setCircuit(parsed);
        }
      } catch (err) {
        // We silently ignore parse errors during rapid typing.
      }
    },
    [codeViewMode, setCircuit]
  );

  // Setup custom QASM syntax highlighting in Monaco!
  useMemo(() => {
    if (monaco) {
      if (!monaco.languages.getLanguages().some((l) => l.id === "openqasm")) {
        monaco.languages.register({ id: "openqasm" });
        monaco.languages.setMonarchTokensProvider("openqasm", {
          tokenizer: {
            root: [
              [/\b(OPENQASM|include|qreg|creg|barrier|measure|reset|if)\b/, "keyword"],
              [/\b(h|x|y|z|s|sdg|t|tdg|rx|ry|rz|u1|u2|u3|cx|cz|swap|ccx|id)\b/, "type.identifier"],
              [/\/\/.*$/, "comment"],
              [/"[^"]*"/, "string"],
              [/\d+/, "number"],
              [/\bpi\b/, "constant"],
            ],
          },
        });
      }
    }
  }, [monaco]);

  if (!codeEditorOpen) return null;

  return (
    <div className="flex w-1/2 flex-col overflow-hidden rounded-md border border-border bg-background shadow-sm transition-colors">
      <div className="flex h-12 flex-shrink-0 items-center justify-between border-b border-border bg-muted/40 px-4">
        <Tabs
          value={codeViewMode}
          onValueChange={(val: any) => {
            setCodeViewMode(val);
          }}
        >
          <TabsList className="bg-transparent h-auto p-0 gap-2">
            <TabsTrigger
              value="qasm"
              className="data-[state=active]:bg-background data-[state=active]:text-foreground rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-3 py-1.5 text-sm transition-all"
            >
              OpenQASM 2.0
            </TabsTrigger>
            <TabsTrigger
              value="qiskit"
              className="data-[state=active]:bg-background data-[state=active]:text-foreground rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-3 py-1.5 text-sm transition-all"
            >
              Qiskit (Live Object)
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2">
          {codeViewMode === "qasm" ? (
            <span className="text-[10px] text-muted-foreground mr-2 font-mono uppercase tracking-wider flex items-center gap-1">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Auto-Sync
            </span>
          ) : (
            <span className="text-[10px] text-muted-foreground mr-2 font-mono uppercase tracking-wider">
              Read-Only
            </span>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              navigator.clipboard.writeText(displayCode);
            }}
            className="h-7 text-xs bg-background hover:bg-muted"
          >
            <ForwardedIconComponent name="Copy" className="mr-2 h-3 w-3" />
            Copy
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative">
        <Editor
          height="100%"
          language={codeViewMode === "qasm" ? "openqasm" : "python"}
          theme="vs-dark"
          value={displayCode}
          onChange={handleEditorChange}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            lineHeight: 22,
            padding: { top: 16, bottom: 16 },
            readOnly: codeViewMode === "qiskit",
            wordWrap: "on",
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            cursorBlinking: "smooth",
          }}
          loading={
            <div className="flex h-full items-center justify-center text-muted-foreground animate-pulse text-sm">
              Initializing IDE Engine...
            </div>
          }
        />
      </div>
    </div>
  );
}
