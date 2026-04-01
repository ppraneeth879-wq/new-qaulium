/**
 * Qaulium AI - Composer Page
 * Main page component assembling the Quantum Circuit Composer.
 */

import { useEffect } from "react";
import PageLayout from "@/components/common/pageLayout";
import { useComposerStore } from "../../stores/composerStore";
import ComposerToolbar from "./ComposerToolbar";
import GatePalette from "./GatePalette";
import CircuitCanvas from "./CircuitCanvas";
import PropertiesPanel from "./PropertiesPanel";
import CodeEditorPanel from "./CodeEditorPanel";
import VisualizationPanel from "./VisualizationPanel";

export default function ComposerPage() {
  const {
    gatePaletteOpen,
    codeEditorOpen,
    visualizationPanelOpen,
    runSimulation,
    undo,
    redo,
  } = useComposerStore();

  // Run initial simulation on mount
  useEffect(() => {
    runSimulation();
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrl = e.ctrlKey || e.metaKey;

      if (isCtrl && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
      if (isCtrl && (e.key === "y" || (e.key === "z" && e.shiftKey))) {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo]);

  return (
    <PageLayout
      title="Quantum Circuit Composer"
      description="Visually design and simulate quantum circuits with native execution tracking."
      button={<ComposerToolbar />}
    >
      <div className="flex h-full w-full gap-4 overflow-hidden rounded-lg border border-border bg-background p-2 shadow-sm">
        {/* Left: Gate Palette */}
        {gatePaletteOpen && <GatePalette />}

        {/* Center + Bottom */}
        <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-hidden">
          {/* Circuit Canvas */}
          <CircuitCanvas />

          {/* Bottom Panels: Code Editor + Visualization */}
          {(codeEditorOpen || visualizationPanelOpen) && (
            <div className="flex h-[320px] shrink-0 gap-4 overflow-hidden">
              {codeEditorOpen && <CodeEditorPanel />}
              {visualizationPanelOpen && <VisualizationPanel />}
            </div>
          )}
        </div>

        {/* Right: Properties Panel */}
        <PropertiesPanel />
      </div>
    </PageLayout>
  );
}
