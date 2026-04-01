/**
 * Qaulium AI - Quantum Gate Definitions
 * Matrix representations and metadata for standard quantum gates.
 */

import {
  type Complex,
  type Matrix,
  complex,
  ZERO,
  ONE,
  expI,
  scale,
} from "../simulation/math-utils";

const SQRT2_INV = 1 / Math.sqrt(2);
const s2 = complex(SQRT2_INV);

export type GateId =
  | "h"
  | "x"
  | "y"
  | "z"
  | "s"
  | "sdg"
  | "t"
  | "tdg"
  | "rx"
  | "ry"
  | "rz"
  | "u1"
  | "u2"
  | "u3"
  | "id"
  | "cx"
  | "cz"
  | "swap"
  | "ccx"
  | "measure"
  | "barrier"
  | "reset";

export interface GateDefinition {
  id: GateId;
  name: string;
  /** Short display label on circuit */
  label: string;
  /** Number of qubits the gate acts on */
  numQubits: number;
  /** Number of classical bits consumed (measurement) */
  numClbits?: number;
  /** Whether the gate accepts angle parameters */
  parameterized: boolean;
  /** Parameter names */
  params?: string[];
  /** Default parameter values (radians) */
  defaultParams?: number[];
  /** Returns the unitary matrix for given parameters */
  matrix: (params?: number[]) => Matrix;
  /** Category for palette grouping */
  category: "single" | "multi" | "measurement" | "barrier" | "phase";
  /** Color for rendering */
  color: string;
  /** Description */
  description: string;
}

// ---------- Single-qubit gate matrices ----------

const I_MATRIX: Matrix = [
  [ONE, ZERO],
  [ZERO, ONE],
];

const H_MATRIX: Matrix = [
  [s2, s2],
  [s2, complex(-SQRT2_INV)],
];

const X_MATRIX: Matrix = [
  [ZERO, ONE],
  [ONE, ZERO],
];

const Y_MATRIX: Matrix = [
  [ZERO, complex(0, -1)],
  [complex(0, 1), ZERO],
];

const Z_MATRIX: Matrix = [
  [ONE, ZERO],
  [ZERO, complex(-1)],
];

const S_MATRIX: Matrix = [
  [ONE, ZERO],
  [ZERO, complex(0, 1)],
];

const SDG_MATRIX: Matrix = [
  [ONE, ZERO],
  [ZERO, complex(0, -1)],
];

const T_MATRIX: Matrix = [
  [ONE, ZERO],
  [ZERO, expI(Math.PI / 4)],
];

const TDG_MATRIX: Matrix = [
  [ONE, ZERO],
  [ZERO, expI(-Math.PI / 4)],
];

function rxMatrix(theta: number): Matrix {
  const c = Math.cos(theta / 2);
  const s_val = Math.sin(theta / 2);
  return [
    [complex(c), complex(0, -s_val)],
    [complex(0, -s_val), complex(c)],
  ];
}

function ryMatrix(theta: number): Matrix {
  const c = Math.cos(theta / 2);
  const s_val = Math.sin(theta / 2);
  return [
    [complex(c), complex(-s_val)],
    [complex(s_val), complex(c)],
  ];
}

function rzMatrix(theta: number): Matrix {
  return [
    [expI(-theta / 2), ZERO],
    [ZERO, expI(theta / 2)],
  ];
}

function u1Matrix(lambda: number): Matrix {
  return [
    [ONE, ZERO],
    [ZERO, expI(lambda)],
  ];
}

function u2Matrix(phi: number, lambda: number): Matrix {
  return [
    [s2, scale(expI(lambda), -SQRT2_INV)],
    [scale(expI(phi), SQRT2_INV), scale(expI(phi + lambda), SQRT2_INV)],
  ];
}

function u3Matrix(theta: number, phi: number, lambda: number): Matrix {
  const c = Math.cos(theta / 2);
  const s_val = Math.sin(theta / 2);
  return [
    [complex(c), scale(expI(lambda), -s_val)],
    [scale(expI(phi), s_val), scale(expI(phi + lambda), c)],
  ];
}

// ---------- Multi-qubit gate matrices (4x4) ----------

const CX_MATRIX: Matrix = [
  [ONE, ZERO, ZERO, ZERO],
  [ZERO, ONE, ZERO, ZERO],
  [ZERO, ZERO, ZERO, ONE],
  [ZERO, ZERO, ONE, ZERO],
];

const CZ_MATRIX: Matrix = [
  [ONE, ZERO, ZERO, ZERO],
  [ZERO, ONE, ZERO, ZERO],
  [ZERO, ZERO, ONE, ZERO],
  [ZERO, ZERO, ZERO, complex(-1)],
];

const SWAP_MATRIX: Matrix = [
  [ONE, ZERO, ZERO, ZERO],
  [ZERO, ZERO, ONE, ZERO],
  [ZERO, ONE, ZERO, ZERO],
  [ZERO, ZERO, ZERO, ONE],
];

// ---------- Gate catalog ----------

export const GATE_DEFINITIONS: Record<GateId, GateDefinition> = {
  id: {
    id: "id",
    name: "Identity",
    label: "I",
    numQubits: 1,
    parameterized: false,
    matrix: () => I_MATRIX,
    category: "single",
    color: "#6B7280",
    description: "Identity gate – does nothing.",
  },
  h: {
    id: "h",
    name: "Hadamard",
    label: "H",
    numQubits: 1,
    parameterized: false,
    matrix: () => H_MATRIX,
    category: "single",
    color: "#FBBF24",
    description: "Creates an equal superposition of |0⟩ and |1⟩.",
  },
  x: {
    id: "x",
    name: "Pauli-X",
    label: "X",
    numQubits: 1,
    parameterized: false,
    matrix: () => X_MATRIX,
    category: "single",
    color: "#EF4444",
    description: "Bit-flip gate. Equivalent to a NOT gate.",
  },
  y: {
    id: "y",
    name: "Pauli-Y",
    label: "Y",
    numQubits: 1,
    parameterized: false,
    matrix: () => Y_MATRIX,
    category: "single",
    color: "#22C55E",
    description: "Pauli-Y rotation gate.",
  },
  z: {
    id: "z",
    name: "Pauli-Z",
    label: "Z",
    numQubits: 1,
    parameterized: false,
    matrix: () => Z_MATRIX,
    category: "single",
    color: "#3B82F6",
    description: "Phase-flip gate.",
  },
  s: {
    id: "s",
    name: "S Gate",
    label: "S",
    numQubits: 1,
    parameterized: false,
    matrix: () => S_MATRIX,
    category: "phase",
    color: "#8B5CF6",
    description: "π/2 phase gate (√Z).",
  },
  sdg: {
    id: "sdg",
    name: "S† Gate",
    label: "S†",
    numQubits: 1,
    parameterized: false,
    matrix: () => SDG_MATRIX,
    category: "phase",
    color: "#7C3AED",
    description: "Inverse of S gate.",
  },
  t: {
    id: "t",
    name: "T Gate",
    label: "T",
    numQubits: 1,
    parameterized: false,
    matrix: () => T_MATRIX,
    category: "phase",
    color: "#A78BFA",
    description: "π/4 phase gate (√S).",
  },
  tdg: {
    id: "tdg",
    name: "T† Gate",
    label: "T†",
    numQubits: 1,
    parameterized: false,
    matrix: () => TDG_MATRIX,
    category: "phase",
    color: "#9061F9",
    description: "Inverse of T gate.",
  },
  rx: {
    id: "rx",
    name: "Rx Rotation",
    label: "Rx",
    numQubits: 1,
    parameterized: true,
    params: ["θ"],
    defaultParams: [Math.PI / 2],
    matrix: (p) => rxMatrix(p?.[0] ?? Math.PI / 2),
    category: "single",
    color: "#F97316",
    description: "Rotation around X-axis by angle θ.",
  },
  ry: {
    id: "ry",
    name: "Ry Rotation",
    label: "Ry",
    numQubits: 1,
    parameterized: true,
    params: ["θ"],
    defaultParams: [Math.PI / 2],
    matrix: (p) => ryMatrix(p?.[0] ?? Math.PI / 2),
    category: "single",
    color: "#14B8A6",
    description: "Rotation around Y-axis by angle θ.",
  },
  rz: {
    id: "rz",
    name: "Rz Rotation",
    label: "Rz",
    numQubits: 1,
    parameterized: true,
    params: ["θ"],
    defaultParams: [Math.PI / 2],
    matrix: (p) => rzMatrix(p?.[0] ?? Math.PI / 2),
    category: "single",
    color: "#06B6D4",
    description: "Rotation around Z-axis by angle θ.",
  },
  u1: {
    id: "u1",
    name: "U1 Gate",
    label: "U1",
    numQubits: 1,
    parameterized: true,
    params: ["λ"],
    defaultParams: [Math.PI / 4],
    matrix: (p) => u1Matrix(p?.[0] ?? Math.PI / 4),
    category: "phase",
    color: "#D946EF",
    description: "Single-parameter phase gate U1(λ).",
  },
  u2: {
    id: "u2",
    name: "U2 Gate",
    label: "U2",
    numQubits: 1,
    parameterized: true,
    params: ["φ", "λ"],
    defaultParams: [0, Math.PI],
    matrix: (p) => u2Matrix(p?.[0] ?? 0, p?.[1] ?? Math.PI),
    category: "single",
    color: "#EC4899",
    description: "Two-parameter single-qubit gate U2(φ, λ).",
  },
  u3: {
    id: "u3",
    name: "U3 Gate",
    label: "U3",
    numQubits: 1,
    parameterized: true,
    params: ["θ", "φ", "λ"],
    defaultParams: [Math.PI / 2, 0, Math.PI],
    matrix: (p) =>
      u3Matrix(p?.[0] ?? Math.PI / 2, p?.[1] ?? 0, p?.[2] ?? Math.PI),
    category: "single",
    color: "#F43F5E",
    description: "General single-qubit unitary U3(θ, φ, λ).",
  },
  cx: {
    id: "cx",
    name: "CNOT",
    label: "CX",
    numQubits: 2,
    parameterized: false,
    matrix: () => CX_MATRIX,
    category: "multi",
    color: "#0EA5E9",
    description:
      "Controlled-NOT gate. Flips the target qubit if the control qubit is |1⟩.",
  },
  cz: {
    id: "cz",
    name: "CZ Gate",
    label: "CZ",
    numQubits: 2,
    parameterized: false,
    matrix: () => CZ_MATRIX,
    category: "multi",
    color: "#2563EB",
    description:
      "Controlled-Z gate. Applies Z to the target if the control is |1⟩.",
  },
  swap: {
    id: "swap",
    name: "SWAP",
    label: "SWAP",
    numQubits: 2,
    parameterized: false,
    matrix: () => SWAP_MATRIX,
    category: "multi",
    color: "#10B981",
    description: "Swaps the states of two qubits.",
  },
  ccx: {
    id: "ccx",
    name: "Toffoli",
    label: "CCX",
    numQubits: 3,
    parameterized: false,
    matrix: () => {
      // 8x8 identity with bottom-right 2x2 swapped
      const m: Matrix = [];
      for (let i = 0; i < 8; i++) {
        m[i] = [];
        for (let j = 0; j < 8; j++) {
          if (i === 6 && j === 7) m[i][j] = ONE;
          else if (i === 7 && j === 6) m[i][j] = ONE;
          else if (i === j && i !== 6 && i !== 7) m[i][j] = ONE;
          else m[i][j] = ZERO;
        }
      }
      return m;
    },
    category: "multi",
    color: "#059669",
    description:
      "Toffoli gate (doubly-controlled NOT). Flips target if both controls are |1⟩.",
  },
  measure: {
    id: "measure",
    name: "Measurement",
    label: "M",
    numQubits: 1,
    numClbits: 1,
    parameterized: false,
    matrix: () => I_MATRIX, // measurement handled separately in sim
    category: "measurement",
    color: "#64748B",
    description: "Measures the qubit in the computational basis.",
  },
  barrier: {
    id: "barrier",
    name: "Barrier",
    label: "||",
    numQubits: 1,
    parameterized: false,
    matrix: () => I_MATRIX,
    category: "barrier",
    color: "#94A3B8",
    description:
      "Visual barrier to prevent gate reordering during optimization.",
  },
  reset: {
    id: "reset",
    name: "Reset",
    label: "|0⟩",
    numQubits: 1,
    parameterized: false,
    matrix: () => I_MATRIX, // reset handled separately in sim
    category: "single",
    color: "#78716C",
    description: "Resets the qubit to the |0⟩ state.",
  },
};

/** Get an ordered list of gates for the palette */
export function getPaletteGates(): GateDefinition[] {
  const order: GateId[] = [
    "h", "x", "y", "z",
    "s", "sdg", "t", "tdg",
    "rx", "ry", "rz",
    "u1", "u2", "u3",
    "cx", "cz", "swap", "ccx",
    "measure", "barrier", "reset", "id",
  ];
  return order.map((id) => GATE_DEFINITIONS[id]);
}
