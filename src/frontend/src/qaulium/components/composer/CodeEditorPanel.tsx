/**
 * Qaulium AI - Code Editor Panel
 * Displays circuit as OpenQASM / Qiskit Python code with bidirectional sync.
 */

import { useMemo, useCallback, useState } from "react";
import { useComposerStore } from "../../stores/composerStore";
import { generateQASM, generateQiskitPython } from "../../ir/qasm-generator";
import { parseQASM } from "../../ir/qasm-parser";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import ForwardedIconComponent from "@/components/common/genericIconComponent";

export default function CodeEditorPanel() {
  const {
    circuit,
    codeEditorOpen,
    codeViewMode,
    setCodeViewMode,
    setCircuit,
  } = useComposerStore();

  const [isEditing, setIsEditing] = useState(false);
  const [editBuffer, setEditBuffer] = useState("");

  const qasmCode = useMemo(() => generateQASM(circuit), [circuit]);
  const qiskitCode = useMemo(() => generateQiskitPython(circuit), [circuit]);

  const displayCode = codeViewMode === "qasm" ? qasmCode : qiskitCode;

  const handleEditStart = useCallback(() => {
    if (codeViewMode !== "qasm") return; // Only QASM is editable
    setEditBuffer(qasmCode);
    setIsEditing(true);
  }, [qasmCode, codeViewMode]);

  const handleEditApply = useCallback(() => {
    try {
      const parsed = parseQASM(editBuffer);
      setCircuit(parsed);
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to parse QASM:", err);
    }
  }, [editBuffer, setCircuit]);

  const handleEditCancel = useCallback(() => {
    setIsEditing(false);
    setEditBuffer("");
  }, []);

  if (!codeEditorOpen) return null;

  return (
    <div className="flex w-1/2 flex-col overflow-hidden rounded-md border border-border bg-[#0f172a]">
      <div className="flex h-12 flex-shrink-0 items-center justify-between border-b border-border bg-card px-4">
        <Tabs
          value={codeViewMode}
          onValueChange={(val: any) => {
            setCodeViewMode(val);
            setIsEditing(false);
          }}
        >
          <TabsList className="bg-transparent h-auto p-0 gap-2">
            <TabsTrigger
              value="qasm"
              className="data-[state=active]:bg-muted data-[state=active]:text-foreground rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-3 py-1.5 text-sm"
            >
              OpenQASM
            </TabsTrigger>
            <TabsTrigger
              value="qiskit"
              className="data-[state=active]:bg-muted data-[state=active]:text-foreground rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-3 py-1.5 text-sm"
            >
              Qiskit
              <span className="ml-1 text-[9px] text-muted-foreground">(read-only)</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2">
          {codeViewMode === "qasm" && !isEditing && (
            <Button variant="outline" size="sm" onClick={handleEditStart} className="h-7 text-xs">
              <ForwardedIconComponent name="Edit2" className="mr-2 h-3 w-3" />
              Edit
            </Button>
          )}
          {isEditing && (
            <>
              <Button variant="default" size="sm" onClick={handleEditApply} className="h-7 text-xs">
                Apply
              </Button>
              <Button variant="outline" size="sm" onClick={handleEditCancel} className="h-7 text-xs">
                Cancel
              </Button>
            </>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              navigator.clipboard.writeText(displayCode);
            }}
            className="h-7 text-xs"
          >
            <ForwardedIconComponent name="Copy" className="mr-2 h-3 w-3" />
            Copy
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 custom-scroll font-mono text-sm leading-relaxed text-slate-200">
        {isEditing ? (
          <textarea
            value={editBuffer}
            onChange={(e) => setEditBuffer(e.target.value)}
            className="h-full w-full resize-none bg-transparent outline-none focus:ring-0"
            style={{ color: "inherit", fontFamily: "inherit" }}
            spellCheck={false}
          />
        ) : (
          <SyntaxHighlightedCode code={displayCode} mode={codeViewMode} />
        )}
      </div>
    </div>
  );
}

/** Simple syntax highlighting for QASM / Python */
function SyntaxHighlightedCode({
  code,
  mode,
}: {
  code: string;
  mode: "qasm" | "qiskit";
}) {
  const highlighted = useMemo(() => {
    return code.split("\n").map((line, i) => {
      let html = escapeHtml(line);

      if (mode === "qasm") {
        // Comments
        html = html.replace(
          /(\/\/.*)$/,
          '<span style="color:#64748b">$1</span>',
        );
        // Strings
        html = html.replace(
          /(&quot;.*?&quot;)/g,
          '<span style="color:#34d399">$1</span>',
        );
        // Keywords
        html = html.replace(
          /\b(OPENQASM|include|qreg|creg|barrier|measure|reset|if)\b/g,
          '<span style="color:#c084fc">$1</span>',
        );
        // Gate names
        html = html.replace(
          /\b(h|x|y|z|s|sdg|t|tdg|rx|ry|rz|u1|u2|u3|cx|cz|swap|ccx|id)\b(?![^<]*>)/g,
          '<span style="color:#38bdf8">$1</span>',
        );
        // Numbers
        html = html.replace(
          /(?<![#\w])(\d+\.?\d*)(?![^<]*>)/g,
          '<span style="color:#fbbf24">$1</span>',
        );
        // Pi
        html = html.replace(
          /\bpi\b/g,
          '<span style="color:#f472b6">pi</span>',
        );
      } else {
        // Python
        html = html.replace(
          /(#.*)$/,
          '<span style="color:#64748b">$1</span>',
        );
        html = html.replace(
          /\b(from|import|def|return|print|class)\b/g,
          '<span style="color:#c084fc">$1</span>',
        );
        html = html.replace(
          /\b(QuantumCircuit)\b/g,
          '<span style="color:#38bdf8">$1</span>',
        );
        html = html.replace(
          /(".*?"|'.*?')/g,
          '<span style="color:#34d399">$1</span>',
        );
        html = html.replace(
          /\b(\d+\.?\d*)\b/g,
          '<span style="color:#fbbf24">$1</span>',
        );
        // Method names
        html = html.replace(
          /\.(h|x|y|z|s|sdg|t|tdg|rx|ry|rz|cx|cz|swap|ccx|measure|barrier|reset|draw)\(/g,
          '.<span style="color:#38bdf8">$1</span>(',
        );
      }

      return (
        <div key={i} className="flex">
          <span className="w-10 shrink-0 select-none pr-3 text-right text-slate-600">
            {i + 1}
          </span>
          <span dangerouslySetInnerHTML={{ __html: html }} className="whitespace-pre" />
        </div>
      );
    });
  }, [code, mode]);

  return <>{highlighted}</>;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
