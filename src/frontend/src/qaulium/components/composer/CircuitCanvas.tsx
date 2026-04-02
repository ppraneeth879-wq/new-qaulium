/**
 * Qaulium AI - Circuit Canvas
 * SVG-based quantum circuit rendering with drag-and-drop gate placement.
 */

import { useCallback, useMemo, useRef } from "react";
import { GATE_DEFINITIONS, type GateId } from "../../ir/gates";
import type { CircuitOperation } from "../../ir/circuit";
import { circuitDepth, findNextColumn } from "../../ir/circuit";
import { useComposerStore } from "../../stores/composerStore";

// Layout constants
const WIRE_SPACING = 56;
const COLUMN_WIDTH = 64;
const LEFT_MARGIN = 100;
const TOP_MARGIN = 40;
const GATE_WIDTH = 44;
const GATE_HEIGHT = 36;

export default function CircuitCanvas() {
  const svgRef = useRef<SVGSVGElement>(null);
  const {
    circuit,
    selectedOperationId,
    hoveredOperationId,
    selectOperation,
    hoverOperation,
    addGate,
    removeGate,
  } = useComposerStore();

  const depth = circuitDepth(circuit);
  const svgWidth = Math.max(LEFT_MARGIN + (depth + 3) * COLUMN_WIDTH + 80, 600);
  const svgHeight = Math.max(TOP_MARGIN + circuit.numQubits * WIRE_SPACING + 40, 200);

  // ---- Drop handling ----
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const gateId = e.dataTransfer.getData("application/qaulium-gate") as GateId;
      if (!gateId) return;

      const gate = GATE_DEFINITIONS[gateId];
      if (!gate) return;

      // Determine target qubit from Y position
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const y = e.clientY - rect.top;
      const qubit = Math.round((y - TOP_MARGIN) / WIRE_SPACING);
      const clampedQubit = Math.max(0, Math.min(qubit, circuit.numQubits - 1));

      const qubits: number[] = [clampedQubit];
      if (gate.numQubits === 2) {
        const q2 = clampedQubit + 1 < circuit.numQubits ? clampedQubit + 1 : clampedQubit - 1;
        if (q2 >= 0 && q2 < circuit.numQubits) qubits.push(q2);
        else return;
      }
      if (gate.numQubits === 3) {
        if (clampedQubit + 2 < circuit.numQubits) {
          qubits.push(clampedQubit + 1, clampedQubit + 2);
        } else return;
      }

      addGate(gateId, qubits, gate.defaultParams);
    },
    [addGate, circuit.numQubits],
  );

  // ---- Render helpers ----
  const wireY = (qubit: number) => TOP_MARGIN + qubit * WIRE_SPACING;
  const gateX = (column: number) => LEFT_MARGIN + column * COLUMN_WIDTH + COLUMN_WIDTH / 2;

  // ---- Render a single gate ----
  const renderGate = (op: CircuitOperation) => {
    const gate = GATE_DEFINITIONS[op.gateId];
    if (!gate) return null;

    const x = gateX(op.column);
    const isSelected = selectedOperationId === op.id;
    const isHovered = hoveredOperationId === op.id;

    const handleClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      selectOperation(isSelected ? null : op.id);
    };

    const handleContextMenu = (e: React.MouseEvent) => {
      e.preventDefault();
      removeGate(op.id);
    };

    // --- Barrier ---
    if (op.gateId === "barrier") {
      const y1 = wireY(Math.min(...op.qubits)) - 16;
      const y2 = wireY(Math.max(...op.qubits)) + 16;
      return (
        <g key={op.id} className="gate-element" onClick={handleClick}>
          <line x1={x} y1={y1} x2={x} y2={y2} className="barrier-line" />
        </g>
      );
    }

    // --- Multi-qubit gates ---
    if (gate.numQubits >= 2 && op.qubits.length >= 2) {
      const control = op.qubits[0];
      const target = op.qubits[op.qubits.length - 1];
      const controlY = wireY(control);
      const targetY = wireY(target);

      return (
        <g
          key={op.id}
          className={`gate-element ${isSelected ? "selected" : ""}`}
          onClick={handleClick}
          onContextMenu={handleContextMenu}
          onMouseEnter={() => hoverOperation(op.id)}
          onMouseLeave={() => hoverOperation(null)}
        >
          {/* Vertical control line */}
          <line
            x1={x}
            y1={controlY}
            x2={x}
            y2={targetY}
            className="control-line"
            style={{ stroke: gate.color }}
          />

          {/* Control dot(s) */}
          {op.qubits.slice(0, -1).map((q, i) => (
            <circle
              key={i}
              cx={x}
              cy={wireY(q)}
              r={5}
              className="control-dot"
              style={{ fill: gate.color }}
            />
          ))}

          {/* Target */}
          {op.gateId === "cx" || op.gateId === "ccx" ? (
            <>
              <circle
                cx={x}
                cy={targetY}
                r={14}
                className="target-circle"
                style={{ stroke: gate.color }}
              />
              <line
                x1={x}
                y1={targetY - 14}
                x2={x}
                y2={targetY + 14}
                style={{ stroke: gate.color, strokeWidth: 2 }}
              />
              <line
                x1={x - 14}
                y1={targetY}
                x2={x + 14}
                y2={targetY}
                style={{ stroke: gate.color, strokeWidth: 2 }}
              />
            </>
          ) : op.gateId === "swap" ? (
            <>
              {op.qubits.map((q, i) => (
                <g key={i}>
                  <line
                    x1={x - 8}
                    y1={wireY(q) - 8}
                    x2={x + 8}
                    y2={wireY(q) + 8}
                    style={{ stroke: gate.color, strokeWidth: 2 }}
                  />
                  <line
                    x1={x + 8}
                    y1={wireY(q) - 8}
                    x2={x - 8}
                    y2={wireY(q) + 8}
                    style={{ stroke: gate.color, strokeWidth: 2 }}
                  />
                </g>
              ))}
            </>
          ) : (
            <circle
              cx={x}
              cy={targetY}
              r={5}
              className="control-dot"
              style={{ fill: gate.color }}
            />
          )}

          {/* Selection highlight */}
          {isSelected && (
            <rect
              x={x - GATE_WIDTH / 2 - 4}
              y={Math.min(controlY, targetY) - GATE_HEIGHT / 2 - 4}
              width={GATE_WIDTH + 8}
              height={Math.abs(targetY - controlY) + GATE_HEIGHT + 8}
              fill="none"
              stroke="#818cf8"
              strokeWidth={1.5}
              strokeDasharray="4 3"
              rx={6}
            />
          )}
        </g>
      );
    }

    // --- Measurement gate ---
    if (op.gateId === "measure") {
      const y = wireY(op.qubits[0]);
      return (
        <g
          key={op.id}
          className={`gate-element ${isSelected ? "selected" : ""}`}
          onClick={handleClick}
          onContextMenu={handleContextMenu}
          onMouseEnter={() => hoverOperation(op.id)}
          onMouseLeave={() => hoverOperation(null)}
        >
            <rect
              x={x - GATE_WIDTH / 2}
              y={y - GATE_HEIGHT / 2}
              width={GATE_WIDTH}
              height={GATE_HEIGHT}
              className="gate-rect fill-card"
              stroke={gate.color}
            />
          {/* Measurement arc */}
          <path
            d={`M${x - 10},${y + 4} A12,12 0 0,1 ${x + 10},${y + 4}`}
            className="measure-arc"
          />
          {/* Measurement needle */}
          <line
            x1={x}
            y1={y + 4}
            x2={x + 7}
            y2={y - 8}
            className="measure-needle"
          />
        </g>
      );
    }

    // --- Single-qubit gate ---
    const y = wireY(op.qubits[0]);
    const paramText =
      op.params && op.params.length > 0
        ? op.params.map((p) => `${(p / Math.PI).toFixed(2)}π`).join(",")
        : null;

    return (
      <g
        key={op.id}
        className={`gate-element ${isSelected ? "selected" : ""}`}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        onMouseEnter={() => hoverOperation(op.id)}
        onMouseLeave={() => hoverOperation(null)}
      >
        <rect
          x={x - GATE_WIDTH / 2}
          y={y - GATE_HEIGHT / 2}
          width={GATE_WIDTH}
          height={GATE_HEIGHT}
          className="gate-rect"
          fill={`${gate.color}22`}
          stroke={gate.color}
        />
        <text x={x} y={y} className="gate-label">
          {gate.label}
        </text>
        {paramText && (
          <text x={x} y={y + GATE_HEIGHT / 2 + 10} className="gate-param-label">
            {paramText}
          </text>
        )}
      </g>
    );
  };

  return (
    <div
      className="flex-1 overflow-auto rounded-md border border-border bg-background shadow-inner custom-scroll"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div 
        className="min-h-full min-w-full p-4" 
        onClick={() => selectOperation(null)}
      >
        <svg
          ref={svgRef}
          width={svgWidth}
          height={svgHeight}
          className="block select-none"
        >
          {/* Qubit wires */}
          {Array.from({ length: circuit.numQubits }, (_, i) => {
            const y = wireY(i);
            return (
              <g key={`wire-${i}`}>
                <line
                  x1={30}
                  y1={y}
                  x2={svgWidth - 20}
                  y2={y}
                  className="stroke-border"
                  strokeWidth={1.5}
                />
                <text x={16} y={y} className="fill-foreground font-mono text-sm font-medium" dominantBaseline="central">
                  q{i}
                </text>
                <text
                  x={LEFT_MARGIN - 16}
                  y={y}
                  className="fill-muted-foreground font-mono text-xs"
                  dominantBaseline="central"
                  textAnchor="end"
                >
                  |0⟩
                </text>
              </g>
            );
          })}

          {/* Column guides */}
          {Array.from({ length: depth + 3 }, (_, i) => {
            const x = gateX(i);
            return (
              <line
                key={`col-${i}`}
                x1={x}
                y1={TOP_MARGIN - 20}
                x2={x}
                y2={svgHeight - 10}
                className="stroke-border"
                strokeWidth={1}
                strokeDasharray="4 4"
              />
            );
          })}

          {/* Gates */}
          {circuit.operations.map(renderGate)}

          {/* Empty state message */}
          {circuit.operations.length === 0 && (
            <text
              x={svgWidth / 2}
              y={svgHeight / 2}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-muted-foreground text-sm"
              fontFamily="inherit"
            >
              Click gates in the palette or drag them here to build your circuit
            </text>
          )}
        </svg>
      </div>
    </div>
  );
}
