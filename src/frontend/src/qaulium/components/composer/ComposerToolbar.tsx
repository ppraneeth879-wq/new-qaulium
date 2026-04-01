/**
 * Qaulium AI - Composer Toolbar
 * Top toolbar with menus, circuit name, undo/redo, and simulation controls.
 */

import { useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import ForwardedIconComponent from "@/components/common/genericIconComponent";
import { useComposerStore } from "../../stores/composerStore";
import { generateQASM } from "../../ir/qasm-generator";
import { parseQASM } from "../../ir/qasm-parser";

export default function ComposerToolbar() {
  const {
    circuitName,
    setCircuitName,
    circuit,
    setCircuit,
    clearCircuit,
    undo,
    redo,
    canUndo,
    canRedo,
    runSimulation,
    isSimulating,
    simulationResult,
    loadTemplate,
    addQubitToCircuit,
    removeQubitFromCircuit,
    toggleCodeEditor,
    toggleVisualizationPanel,
    codeEditorOpen,
    visualizationPanelOpen,
    autoSimulate,
    setAutoSimulate,
  } = useComposerStore();

  const handleExportQASM = useCallback(() => {
    const qasm = generateQASM(circuit);
    const blob = new Blob([qasm], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${circuitName.replace(/\s+/g, "_")}.qasm`;
    a.click();
    URL.revokeObjectURL(url);
  }, [circuit, circuitName]);

  const handleImportQASM = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".qasm,.txt";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const content = ev.target?.result as string;
        if (content) {
          const imported = parseQASM(content);
          setCircuit(imported);
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }, [setCircuit]);

  const handleExportJSON = useCallback(() => {
    const json = JSON.stringify(circuit, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${circuitName.replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [circuit, circuitName]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === "y" || (e.key === "z" && e.shiftKey))) {
        e.preventDefault();
        redo();
      }
    },
    [undo, redo],
  );

  return (
    <div
      className="flex items-center gap-4"
      onKeyDown={handleKeyDown}
      tabIndex={-1}
    >
      <div className="flex items-center gap-2">
        <Input
          className="h-8 w-[160px]"
          value={circuitName}
          onChange={(e) => setCircuitName(e.target.value)}
          placeholder="Untitled Circuit"
        />

        <div className="h-4 w-px bg-border mx-2" />

        <Button variant="outline" size="sm" onClick={handleImportQASM} title="Upload .qasm">
          <ForwardedIconComponent name="UploadCloud" className="mr-2 h-4 w-4" />
          Import
        </Button>
        <Button variant="outline" size="sm" onClick={handleExportQASM} title="Download .qasm">
          <ForwardedIconComponent name="DownloadCloud" className="mr-2 h-4 w-4" />
          QASM
        </Button>
        <Button variant="outline" size="sm" onClick={handleExportJSON} title="Export as JSON">
          JSON
        </Button>

        <div className="h-4 w-px bg-border mx-2" />

        <Button variant="ghost" size="icon" onClick={undo} disabled={!canUndo()} title="Undo">
          <ForwardedIconComponent name="Undo2" className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={redo} disabled={!canRedo()} title="Redo">
          <ForwardedIconComponent name="Redo2" className="h-4 w-4" />
        </Button>

        <div className="h-4 w-px bg-border mx-2" />

        <Select
          onValueChange={(val) => {
            if (val) loadTemplate(val);
          }}
        >
          <SelectTrigger className="h-8 w-[130px]">
            <SelectValue placeholder="Templates" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="bell">Bell State</SelectItem>
            <SelectItem value="ghz">GHZ State</SelectItem>
            <SelectItem value="qft">QFT</SelectItem>
            <SelectItem value="grover">Grover's Search</SelectItem>
            <SelectItem value="teleportation">Teleportation</SelectItem>
          </SelectContent>
        </Select>

        <div className="h-4 w-px bg-border mx-2" />

        <Button variant="outline" size="sm" onClick={addQubitToCircuit} title="Add qubit">
          <ForwardedIconComponent name="Plus" className="mr-2 h-4 w-4" />
          Qubit ({circuit.numQubits})
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={removeQubitFromCircuit}
          disabled={circuit.numQubits <= 1}
          className="text-destructive"
          title="Remove last qubit"
        >
          <ForwardedIconComponent name="Minus" className="mr-2 h-4 w-4" />
          Qubit
        </Button>
        <Button variant="destructive" size="sm" onClick={clearCircuit} title="Clear all gates">
          Clear
        </Button>

        <div className="h-4 w-px bg-border mx-2" />

        <Button
          variant={codeEditorOpen ? "secondary" : "ghost"}
          size="icon"
          onClick={toggleCodeEditor}
          title="Toggle code editor"
        >
          <ForwardedIconComponent name="Code2" className="h-4 w-4" />
        </Button>
        <Button
          variant={visualizationPanelOpen ? "secondary" : "ghost"}
          size="icon"
          onClick={toggleVisualizationPanel}
          title="Toggle visualizations"
        >
          <ForwardedIconComponent name="BarChart2" className="h-4 w-4" />
        </Button>

        <div className="h-4 w-px bg-border mx-2" />

        <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
          <Checkbox
            checked={autoSimulate}
            onCheckedChange={(checked) => setAutoSimulate(!!checked)}
          />
          Auto-sim
        </label>

        <Button
          variant="default"
          size="sm"
          onClick={runSimulation}
          disabled={isSimulating}
          className="ml-2"
        >
          <ForwardedIconComponent
            name={isSimulating ? "Loader2" : "Play"}
            className={`mr-2 h-4 w-4 ${isSimulating ? "animate-spin" : ""}`}
          />
          {isSimulating ? "Simulating..." : "Simulate"}
        </Button>

        {simulationResult && !isSimulating && (
          <span className={`text-xs ${simulationResult.success ? "text-primary" : "text-destructive"}`}>
            {simulationResult.success
              ? `${simulationResult.simulationTimeMs.toFixed(1)}ms`
              : "Error"}
          </span>
        )}
      </div>
    </div>
  );
}
