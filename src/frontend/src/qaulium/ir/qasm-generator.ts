/**
 * Qaulium AI - OpenQASM 2.0 Generator
 * Converts Circuit IR into OpenQASM 2.0 source code.
 */

import type { Circuit, CircuitOperation } from "./circuit";
import { GATE_DEFINITIONS } from "./gates";

/** Convert a Circuit to OpenQASM 2.0 source code */
export function generateQASM(circuit: Circuit): string {
  const lines: string[] = [];

  // Header
  lines.push("OPENQASM 2.0;");
  lines.push('include "qelib1.inc";');
  lines.push("");

  // Register declarations
  for (const qreg of circuit.qregs) {
    lines.push(`qreg ${qreg.name}[${qreg.size}];`);
  }
  for (const creg of circuit.cregs) {
    lines.push(`creg ${creg.name}[${creg.size}];`);
  }
  lines.push("");

  // Sort operations by column
  const sorted = [...circuit.operations].sort((a, b) => a.column - b.column);

  let lastColumn = -1;

  for (const op of sorted) {
    // Add comment for column breaks
    if (op.column !== lastColumn && lastColumn >= 0) {
      // Optionally add blank line between columns for readability
    }
    lastColumn = op.column;

    const line = operationToQASM(op, circuit);
    if (line) lines.push(line);
  }

  return lines.join("\n") + "\n";
}

function operationToQASM(op: CircuitOperation, circuit: Circuit): string | null {
  const gate = GATE_DEFINITIONS[op.gateId];
  if (!gate) return null;

  const qregName = circuit.qregs[0]?.name ?? "q";
  const cregName = circuit.cregs[0]?.name ?? "c";

  switch (op.gateId) {
    case "barrier": {
      const qubits = op.qubits
        .map((q) => `${qregName}[${q}]`)
        .join(", ");
      return `barrier ${qubits};`;
    }
    case "measure": {
      const q = op.qubits[0];
      return `measure ${qregName}[${q}] -> ${cregName}[${q}];`;
    }
    case "reset":
      return `reset ${qregName}[${op.qubits[0]}];`;
    default: {
      const gateName = getQASMGateName(op.gateId);
      if (!gateName) return null;

      let paramsStr = "";
      if (op.params && op.params.length > 0) {
        paramsStr = `(${op.params.map(formatAngle).join(", ")})`;
      }

      const qubitsStr = op.qubits
        .map((q) => `${qregName}[${q}]`)
        .join(", ");

      return `${gateName}${paramsStr} ${qubitsStr};`;
    }
  }
}

function getQASMGateName(gateId: string): string | null {
  const mapping: Record<string, string> = {
    h: "h",
    x: "x",
    y: "y",
    z: "z",
    s: "s",
    sdg: "sdg",
    t: "t",
    tdg: "tdg",
    rx: "rx",
    ry: "ry",
    rz: "rz",
    u1: "u1",
    u2: "u2",
    u3: "u3",
    cx: "cx",
    cz: "cz",
    swap: "swap",
    ccx: "ccx",
    id: "id",
  };
  return mapping[gateId] ?? null;
}

/** Format an angle value, using pi fractions where possible */
function formatAngle(value: number): string {
  const PI = Math.PI;

  // Check common fractions of pi
  const fractions = [
    { num: 1, den: 1, label: "pi" },
    { num: 1, den: 2, label: "pi/2" },
    { num: 1, den: 4, label: "pi/4" },
    { num: 1, den: 8, label: "pi/8" },
    { num: 3, den: 4, label: "3*pi/4" },
    { num: 3, den: 2, label: "3*pi/2" },
    { num: 2, den: 1, label: "2*pi" },
    { num: -1, den: 1, label: "-pi" },
    { num: -1, den: 2, label: "-pi/2" },
    { num: -1, den: 4, label: "-pi/4" },
  ];

  for (const f of fractions) {
    if (Math.abs(value - (f.num * PI) / f.den) < 1e-10) {
      return f.label;
    }
  }

  if (Math.abs(value) < 1e-10) return "0";

  return value.toFixed(6);
}

/** Generate Qiskit Python code (read-only view) */
export function generateQiskitPython(circuit: Circuit): string {
  const lines: string[] = [];

  lines.push("from qiskit import QuantumCircuit");
  lines.push("");
  lines.push(`qc = QuantumCircuit(${circuit.numQubits}, ${circuit.numClbits})`);
  lines.push("");

  const sorted = [...circuit.operations].sort((a, b) => a.column - b.column);

  for (const op of sorted) {
    const line = operationToQiskit(op);
    if (line) lines.push(line);
  }

  lines.push("");
  lines.push("# Display the circuit");
  lines.push("print(qc.draw())");

  return lines.join("\n") + "\n";
}

function operationToQiskit(op: CircuitOperation): string | null {
  switch (op.gateId) {
    case "h":
      return `qc.h(${op.qubits[0]})`;
    case "x":
      return `qc.x(${op.qubits[0]})`;
    case "y":
      return `qc.y(${op.qubits[0]})`;
    case "z":
      return `qc.z(${op.qubits[0]})`;
    case "s":
      return `qc.s(${op.qubits[0]})`;
    case "sdg":
      return `qc.sdg(${op.qubits[0]})`;
    case "t":
      return `qc.t(${op.qubits[0]})`;
    case "tdg":
      return `qc.tdg(${op.qubits[0]})`;
    case "rx":
      return `qc.rx(${formatAngle(op.params?.[0] ?? 0)}, ${op.qubits[0]})`;
    case "ry":
      return `qc.ry(${formatAngle(op.params?.[0] ?? 0)}, ${op.qubits[0]})`;
    case "rz":
      return `qc.rz(${formatAngle(op.params?.[0] ?? 0)}, ${op.qubits[0]})`;
    case "cx":
      return `qc.cx(${op.qubits[0]}, ${op.qubits[1]})`;
    case "cz":
      return `qc.cz(${op.qubits[0]}, ${op.qubits[1]})`;
    case "swap":
      return `qc.swap(${op.qubits[0]}, ${op.qubits[1]})`;
    case "ccx":
      return `qc.ccx(${op.qubits[0]}, ${op.qubits[1]}, ${op.qubits[2]})`;
    case "measure":
      return `qc.measure(${op.qubits[0]}, ${op.qubits[0]})`;
    case "barrier":
      return `qc.barrier(${op.qubits.join(", ")})`;
    case "reset":
      return `qc.reset(${op.qubits[0]})`;
    default:
      return null;
  }
}
