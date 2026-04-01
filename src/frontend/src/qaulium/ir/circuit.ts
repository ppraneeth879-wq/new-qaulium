/**
 * Qaulium AI - Circuit Intermediate Representation
 * Data structures representing quantum circuits.
 */

import type { GateId } from "./gates";

/** A single operation in the circuit */
export interface CircuitOperation {
  /** Unique ID for this operation instance */
  id: string;
  /** Gate type identifier */
  gateId: GateId;
  /** Target qubit indices (0-based) */
  qubits: number[];
  /** Optional parameter values (radians) */
  params?: number[];
  /** Column position in the circuit grid */
  column: number;
  /** Optional label override */
  label?: string;
}

/** A qubit register entry */
export interface QubitRegister {
  /** Register name */
  name: string;
  /** Number of qubits in this register */
  size: number;
}

/** A classical register entry */
export interface ClassicalRegister {
  /** Register name */
  name: string;
  /** Number of classical bits */
  size: number;
}

/** Complete circuit representation */
export interface Circuit {
  /** Circuit name */
  name: string;
  /** Qubit registers */
  qregs: QubitRegister[];
  /** Classical registers */
  cregs: ClassicalRegister[];
  /** Ordered list of operations */
  operations: CircuitOperation[];
  /** Total number of qubits */
  numQubits: number;
  /** Total number of classical bits */
  numClbits: number;
  /** Circuit metadata */
  metadata?: Record<string, unknown>;
}

let _nextOpId = 1;

/** Generate a unique operation ID */
export function nextOpId(): string {
  return `op_${_nextOpId++}`;
}

/** Reset the operation ID counter (for testing) */
export function resetOpIdCounter(): void {
  _nextOpId = 1;
}

/** Create an empty circuit with given number of qubits */
export function createCircuit(
  numQubits = 2,
  name = "Untitled Circuit",
): Circuit {
  return {
    name,
    qregs: [{ name: "q", size: numQubits }],
    cregs: [{ name: "c", size: numQubits }],
    operations: [],
    numQubits,
    numClbits: numQubits,
  };
}

/** Add an operation to the circuit */
export function addOperation(
  circuit: Circuit,
  gateId: GateId,
  qubits: number[],
  params?: number[],
  column?: number,
): Circuit {
  const maxColumn =
    circuit.operations.length > 0
      ? Math.max(...circuit.operations.map((op) => op.column))
      : -1;

  const op: CircuitOperation = {
    id: nextOpId(),
    gateId,
    qubits: [...qubits],
    params: params ? [...params] : undefined,
    column: column ?? maxColumn + 1,
  };

  return {
    ...circuit,
    operations: [...circuit.operations, op],
  };
}

/** Remove an operation by ID */
export function removeOperation(
  circuit: Circuit,
  operationId: string,
): Circuit {
  return {
    ...circuit,
    operations: circuit.operations.filter((op) => op.id !== operationId),
  };
}

/** Update an operation's parameters */
export function updateOperationParams(
  circuit: Circuit,
  operationId: string,
  params: number[],
): Circuit {
  return {
    ...circuit,
    operations: circuit.operations.map((op) =>
      op.id === operationId ? { ...op, params: [...params] } : op,
    ),
  };
}

/** Add a qubit to the circuit */
export function addQubit(circuit: Circuit): Circuit {
  const newNumQubits = circuit.numQubits + 1;
  return {
    ...circuit,
    numQubits: newNumQubits,
    numClbits: newNumQubits,
    qregs: [{ name: "q", size: newNumQubits }],
    cregs: [{ name: "c", size: newNumQubits }],
  };
}

/** Remove the last qubit from the circuit */
export function removeQubit(circuit: Circuit): Circuit {
  if (circuit.numQubits <= 1) return circuit;
  const newNumQubits = circuit.numQubits - 1;
  // Remove any operations that reference the removed qubit
  const filtered = circuit.operations.filter(
    (op) => !op.qubits.some((q) => q >= newNumQubits),
  );
  return {
    ...circuit,
    numQubits: newNumQubits,
    numClbits: newNumQubits,
    qregs: [{ name: "q", size: newNumQubits }],
    cregs: [{ name: "c", size: newNumQubits }],
    operations: filtered,
  };
}

/** Get the circuit depth (number of columns used) */
export function circuitDepth(circuit: Circuit): number {
  if (circuit.operations.length === 0) return 0;
  return Math.max(...circuit.operations.map((op) => op.column)) + 1;
}

/** Find the next available column for a given set of qubits */
export function findNextColumn(
  circuit: Circuit,
  qubits: number[],
): number {
  let maxCol = -1;
  for (const op of circuit.operations) {
    if (op.qubits.some((q) => qubits.includes(q))) {
      maxCol = Math.max(maxCol, op.column);
    }
  }
  return maxCol + 1;
}

/** Serialize circuit to JSON */
export function serializeCircuit(circuit: Circuit): string {
  return JSON.stringify(circuit, null, 2);
}

/** Deserialize circuit from JSON */
export function deserializeCircuit(json: string): Circuit {
  const parsed = JSON.parse(json) as Circuit;
  // Reset op ID counter to be higher than any existing op
  const maxId = parsed.operations.reduce((max, op) => {
    const num = parseInt(op.id.replace("op_", ""), 10);
    return isNaN(num) ? max : Math.max(max, num);
  }, 0);
  _nextOpId = maxId + 1;
  return parsed;
}
