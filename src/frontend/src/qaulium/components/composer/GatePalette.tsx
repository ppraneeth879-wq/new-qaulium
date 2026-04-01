/**
 * Qaulium AI - Gate Palette
 * Left sidebar with searchable, draggable quantum gate catalog.
 */

import { useState, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { GATE_DEFINITIONS, type GateId, getPaletteGates } from "../../ir/gates";
import { useComposerStore } from "../../stores/composerStore";

const CATEGORIES = [
  { key: "single", label: "Single Qubit" },
  { key: "phase", label: "Phase Gates" },
  { key: "multi", label: "Multi-Qubit" },
  { key: "measurement", label: "Measurement" },
  { key: "barrier", label: "Utility" },
] as const;

export default function GatePalette() {
  const [search, setSearch] = useState("");
  const [dragGate, setDragGate] = useState<GateId | null>(null);
  const { circuit, addGate } = useComposerStore();

  const allGates = getPaletteGates();

  const filtered = search
    ? allGates.filter(
        (g) =>
          g.name.toLowerCase().includes(search.toLowerCase()) ||
          g.label.toLowerCase().includes(search.toLowerCase()) ||
          g.id.includes(search.toLowerCase()),
      )
    : allGates;

  const handleDragStart = useCallback(
    (e: React.DragEvent, gateId: GateId) => {
      e.dataTransfer.setData("application/qaulium-gate", gateId);
      e.dataTransfer.effectAllowed = "copy";
      setDragGate(gateId);
    },
    [],
  );

  const handleDragEnd = useCallback(() => {
    setDragGate(null);
  }, []);

  const handleClick = useCallback(
    (gateId: GateId) => {
      const gate = GATE_DEFINITIONS[gateId];
      if (!gate) return;

      if (gate.numQubits === 1) {
        // Place on qubit 0 by default
        addGate(gateId, [0], gate.defaultParams);
      } else if (gate.numQubits === 2 && circuit.numQubits >= 2) {
        addGate(gateId, [0, 1], gate.defaultParams);
      } else if (gate.numQubits === 3 && circuit.numQubits >= 3) {
        addGate(gateId, [0, 1, 2], gate.defaultParams);
      }
    },
    [addGate, circuit.numQubits],
  );

  return (
    <div className="flex w-[240px] shrink-0 flex-col overflow-hidden rounded-md border border-border bg-card">
      <div className="flex h-12 flex-shrink-0 items-center justify-between border-b border-border px-4 py-2 font-semibold">
        Gate Palette
      </div>
      <div className="border-b border-border p-3">
        <Input
          type="text"
          placeholder="Search gates..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-8"
        />
      </div>

      <div className="flex-1 overflow-y-auto p-3 custom-scroll">
        {CATEGORIES.map((cat) => {
          const gates = filtered.filter((g) => g.category === cat.key);
          if (gates.length === 0) return null;

          return (
            <div className="mb-6 flex flex-col gap-2" key={cat.key}>
              <div className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {cat.label}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {gates.map((gate) => (
                  <div
                    key={gate.id}
                    className="flex aspect-square cursor-grab items-center justify-center rounded-md border border-border bg-background text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground active:cursor-grabbing"
                    draggable
                    onDragStart={(e) => handleDragStart(e, gate.id)}
                    onDragEnd={handleDragEnd}
                    onClick={() => handleClick(gate.id)}
                    title={`${gate.name}\n${gate.description}`}
                    style={{
                      borderColor: dragGate === gate.id ? gate.color : undefined,
                      color: gate.color,
                    }}
                  >
                    {gate.label}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Info footer */}
      <div className="border-t border-border bg-muted/30 px-4 py-2 text-xs text-muted-foreground">
        Click to place · Drag onto circuit
      </div>
    </div>
  );
}
