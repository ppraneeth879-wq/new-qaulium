/**
 * Qaulium AI - Properties Panel
 * Right panel for editing selected gate parameters and viewing gate info.
 */

import { useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ForwardedIconComponent from "@/components/common/genericIconComponent";
import { GATE_DEFINITIONS } from "../../ir/gates";
import { useComposerStore } from "../../stores/composerStore";

export default function PropertiesPanel() {
  const {
    circuit,
    selectedOperationId,
    propertiesPanelOpen,
    updateGateParams,
    removeGate,
    selectOperation,
  } = useComposerStore();

  if (!propertiesPanelOpen || !selectedOperationId) return null;

  const op = circuit.operations.find((o) => o.id === selectedOperationId);
  if (!op) return null;

  const gate = GATE_DEFINITIONS[op.gateId];
  if (!gate) return null;

  return (
    <div className="flex w-[280px] shrink-0 flex-col overflow-hidden rounded-md border border-border bg-card">
      <div className="flex h-12 flex-shrink-0 items-center justify-between border-b border-border px-4 py-2 font-semibold">
        <span>Properties</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={() => selectOperation(null)}
        >
          <ForwardedIconComponent name="X" className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 custom-scroll">
        {/* Gate Identity */}
        <div className="mb-4">
          <div className="mb-1 text-xs font-semibold text-muted-foreground">Gate</div>
          <div className="font-semibold" style={{ color: gate.color }}>
            {gate.name}
          </div>
        </div>

        <div className="mb-4">
          <div className="mb-1 text-xs font-semibold text-muted-foreground">Display Label</div>
          <div className="text-sm">{gate.label}</div>
        </div>

        {/* Target qubits */}
        <div className="mb-4">
          <div className="mb-1 text-xs font-semibold text-muted-foreground">Qubits</div>
          <div className="text-sm">
            {op.qubits.map((q) => `q${q}`).join(", ")}
          </div>
        </div>

        {/* Parameters */}
        {gate.parameterized && gate.params && op.params && (
          <div className="mb-5 border-t border-border pt-4">
            <div className="mb-3 text-xs font-semibold text-muted-foreground">Parameters</div>
            {gate.params.map((paramName, idx) => (
              <div key={paramName} className="mb-4 rounded-md border border-border bg-muted/20 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{paramName}</span>
                  <span className="font-mono text-xs text-primary">
                    {((op.params?.[idx] ?? 0) / Math.PI).toFixed(3)}π
                  </span>
                </div>
                <input
                  type="range"
                  className="mb-2 w-full accent-primary"
                  min={-Math.PI * 2}
                  max={Math.PI * 2}
                  step={Math.PI / 32}
                  value={op.params?.[idx] ?? 0}
                  onChange={(e) => {
                    const newParams = [...(op.params ?? [])];
                    newParams[idx] = parseFloat(e.target.value);
                    updateGateParams(op.id, newParams);
                  }}
                />
                <Input
                  type="number"
                  className="h-7 text-sm"
                  value={op.params?.[idx] ?? 0}
                  step={0.1}
                  onChange={(e) => {
                    const newParams = [...(op.params ?? [])];
                    newParams[idx] = parseFloat(e.target.value) || 0;
                    updateGateParams(op.id, newParams);
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {/* Description */}
        <div className="mb-5 border-t border-border pt-4">
          <div className="mb-1 text-xs font-semibold text-muted-foreground">Description</div>
          <div className="text-sm text-foreground">{gate.description}</div>
        </div>

        {/* Matrix preview (for single-qubit gates) */}
        {gate.numQubits === 1 && (
          <div className="mb-5 border-t border-border pt-4">
            <div className="mb-2 text-xs font-semibold text-muted-foreground">Matrix</div>
            <div className="rounded-md bg-muted p-2 font-mono text-[10px] leading-relaxed text-muted-foreground">
              {(() => {
                const m = gate.matrix(op.params);
                return m
                  .map(
                    (row) =>
                      `[ ${row.map((c) => formatComplex(c)).join("  ")} ]`,
                  )
                  .join("\n");
              })()}
            </div>
          </div>
        )}

        {/* Delete button */}
        <div className="mt-6 pt-4 border-t border-border">
          <Button
            variant="destructive"
            className="w-full"
            onClick={() => {
              removeGate(op.id);
              selectOperation(null);
            }}
          >
            Remove Gate
          </Button>
        </div>
      </div>
    </div>
  );
}

function formatComplex(c: { re: number; im: number }): string {
  const re = Math.abs(c.re) < 1e-10 ? 0 : c.re;
  const im = Math.abs(c.im) < 1e-10 ? 0 : c.im;
  if (im === 0) return re.toFixed(2).padStart(6);
  if (re === 0) return `${im.toFixed(2)}i`.padStart(6);
  const sign = im >= 0 ? "+" : "";
  return `${re.toFixed(1)}${sign}${im.toFixed(1)}i`;
}
