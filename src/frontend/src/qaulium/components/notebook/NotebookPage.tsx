import { useEffect, useRef, useState } from "react";
import { ForwardedIconComponent } from "@/components/common/genericIconComponent";
import { Button } from "@/components/ui/button";

declare global {
  interface Window {
    loadPyodide: (config: any) => Promise<any>;
  }
}

interface Cell {
  id: string;
  type: "code" | "markdown";
  source: string;
  output: string | null;
  error: string | null;
  isRunning: boolean;
}

export default function NotebookPage() {
  const [cells, setCells] = useState<Cell[]>([
    { id: "1", type: "code", source: 'print("Qaulium Research Sandbox initialized.")\n\nimport math\nprint(f"Pi approximation: {math.pi}")', output: null, error: null, isRunning: false }
  ]);
  const [pyodide, setPyodide] = useState<any>(null);
  const [isLoadingPyodide, setIsLoadingPyodide] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    // Load Pyodide from CDN
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js";
    script.onload = async () => {
      try {
        const py = await window.loadPyodide({
          indexURL: "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/",
        });
        setPyodide(py);
        setIsLoadingPyodide(false);
      } catch (err) {
        console.error("Pyodide could not load:", err);
      }
    };
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const runCell = async (id: string, source: string) => {
    if (!pyodide) return;
    
    setCells(cells => cells.map(c => c.id === id ? { ...c, isRunning: true, output: null, error: null } : c));
    
    try {
      // Capture standard output
      await pyodide.runPythonAsync(`
        import sys
        import io
        sys.stdout = io.StringIO()
      `);
      
      const result = await pyodide.runPythonAsync(source);
      
      const stdout = await pyodide.runPythonAsync("sys.stdout.getvalue()");
      
      setCells(cells => cells.map(c => c.id === id ? { 
        ...c, 
        isRunning: false, 
        output: (stdout || "") + (result !== undefined ? `\n${result}` : "") 
      } : c));
    } catch (err: any) {
      setCells(cells => cells.map(c => c.id === id ? { ...c, isRunning: false, error: err.message } : c));
    }
  };

  const addCell = (type: "code" | "markdown", index: number) => {
    const newCell: Cell = {
      id: Math.random().toString(36).substring(7),
      type,
      source: "",
      output: null,
      error: null,
      isRunning: false
    };
    const newCells = [...cells];
    newCells.splice(index + 1, 0, newCell);
    setCells(newCells);
  };

  const updateCell = (id: string, source: string) => {
    setCells(cells => cells.map(c => c.id === id ? { ...c, source } : c));
  };

  const removeCell = (id: string) => {
    setCells(cells => cells.filter(c => c.id !== id));
  };

  return (
    <div className="flex h-full w-full flex-col bg-background overflow-hidden relative selection:bg-primary/20">
      <div className="flex items-center justify-between border-b border-border/40 p-4 bg-muted/20 backdrop-blur-md z-10 sticky top-0 shadow-sm">
        <h1 className="text-xl font-bold flex items-center gap-2 text-primary drop-shadow-sm">
          <ForwardedIconComponent name="TerminalSquare" className="h-5 w-5" />
          Lab Notebook
        </h1>
        <div className="flex items-center gap-2">
           {isLoadingPyodide ? (
             <div className="flex items-center gap-2 text-xs font-medium text-amber-500 bg-amber-500/10 px-3 py-1.5 rounded-full border border-amber-500/20">
               <ForwardedIconComponent name="Loader2" className="h-3 w-3 animate-spin" />
               Starting Kernel...
             </div>
           ) : (
             <div className="flex items-center gap-2 text-xs font-medium text-green-500 bg-green-500/10 px-3 py-1.5 rounded-full border border-green-500/20">
               <div className="h-2 w-2 rounded-full bg-green-500" />
               Pyodide Native Kernel Ready
             </div>
           )}
        </div>
      </div>
      
      <div className="flex-1 overflow-auto p-8 custom-scroll">
        <div className="max-w-4xl mx-auto flex flex-col gap-6 pb-32">
          {cells.map((cell, idx) => (
            <div key={cell.id} className="flex flex-col gap-1 relative group">
              {/* Cell Toolbar */}
              <div className="absolute -left-12 top-2 flex flex-col items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                 {cell.type === "code" && (
                   <Button variant="ghost" size="icon" className="h-8 w-8 text-green-500 hover:text-green-400 hover:bg-green-500/10" onClick={() => runCell(cell.id, cell.source)}>
                      <ForwardedIconComponent name={cell.isRunning ? "Loader2" : "Play"} className={`h-4 w-4 ${cell.isRunning ? "animate-spin" : ""}`} />
                   </Button>
                 )}
                 <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => removeCell(cell.id)}>
                    <ForwardedIconComponent name="Trash2" className="h-4 w-4" />
                 </Button>
              </div>
              
              {/* Cell Content */}
              <div className="flex flex-col rounded-md border border-border/50 overflow-hidden bg-card/60 backdrop-blur-md shadow-sm transition-all hover:shadow-md hover:border-primary/50">
                  <div className="bg-muted/40 backdrop-blur-sm px-4 py-1.5 border-b border-border/50 text-xs flex justify-between items-center text-muted-foreground font-mono">
                    <span>{cell.type === "code" ? "[Python]" : "[Markdown]"}</span>
                  </div>
                  <textarea
                    value={cell.source}
                    onChange={(e) => updateCell(cell.id, e.target.value)}
                    className="w-full bg-transparent p-4 outline-none font-mono text-sm resize-none"
                    rows={cell.source.split("\n").length}
                    spellCheck={false}
                    placeholder={`Enter ${cell.type} here...`}
                  />
              </div>

              {/* Console Output */}
              {cell.type === "code" && (cell.output || cell.error) && (
                <div className={`mt-2 p-4 rounded-md border text-sm font-mono whitespace-pre-wrap ${cell.error ? "bg-destructive/10 border-destructive/20 text-destructive" : "bg-muted/50 border-border text-foreground"}`}>
                  {cell.error || cell.output}
                </div>
              )}

              {/* Add Cell Buttons */}
              <div className="flex items-center justify-center gap-2 py-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="outline" size="sm" onClick={() => addCell("code", idx)} className="h-7 text-xs">
                  <ForwardedIconComponent name="Code" className="h-3 w-3 mr-1" /> Code Cell
                </Button>
                <Button variant="outline" size="sm" onClick={() => addCell("markdown", idx)} className="h-7 text-xs">
                  <ForwardedIconComponent name="FileText" className="h-3 w-3 mr-1" /> Markdown
                </Button>
              </div>
            </div>
          ))}

          {/* Add Cell at End */}
          {cells.length === 0 && (
             <div className="flex items-center justify-center gap-4 py-8">
               <Button onClick={() => addCell("code", -1)}>
                 <ForwardedIconComponent name="Plus" className="h-4 w-4 mr-2" /> Add Code
               </Button>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
