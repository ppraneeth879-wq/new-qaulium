/**
 * Qaulium AI - Gate Catalog Configuration
 * Display metadata, categories, and template definitions for the gate palette.
 */

import type { GateId } from "../ir/gates";

export interface GateCategoryConfig {
  key: string;
  label: string;
  description: string;
  gates: GateId[];
}

/** Gate categories for the palette */
export const GATE_CATEGORIES: GateCategoryConfig[] = [
  {
    key: "common",
    label: "Common Gates",
    description: "Most frequently used quantum gates",
    gates: ["h", "x", "y", "z", "cx"],
  },
  {
    key: "single",
    label: "Single-Qubit",
    description: "Gates operating on a single qubit",
    gates: ["h", "x", "y", "z", "id", "reset"],
  },
  {
    key: "phase",
    label: "Phase Gates",
    description: "Gates affecting qubit phase",
    gates: ["s", "sdg", "t", "tdg", "u1"],
  },
  {
    key: "rotation",
    label: "Rotation Gates",
    description: "Parameterized rotation gates",
    gates: ["rx", "ry", "rz", "u2", "u3"],
  },
  {
    key: "multi",
    label: "Multi-Qubit",
    description: "Gates operating on two or more qubits",
    gates: ["cx", "cz", "swap", "ccx"],
  },
  {
    key: "measurement",
    label: "Measurement & Utility",
    description: "Measurement and circuit utilities",
    gates: ["measure", "barrier"],
  },
];

export interface CircuitTemplate {
  id: string;
  name: string;
  description: string;
  numQubits: number;
  tags: string[];
}

/** Circuit templates for quick-start */
export const CIRCUIT_TEMPLATES: CircuitTemplate[] = [
  {
    id: "bell",
    name: "Bell State",
    description:
      "Creates a maximally entangled state between two qubits using a Hadamard and CNOT gate.",
    numQubits: 2,
    tags: ["entanglement", "fundamental"],
  },
  {
    id: "ghz",
    name: "GHZ State",
    description:
      "Greenberger–Horne–Zeilinger state: a multi-qubit entangled state.",
    numQubits: 3,
    tags: ["entanglement", "multi-qubit"],
  },
  {
    id: "qft",
    name: "Quantum Fourier Transform",
    description:
      "The quantum analogue of the discrete Fourier transform, fundamental to many quantum algorithms.",
    numQubits: 3,
    tags: ["algorithm", "transform"],
  },
  {
    id: "grover",
    name: "Grover's Search",
    description:
      "Grover's algorithm for unstructured search, providing quadratic speedup.",
    numQubits: 2,
    tags: ["algorithm", "search"],
  },
  {
    id: "teleportation",
    name: "Quantum Teleportation",
    description:
      "Teleports the state of one qubit to another using entanglement and classical communication.",
    numQubits: 3,
    tags: ["protocol", "entanglement"],
  },
];

/** Gate keyboard shortcuts */
export const GATE_SHORTCUTS: Record<string, GateId> = {
  h: "h",
  x: "x",
  y: "y",
  z: "z",
  s: "s",
  t: "t",
  m: "measure",
  b: "barrier",
};
