/**
 * Qaulium AI - Visualization Panel
 * Tabbed panel for measurement probabilities, statevector, and Bloch sphere.
 */

import { useMemo, useRef } from "react";
import { useComposerStore } from "../../stores/composerStore";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import * as THREE from "three";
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

// ===== Bloch Sphere (WebGL / Three.js) =====
function BlochSphereView({
  stateVector,
  numQubits,
}: {
  stateVector: { re: number; im: number }[];
  numQubits: number;
}) {
  if (numQubits > 1) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4">
        <div className="flex-1 w-full relative min-h-[300px]">
          <SingleQubitBlochWebGL alpha={stateVector[0]} beta={stateVector[1]} qubitLabel="q0 (first 2 amplitudes)" />
        </div>
        <div className="text-[11px] text-muted-foreground max-w-xs text-center border-t border-border pt-2 pb-2">
          Showing 3D Bloch sphere for the first qubit (approximate for entangled states)
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full h-full relative min-h-[300px]">
      <SingleQubitBlochWebGL alpha={stateVector[0]} beta={stateVector[1]} qubitLabel="q0" />
    </div>
  );
}

function SingleQubitBlochWebGL({
  alpha,
  beta,
  qubitLabel,
}: {
  alpha: { re: number; im: number };
  beta: { re: number; im: number };
  qubitLabel: string;
}) {
  const theta = 2 * Math.acos(Math.sqrt(abs2(alpha)));
  const phi = complexPhase(beta) - complexPhase(alpha);

  // Convert Bloch coordinates to X, Y, Z (Note: Y is UP in Three.js, so we map Z -> Y, X -> X, Y -> Z)
  const px = Math.sin(theta) * Math.cos(phi);
  const pz = Math.sin(theta) * Math.sin(phi);
  const py = Math.cos(theta); // Z in Bloch mapping to Y in WebGL

  const arrowDir = useMemo(() => new THREE.Vector3(px, py, pz).normalize(), [px, py, pz]);

  return (
    <Canvas camera={{ position: [2.5, 1.5, 2.5], fov: 50 }}>
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <directionalLight position={[-10, -10, -5]} intensity={0.5} />

      {/* Interactive Controls */}
      <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />

      {/* Axis Lines */}
      {/* X Axis */}
      <line>
        <bufferGeometry attach="geometry" {...new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-1.2, 0, 0), new THREE.Vector3(1.2, 0, 0)]) as any} />
        <lineBasicMaterial attach="material" color="#64748b" opacity={0.5} transparent />
      </line>
      <Text position={[1.4, 0, 0]} fontSize={0.15} color="#94a3b8">+X</Text>
      
      {/* Y Axis (which represents Qubit Z) */}
      <line>
        <bufferGeometry attach="geometry" {...new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -1.2, 0), new THREE.Vector3(0, 1.2, 0)]) as any} />
        <lineBasicMaterial attach="material" color="#64748b" opacity={0.5} transparent />
      </line>
      <Text position={[0, 1.35, 0]} fontSize={0.15} color="#fff">|0⟩</Text>
      <Text position={[0, -1.35, 0]} fontSize={0.15} color="#fff">|1⟩</Text>
      
      {/* Z Axis (which represents Qubit Y) */}
      <line>
        <bufferGeometry attach="geometry" {...new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, -1.2), new THREE.Vector3(0, 0, 1.2)]) as any} />
        <lineBasicMaterial attach="material" color="#64748b" opacity={0.5} transparent />
      </line>
      <Text position={[0, 0, 1.4]} fontSize={0.15} color="#94a3b8">+Y</Text>

      {/* The Sphere Wireframe */}
      <mesh>
        <sphereGeometry args={[1, 32, 16]} />
        <meshBasicMaterial color="#334155" wireframe opacity={0.15} transparent side={THREE.DoubleSide} />
      </mesh>
      
      <mesh>
        <sphereGeometry args={[1, 32, 16]} />
        <meshPhysicalMaterial color="#0f172a" transparent opacity={0.3} metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Equator */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.99, 1.01, 64]} />
        <meshBasicMaterial color="#475569" opacity={0.5} transparent side={THREE.DoubleSide} />
      </mesh>

      {/* Vector Arrow */}
      <arrowHelper args={[arrowDir, new THREE.Vector3(0, 0, 0), 1, 0xef4444, 0.2, 0.1]} />

      {/* Qubit Label Floating */}
      <Text position={[1.5, 1.5, 0]} fontSize={0.12} color="#fbbf24">
        {qubitLabel}
      </Text>
    </Canvas>
  );
}
