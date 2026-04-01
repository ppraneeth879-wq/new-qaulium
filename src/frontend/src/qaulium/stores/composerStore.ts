/**
 * Qaulium AI - Composer Zustand Store
 * Central state management for the Quantum Circuit Composer.
 */

import { create } from "zustand";
import type { Circuit, CircuitOperation } from "../ir/circuit";
import {
  createCircuit,
  addOperation,
  removeOperation,
  updateOperationParams,
  addQubit,
  removeQubit,
  findNextColumn,
} from "../ir/circuit";
import type { GateId } from "../ir/gates";
import type { SimulationResult } from "../simulation/statevector-sim";
import { simulateCircuit } from "../simulation/statevector-sim";

export type ViewPanel = "probabilities" | "statevector" | "bloch";
export type CodeViewMode = "qasm" | "qiskit";

interface UndoHistoryEntry {
  circuit: Circuit;
  label: string;
}

export interface ComposerState {
  // ----- Circuit -----
  circuit: Circuit;
  selectedOperationId: string | null;
  hoveredOperationId: string | null;

  // ----- Simulation -----
  simulationResult: SimulationResult | null;
  autoSimulate: boolean;
  isSimulating: boolean;

  // ----- UI State -----
  gatePaletteOpen: boolean;
  propertiesPanelOpen: boolean;
  codeEditorOpen: boolean;
  visualizationPanelOpen: boolean;
  activeViewPanel: ViewPanel;
  codeViewMode: CodeViewMode;
  showGrid: boolean;
  circuitName: string;

  // ----- Undo/Redo -----
  undoStack: UndoHistoryEntry[];
  redoStack: UndoHistoryEntry[];

  // ----- Actions -----
  setCircuit: (circuit: Circuit) => void;
  setCircuitName: (name: string) => void;
  addGate: (gateId: GateId, qubits: number[], params?: number[]) => void;
  removeGate: (operationId: string) => void;
  updateGateParams: (operationId: string, params: number[]) => void;
  selectOperation: (operationId: string | null) => void;
  hoverOperation: (operationId: string | null) => void;
  addQubitToCircuit: () => void;
  removeQubitFromCircuit: () => void;
  clearCircuit: () => void;
  loadTemplate: (template: string) => void;

  // Simulation
  runSimulation: () => void;
  setAutoSimulate: (auto: boolean) => void;

  // UI toggles
  toggleGatePalette: () => void;
  togglePropertiesPanel: () => void;
  toggleCodeEditor: () => void;
  toggleVisualizationPanel: () => void;
  setActiveViewPanel: (panel: ViewPanel) => void;
  setCodeViewMode: (mode: CodeViewMode) => void;

  // Undo/Redo
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

const MAX_UNDO_LEVELS = 1000;

function pushUndo(
  state: ComposerState,
  label: string,
): Partial<ComposerState> {
  const entry: UndoHistoryEntry = {
    circuit: JSON.parse(JSON.stringify(state.circuit)),
    label,
  };
  const newStack = [...state.undoStack, entry];
  if (newStack.length > MAX_UNDO_LEVELS) newStack.shift();
  return { undoStack: newStack, redoStack: [] };
}

// ---------- Circuit Templates ----------

function bellStateCircuit(): Circuit {
  let c = createCircuit(2, "Bell State");
  c = addOperation(c, "h", [0]);
  c = addOperation(c, "cx", [0, 1]);
  return c;
}

function ghzStateCircuit(): Circuit {
  let c = createCircuit(3, "GHZ State");
  c = addOperation(c, "h", [0]);
  c = addOperation(c, "cx", [0, 1]);
  c = addOperation(c, "cx", [0, 2]);
  return c;
}

function qftCircuit(): Circuit {
  let c = createCircuit(3, "Quantum Fourier Transform");
  c = addOperation(c, "h", [0]);
  c = addOperation(c, "u1", [1], [Math.PI / 2]);
  c = addOperation(c, "cx", [1, 0]);
  c = addOperation(c, "u1", [2], [Math.PI / 4]);
  c = addOperation(c, "cx", [2, 0]);
  c = addOperation(c, "h", [1]);
  c = addOperation(c, "u1", [2], [Math.PI / 2]);
  c = addOperation(c, "cx", [2, 1]);
  c = addOperation(c, "h", [2]);
  return c;
}

function groverCircuit(): Circuit {
  let c = createCircuit(2, "Grover's Search (2-qubit)");
  // Oracle marks |11⟩
  c = addOperation(c, "h", [0]);
  c = addOperation(c, "h", [1]);
  // Oracle
  c = addOperation(c, "cz", [0, 1]);
  // Diffusion
  c = addOperation(c, "h", [0]);
  c = addOperation(c, "h", [1]);
  c = addOperation(c, "z", [0]);
  c = addOperation(c, "z", [1]);
  c = addOperation(c, "cz", [0, 1]);
  c = addOperation(c, "h", [0]);
  c = addOperation(c, "h", [1]);
  return c;
}

function teleportationCircuit(): Circuit {
  let c = createCircuit(3, "Quantum Teleportation");
  // Create Bell pair between q1 and q2
  c = addOperation(c, "h", [1]);
  c = addOperation(c, "cx", [1, 2]);
  // Alice's operations
  c = addOperation(c, "cx", [0, 1]);
  c = addOperation(c, "h", [0]);
  // Measurements
  c = addOperation(c, "measure", [0]);
  c = addOperation(c, "measure", [1]);
  // Bob's corrections (classically controlled - simplified)
  c = addOperation(c, "cx", [1, 2]);
  c = addOperation(c, "cz", [0, 2]);
  return c;
}

function getTemplate(name: string): Circuit {
  switch (name) {
    case "bell":
      return bellStateCircuit();
    case "ghz":
      return ghzStateCircuit();
    case "qft":
      return qftCircuit();
    case "grover":
      return groverCircuit();
    case "teleportation":
      return teleportationCircuit();
    default:
      return createCircuit(2);
  }
}

export const useComposerStore = create<ComposerState>((set, get) => ({
  // Initial state
  circuit: createCircuit(2),
  selectedOperationId: null,
  hoveredOperationId: null,
  simulationResult: null,
  autoSimulate: true,
  isSimulating: false,
  gatePaletteOpen: true,
  propertiesPanelOpen: false,
  codeEditorOpen: true,
  visualizationPanelOpen: true,
  activeViewPanel: "probabilities",
  codeViewMode: "qasm",
  showGrid: true,
  circuitName: "Untitled Circuit",
  undoStack: [],
  redoStack: [],

  // Circuit actions
  setCircuit: (circuit) => {
    set((state) => ({
      ...pushUndo(state, "Set circuit"),
      circuit,
      circuitName: circuit.name,
    }));
    if (get().autoSimulate) get().runSimulation();
  },

  setCircuitName: (name) =>
    set((state) => ({
      circuit: { ...state.circuit, name },
      circuitName: name,
    })),

  addGate: (gateId, qubits, params) => {
    set((state) => {
      const column = findNextColumn(state.circuit, qubits);
      const newCircuit = addOperation(state.circuit, gateId, qubits, params, column);
      return {
        ...pushUndo(state, `Add ${gateId}`),
        circuit: newCircuit,
      };
    });
    if (get().autoSimulate) get().runSimulation();
  },

  removeGate: (operationId) => {
    set((state) => ({
      ...pushUndo(state, "Remove gate"),
      circuit: removeOperation(state.circuit, operationId),
      selectedOperationId:
        state.selectedOperationId === operationId
          ? null
          : state.selectedOperationId,
    }));
    if (get().autoSimulate) get().runSimulation();
  },

  updateGateParams: (operationId, params) => {
    set((state) => ({
      ...pushUndo(state, "Update params"),
      circuit: updateOperationParams(state.circuit, operationId, params),
    }));
    if (get().autoSimulate) get().runSimulation();
  },

  selectOperation: (operationId) =>
    set({
      selectedOperationId: operationId,
      propertiesPanelOpen: operationId !== null,
    }),

  hoverOperation: (operationId) =>
    set({ hoveredOperationId: operationId }),

  addQubitToCircuit: () => {
    set((state) => ({
      ...pushUndo(state, "Add qubit"),
      circuit: addQubit(state.circuit),
    }));
    if (get().autoSimulate) get().runSimulation();
  },

  removeQubitFromCircuit: () => {
    set((state) => ({
      ...pushUndo(state, "Remove qubit"),
      circuit: removeQubit(state.circuit),
    }));
    if (get().autoSimulate) get().runSimulation();
  },

  clearCircuit: () => {
    set((state) => ({
      ...pushUndo(state, "Clear circuit"),
      circuit: createCircuit(state.circuit.numQubits, state.circuitName),
      selectedOperationId: null,
    }));
    if (get().autoSimulate) get().runSimulation();
  },

  loadTemplate: (template) => {
    const circuit = getTemplate(template);
    set((state) => ({
      ...pushUndo(state, `Load template: ${template}`),
      circuit,
      circuitName: circuit.name,
      selectedOperationId: null,
    }));
    if (get().autoSimulate) get().runSimulation();
  },

  // Simulation
  runSimulation: () => {
    const { circuit } = get();
    set({ isSimulating: true });
    // Use setTimeout to avoid blocking the UI
    setTimeout(() => {
      const result = simulateCircuit(circuit);
      set({ simulationResult: result, isSimulating: false });
    }, 0);
  },

  setAutoSimulate: (auto) => set({ autoSimulate: auto }),

  // UI toggles
  toggleGatePalette: () =>
    set((s) => ({ gatePaletteOpen: !s.gatePaletteOpen })),
  togglePropertiesPanel: () =>
    set((s) => ({ propertiesPanelOpen: !s.propertiesPanelOpen })),
  toggleCodeEditor: () =>
    set((s) => ({ codeEditorOpen: !s.codeEditorOpen })),
  toggleVisualizationPanel: () =>
    set((s) => ({ visualizationPanelOpen: !s.visualizationPanelOpen })),
  setActiveViewPanel: (panel) => set({ activeViewPanel: panel }),
  setCodeViewMode: (mode) => set({ codeViewMode: mode }),

  // Undo/Redo
  undo: () => {
    const { undoStack, circuit } = get();
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    set((state) => ({
      undoStack: state.undoStack.slice(0, -1),
      redoStack: [
        ...state.redoStack,
        { circuit: JSON.parse(JSON.stringify(circuit)), label: "Redo" },
      ],
      circuit: prev.circuit,
      circuitName: prev.circuit.name,
    }));
    if (get().autoSimulate) get().runSimulation();
  },

  redo: () => {
    const { redoStack, circuit } = get();
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    set((state) => ({
      redoStack: state.redoStack.slice(0, -1),
      undoStack: [
        ...state.undoStack,
        { circuit: JSON.parse(JSON.stringify(circuit)), label: "Undo" },
      ],
      circuit: next.circuit,
      circuitName: next.circuit.name,
    }));
    if (get().autoSimulate) get().runSimulation();
  },

  canUndo: () => get().undoStack.length > 0,
  canRedo: () => get().redoStack.length > 0,
}));
