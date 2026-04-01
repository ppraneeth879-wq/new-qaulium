/**
 * Qaulium AI - State Vector Simulator
 * Pure TypeScript quantum state vector simulator for in-browser execution.
 * Supports up to ~12 qubits (4096 amplitudes).
 */

import type { GateId } from "../ir/gates";
import { GATE_DEFINITIONS } from "../ir/gates";
import type { Circuit, CircuitOperation } from "../ir/circuit";
import {
  type Complex,
  type StateVector,
  type Matrix,
  ZERO,
  ONE,
  complex,
  add,
  mul,
  abs2,
  initialState,
  probabilities,
  identityMatrix,
  tensorProduct,
  applyMatrix,
} from "./math-utils";

const MAX_QUBITS = 14;

export interface SimulationResult {
  /** Final state vector */
  stateVector: StateVector;
  /** Measurement probabilities */
  probabilities: number[];
  /** Number of qubits */
  numQubits: number;
  /** Intermediate state vectors (one per column for step-through) */
  intermediateStates: StateVector[];
  /** Simulation time in milliseconds */
  simulationTimeMs: number;
  /** Whether simulation was successful */
  success: boolean;
  /** Error message if simulation failed */
  error?: string;
}

/**
 * Build the full 2^n × 2^n unitary for a single-qubit gate acting on
 * qubit `target` in an `n`-qubit system.
 */
function singleQubitGateMatrix(
  gateMat: Matrix,
  target: number,
  numQubits: number,
): Matrix {
  // Build I ⊗ I ⊗ ... ⊗ Gate ⊗ ... ⊗ I
  let result: Matrix = [[ONE]]; // 1x1 identity seed
  for (let q = 0; q < numQubits; q++) {
    const m = q === target ? gateMat : identityMatrix(2);
    result = tensorProduct(result, m);
  }
  return result;
}

/**
 * Build the full unitary for a CNOT gate between control and target
 * in an n-qubit system.  Works for any control/target ordering.
 */
function cnotGateMatrix(
  control: number,
  target: number,
  numQubits: number,
): Matrix {
  const dim = 1 << numQubits;
  const result: Matrix = [];
  for (let i = 0; i < dim; i++) {
    result[i] = [];
    for (let j = 0; j < dim; j++) {
      result[i][j] = ZERO;
    }
  }

  for (let i = 0; i < dim; i++) {
    const controlBit = (i >> (numQubits - 1 - control)) & 1;
    if (controlBit === 0) {
      result[i][i] = ONE;
    } else {
      // Flip the target bit
      const j = i ^ (1 << (numQubits - 1 - target));
      result[i][j] = ONE;
    }
  }
  return result;
}

/**
 * Build the full unitary for a controlled-Z gate.
 */
function czGateMatrix(
  control: number,
  target: number,
  numQubits: number,
): Matrix {
  const dim = 1 << numQubits;
  const result: Matrix = [];
  for (let i = 0; i < dim; i++) {
    result[i] = [];
    for (let j = 0; j < dim; j++) {
      result[i][j] = i === j ? ONE : ZERO;
    }
  }

  for (let i = 0; i < dim; i++) {
    const controlBit = (i >> (numQubits - 1 - control)) & 1;
    const targetBit = (i >> (numQubits - 1 - target)) & 1;
    if (controlBit === 1 && targetBit === 1) {
      result[i][i] = complex(-1);
    }
  }
  return result;
}

/**
 * Build the full unitary for a SWAP gate.
 */
function swapGateMatrix(
  q1: number,
  q2: number,
  numQubits: number,
): Matrix {
  const dim = 1 << numQubits;
  const result: Matrix = [];
  for (let i = 0; i < dim; i++) {
    result[i] = [];
    for (let j = 0; j < dim; j++) {
      result[i][j] = ZERO;
    }
  }

  for (let i = 0; i < dim; i++) {
    const bit1 = (i >> (numQubits - 1 - q1)) & 1;
    const bit2 = (i >> (numQubits - 1 - q2)) & 1;
    if (bit1 === bit2) {
      result[i][i] = ONE;
    } else {
      // Swap the two bits
      let j = i;
      j ^= 1 << (numQubits - 1 - q1);
      j ^= 1 << (numQubits - 1 - q2);
      result[i][j] = ONE;
    }
  }
  return result;
}

/**
 * Build the full unitary for a Toffoli (CCX) gate.
 */
function ccxGateMatrix(
  control1: number,
  control2: number,
  target: number,
  numQubits: number,
): Matrix {
  const dim = 1 << numQubits;
  const result: Matrix = [];
  for (let i = 0; i < dim; i++) {
    result[i] = [];
    for (let j = 0; j < dim; j++) {
      result[i][j] = ZERO;
    }
  }

  for (let i = 0; i < dim; i++) {
    const c1 = (i >> (numQubits - 1 - control1)) & 1;
    const c2 = (i >> (numQubits - 1 - control2)) & 1;
    if (c1 === 1 && c2 === 1) {
      const j = i ^ (1 << (numQubits - 1 - target));
      result[i][j] = ONE;
    } else {
      result[i][i] = ONE;
    }
  }
  return result;
}

/**
 * Apply a single operation to the state vector.
 */
function applyOperation(
  sv: StateVector,
  op: CircuitOperation,
  numQubits: number,
): StateVector {
  const gate = GATE_DEFINITIONS[op.gateId];
  if (!gate) return sv;

  // Skip barriers and measurements in unitary simulation
  if (op.gateId === "barrier") return sv;
  if (op.gateId === "measure") return sv; // measurement is non-unitary
  if (op.gateId === "reset") {
    // Simple reset: project to |0⟩ and renormalize
    return sv; // simplified for now
  }

  let fullMatrix: Matrix;

  if (gate.numQubits === 1) {
    const gateMat = gate.matrix(op.params);
    fullMatrix = singleQubitGateMatrix(gateMat, op.qubits[0], numQubits);
  } else if (op.gateId === "cx") {
    fullMatrix = cnotGateMatrix(op.qubits[0], op.qubits[1], numQubits);
  } else if (op.gateId === "cz") {
    fullMatrix = czGateMatrix(op.qubits[0], op.qubits[1], numQubits);
  } else if (op.gateId === "swap") {
    fullMatrix = swapGateMatrix(op.qubits[0], op.qubits[1], numQubits);
  } else if (op.gateId === "ccx") {
    fullMatrix = ccxGateMatrix(
      op.qubits[0],
      op.qubits[1],
      op.qubits[2],
      numQubits,
    );
  } else {
    // Unknown multi-qubit gate - skip
    return sv;
  }

  return applyMatrix(fullMatrix, sv);
}

/**
 * Simulate a complete quantum circuit.
 * Returns the final state vector and intermediate states for step-through visualization.
 */
export function simulateCircuit(circuit: Circuit): SimulationResult {
  const startTime = performance.now();

  if (circuit.numQubits > MAX_QUBITS) {
    return {
      stateVector: [],
      probabilities: [],
      numQubits: circuit.numQubits,
      intermediateStates: [],
      simulationTimeMs: performance.now() - startTime,
      success: false,
      error: `Too many qubits (${circuit.numQubits}). Maximum supported: ${MAX_QUBITS}.`,
    };
  }

  try {
    let sv = initialState(circuit.numQubits);
    const intermediateStates: StateVector[] = [sv.slice()];

    // Group operations by column for step-through
    const maxCol =
      circuit.operations.length > 0
        ? Math.max(...circuit.operations.map((op) => op.column))
        : -1;

    for (let col = 0; col <= maxCol; col++) {
      const opsInCol = circuit.operations.filter((op) => op.column === col);
      for (const op of opsInCol) {
        sv = applyOperation(sv, op, circuit.numQubits);
      }
      intermediateStates.push(sv.slice());
    }

    const probs = probabilities(sv);
    const elapsed = performance.now() - startTime;

    return {
      stateVector: sv,
      probabilities: probs,
      numQubits: circuit.numQubits,
      intermediateStates,
      simulationTimeMs: elapsed,
      success: true,
    };
  } catch (error) {
    return {
      stateVector: [],
      probabilities: [],
      numQubits: circuit.numQubits,
      intermediateStates: [],
      simulationTimeMs: performance.now() - startTime,
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
