/**
 * Qaulium AI - OpenQASM 2.0 Parser
 * Converts OpenQASM 2.0 source code into Circuit IR.
 */

import type { GateId } from "./gates";
import {
  type Circuit,
  type CircuitOperation,
  createCircuit,
  nextOpId,
} from "./circuit";

/** Parse an OpenQASM 2.0 string into a Circuit */
export function parseQASM(source: string): Circuit {
  const lines = source
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("//"));

  let numQubits = 0;
  let numClbits = 0;
  const qregNames: Record<string, { start: number; size: number }> = {};
  const cregNames: Record<string, { start: number; size: number }> = {};
  const operations: CircuitOperation[] = [];
  let currentColumn = 0;

  for (const line of lines) {
    // Skip header
    if (line.startsWith("OPENQASM") || line.startsWith("include")) continue;

    // Quantum register declaration
    const qregMatch = line.match(/^qreg\s+(\w+)\[(\d+)\];$/);
    if (qregMatch) {
      const name = qregMatch[1];
      const size = parseInt(qregMatch[2], 10);
      qregNames[name] = { start: numQubits, size };
      numQubits += size;
      continue;
    }

    // Classical register declaration
    const cregMatch = line.match(/^creg\s+(\w+)\[(\d+)\];$/);
    if (cregMatch) {
      const name = cregMatch[1];
      const size = parseInt(cregMatch[2], 10);
      cregNames[name] = { start: numClbits, size };
      numClbits += size;
      continue;
    }

    // Barrier
    if (line.startsWith("barrier")) {
      operations.push({
        id: nextOpId(),
        gateId: "barrier",
        qubits: Array.from({ length: numQubits }, (_, i) => i),
        column: currentColumn,
      });
      currentColumn++;
      continue;
    }

    // Measurement: measure q[0] -> c[0];
    const measureMatch = line.match(
      /^measure\s+(\w+)\[(\d+)\]\s*->\s*(\w+)\[(\d+)\];$/,
    );
    if (measureMatch) {
      const qreg = measureMatch[1];
      const qidx = parseInt(measureMatch[2], 10);
      const qbit = (qregNames[qreg]?.start ?? 0) + qidx;
      operations.push({
        id: nextOpId(),
        gateId: "measure",
        qubits: [qbit],
        column: currentColumn,
      });
      currentColumn++;
      continue;
    }

    // Gate application: gateName(params) qubit_args;
    const gateMatch = line.match(
      /^(\w+)(?:\(([^)]*)\))?\s+([\w\[\],\s]+);$/,
    );
    if (gateMatch) {
      const gateName = gateMatch[1].toLowerCase();
      const paramsStr = gateMatch[2];
      const argsStr = gateMatch[3];

      const gateId = mapGateName(gateName);
      if (!gateId) continue;

      const params = paramsStr
        ? paramsStr.split(",").map((p) => parseParam(p.trim()))
        : undefined;

      const qubits = parseQubitArgs(argsStr, qregNames);

      operations.push({
        id: nextOpId(),
        gateId,
        qubits,
        params,
        column: currentColumn,
      });
      currentColumn++;
      continue;
    }
  }

  // If no registers were declared, create defaults
  if (numQubits === 0) numQubits = 2;
  if (numClbits === 0) numClbits = numQubits;

  return {
    name: "Imported Circuit",
    qregs: Object.entries(qregNames).map(([name, { size }]) => ({
      name,
      size,
    })),
    cregs: Object.entries(cregNames).map(([name, { size }]) => ({
      name,
      size,
    })),
    operations,
    numQubits,
    numClbits,
  };
}

function mapGateName(name: string): GateId | null {
  const mapping: Record<string, GateId> = {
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
    cnot: "cx",
    cz: "cz",
    swap: "swap",
    ccx: "ccx",
    toffoli: "ccx",
    id: "id",
    reset: "reset",
  };
  return mapping[name] ?? null;
}

function parseParam(s: string): number {
  // Handle pi expressions
  const normalized = s
    .replace(/pi/gi, String(Math.PI))
    .replace(/π/g, String(Math.PI));
  try {
    // Simple expression evaluator (safe for numeric expressions)
    return Function(`"use strict"; return (${normalized})`)() as number;
  } catch {
    return 0;
  }
}

function parseQubitArgs(
  argsStr: string,
  qregNames: Record<string, { start: number; size: number }>,
): number[] {
  const args = argsStr.split(",").map((a) => a.trim());
  const qubits: number[] = [];
  for (const arg of args) {
    const match = arg.match(/^(\w+)\[(\d+)\]$/);
    if (match) {
      const reg = match[1];
      const idx = parseInt(match[2], 10);
      const start = qregNames[reg]?.start ?? 0;
      qubits.push(start + idx);
    }
  }
  return qubits;
}
