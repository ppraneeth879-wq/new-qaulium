/**
 * Qaulium AI - Visualization Panel
 * Tabbed panel for measurement probabilities, statevector, and Bloch sphere.
 */

import { useMemo } from "react";
import { useComposerStore } from "../../stores/composerStore";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  abs2,
  phase as complexPhase,
  basisLabel,
  toString as complexToString,
} from "../../simulation/math-utils";

export default function VisualizationPanel() {
  const {
    visualizationPanelOpen,
    activeViewPanel,
    setActiveViewPanel,
    simulationResult,
    circuit,
  } = useComposerStore();

  if (!visualizationPanelOpen) return null;

  return (
    <div className="flex w-1/2 flex-col overflow-hidden rounded-md border border-border bg-card">
      <Tabs
        value={activeViewPanel}
        onValueChange={(val: any) => setActiveViewPanel(val)}
        className="flex h-full flex-col"
      >
        <div className="flex h-12 flex-shrink-0 items-center border-b border-border px-4">
          <TabsList className="bg-transparent">
            <TabsTrigger
              value="probabilities"
              className="data-[state=active]:bg-muted data-[state=active]:text-foreground"
            >
              Probabilities
            </TabsTrigger>
            <TabsTrigger
              value="statevector"
              className="data-[state=active]:bg-muted data-[state=active]:text-foreground"
            >
              Statevector
            </TabsTrigger>
            <TabsTrigger
              value="bloch"
              className="data-[state=active]:bg-muted data-[state=active]:text-foreground"
            >
              Bloch Sphere
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex-1 overflow-auto p-4 custom-scroll relative">
          {!simulationResult ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              Run simulation to see results
            </div>
          ) : !simulationResult.success ? (
            <div className="p-4 text-sm text-destructive">
              Simulation error: {simulationResult.error}
            </div>
          ) : (
            <>
              <TabsContent value="probabilities" className="h-full m-0 mt-0">
                <ProbabilitiesView
                  probabilities={simulationResult.probabilities}
                  numQubits={simulationResult.numQubits}
                />
              </TabsContent>
              <TabsContent value="statevector" className="h-full m-0 mt-0">
                <StatevectorView
                  stateVector={simulationResult.stateVector}
                  numQubits={simulationResult.numQubits}
                />
              </TabsContent>
              <TabsContent value="bloch" className="h-full m-0 mt-0">
                <BlochSphereView
                  stateVector={simulationResult.stateVector}
                  numQubits={simulationResult.numQubits}
                />
              </TabsContent>
            </>
          )}
        </div>
      </Tabs>
    </div>
  );
}

// ===== Probabilities Histogram =====
function ProbabilitiesView({
  probabilities,
  numQubits,
}: {
  probabilities: number[];
  numQubits: number;
}) {
  const significantStates = useMemo(() => {
    return probabilities
      .map((p, i) => ({
        index: i,
        label: basisLabel(i, numQubits),
        probability: p,
      }))
      .filter((s) => s.probability > 1e-10)
      .sort((a, b) => b.probability - a.probability);
  }, [probabilities, numQubits]);

  const maxProb = Math.max(...significantStates.map((s) => s.probability), 0.01);
  const barWidth = Math.min(
    40,
    Math.max(20, Math.floor(500 / Math.max(significantStates.length, 1))),
  );

  const svgWidth = Math.max(significantStates.length * (barWidth + 8) + 40, 200);
  const svgHeight = 200;
  const chartHeight = 150;
  const chartTop = 20;

  if (significantStates.length === 0) {
    return (
      <div className="text-center p-5 text-muted-foreground">
        No non-zero probabilities
      </div>
    );
  }

  return (
    <svg width={svgWidth} height={svgHeight} className="block w-full max-w-full">
      {significantStates.map((state, i) => {
        const x = 20 + i * (barWidth + 8);
        const barH = (state.probability / maxProb) * chartHeight;
        const y = chartTop + chartHeight - barH;

        const colorHue = (state.index * 137) % 360;
        const color = `hsl(${colorHue}, 70%, 50%)`;

        return (
          <g key={state.index}>
            {/* Bar */}
            <rect
              x={x}
              y={y}
              width={barWidth}
              height={barH}
              fill={color}
              rx={3}
              opacity={0.85}
              className="transition-all duration-300 hover:opacity-100"
            />
            {/* Probability label */}
            <text
              x={x + barWidth / 2}
              y={y - 6}
              className="fill-foreground text-[10px] font-medium"
              textAnchor="middle"
            >
              {(state.probability * 100).toFixed(1)}%
            </text>
            {/* Basis label */}
            <text
              x={x + barWidth / 2}
              y={chartTop + chartHeight + 16}
              className="fill-muted-foreground font-mono text-[10px]"
              textAnchor="middle"
            >
              {state.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ===== Statevector Table =====
function StatevectorView({
  stateVector,
  numQubits,
}: {
  stateVector: { re: number; im: number }[];
  numQubits: number;
}) {
  const entries = useMemo(() => {
    return stateVector
      .map((c, i) => ({
        index: i,
        label: basisLabel(i, numQubits),
        amplitude: c,
        probability: abs2(c),
        phase: complexPhase(c),
      }))
      .filter((e) => e.probability > 1e-12);
  }, [stateVector, numQubits]);

  return (
    <div className="h-full overflow-auto text-sm">
      <table className="w-full text-left">
        <thead className="sticky top-0 bg-card z-10">
          <tr className="border-b border-border text-muted-foreground">
            <th className="pb-2 font-medium">State</th>
            <th className="pb-2 font-medium">Amplitude</th>
            <th className="pb-2 font-medium">Probability</th>
            <th className="pb-2 font-medium">Phase</th>
            <th className="pb-2 font-medium w-[30%]">|Amp|</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.index} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
              <td className="py-2 pr-4 font-mono text-primary font-medium">
                {entry.label}
              </td>
              <td className="py-2 pr-4 font-mono text-xs">
                {complexToString(entry.amplitude, 4)}
              </td>
              <td className="py-2 pr-4">{(entry.probability * 100).toFixed(2)}%</td>
              <td className="py-2 pr-4 flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full bg-gradient-to-tr from-primary to-accent relative"
                  style={{
                    transform: `rotate(${entry.phase}rad)`,
                  }}
                  title={`${((entry.phase * 180) / Math.PI).toFixed(1)}°`}
                >
                  <div className="absolute top-0 right-0 w-1 h-1 bg-background rounded-full" />
                </div>
                <span className="text-xs text-muted-foreground">
                  {((entry.phase * 180) / Math.PI).toFixed(1)}°
                </span>
              </td>
              <td className="py-2">
                <div
                  className="h-1.5 rounded-full bg-primary"
                  style={{
                    width: `${Math.sqrt(entry.probability) * 100}%`,
                  }}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ===== Bloch Sphere =====
function BlochSphereView({
  stateVector,
  numQubits,
}: {
  stateVector: { re: number; im: number }[];
  numQubits: number;
}) {
  // Bloch sphere only meaningful for single qubit
  if (numQubits > 1) {
    // Show partial trace note
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4">
        <SingleQubitBloch alpha={stateVector[0]} beta={stateVector[1]} qubitLabel="q0 (first 2 amplitudes)" />
        <div className="text-[11px] text-muted-foreground max-w-xs text-center">
          Showing Bloch sphere for the first qubit (approximate for entangled states)
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center h-full">
      <SingleQubitBloch alpha={stateVector[0]} beta={stateVector[1]} qubitLabel="q0" />
    </div>
  );
}

function SingleQubitBloch({
  alpha,
  beta,
  qubitLabel,
}: {
  alpha: { re: number; im: number };
  beta: { re: number; im: number };
  qubitLabel: string;
}) {
  // Compute Bloch vector from |ψ⟩ = α|0⟩ + β|1⟩
  const size = 180;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 20;

  // Bloch sphere coordinates
  const theta = 2 * Math.acos(Math.sqrt(abs2(alpha)));
  const phi = complexPhase(beta) - complexPhase(alpha);

  const bx = Math.sin(theta) * Math.cos(phi);
  const by = Math.sin(theta) * Math.sin(phi);
  const bz = Math.cos(theta);

  // Project 3D to 2D (simple orthographic)
  const projX = cx + bx * r * 0.85;
  const projY = cy - bz * r * 0.85 + by * r * 0.2;

  return (
    <svg width={size} height={size + 24}>
      {/* Background circle */}
      <circle cx={cx} cy={cy} r={r} className="fill-muted/20 stroke-border stroke-[1.5px]" />

      {/* Equator ellipse */}
      <ellipse
        cx={cx}
        cy={cy}
        rx={r}
        ry={r * 0.3}
        className="fill-none stroke-border/50 stroke-1"
        strokeDasharray="4 4"
      />

      {/* Z-axis */}
      <line
        x1={cx}
        y1={cy - r - 5}
        x2={cx}
        y2={cy + r + 5}
        className="stroke-muted-foreground/30 stroke-1"
      />
      {/* X-axis */}
      <line
        x1={cx - r - 5}
        y1={cy}
        x2={cx + r + 5}
        y2={cy}
        className="stroke-muted-foreground/30 stroke-1"
      />

      {/* Axis labels */}
      <text x={cx} y={cy - r - 8} className="fill-muted-foreground text-[10px] font-medium" textAnchor="middle">
        |0⟩
      </text>
      <text x={cx} y={cy + r + 16} className="fill-muted-foreground text-[10px] font-medium" textAnchor="middle">
        |1⟩
      </text>
      <text x={cx + r + 8} y={cy + 4} className="fill-muted-foreground text-[10px] font-medium" textAnchor="start">
        +X
      </text>

      {/* State vector arrow */}
      <line
        x1={cx}
        y1={cy}
        x2={projX}
        y2={projY}
        className="stroke-primary stroke-[2px]"
      />

      {/* State point */}
      <circle
        cx={projX}
        cy={projY}
        r={5}
        className="fill-primary stroke-background stroke-[1.5px]"
      />

      {/* Origin dot */}
      <circle cx={cx} cy={cy} r={2} className="fill-muted-foreground" />

      {/* Qubit label */}
      <text
        x={cx}
        y={size + 18}
        textAnchor="middle"
        className="fill-muted-foreground text-[11px] font-medium"
      >
        {qubitLabel}
      </text>
    </svg>
  );
}
