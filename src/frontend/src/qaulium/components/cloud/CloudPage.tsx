import { useEffect, useState } from "react";
import { ForwardedIconComponent } from "@/components/common/genericIconComponent";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import axios from "axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface Backend {
  id: string;
  name: string;
  qubits: number;
  status: string;
  type: string;
}

interface Job {
  id: string;
  backend_id: string;
  backend_name: string;
  description: string;
  shots: number;
  circuit_qasm: string;
  status: string;
  submitted_at: string;
  completed_at: string | null;
  results: any | null;
}

export default function CloudPage() {
  const [description, setDescription] = useState("");
  const [selectedBackend, setSelectedBackend] = useState<string>("qaulium-sim-1");
  const [shots, setShots] = useState<number>(1024);
  const queryClient = useQueryClient();

  const { data: backendsData, isLoading: isBackendsLoading } = useQuery<{ backends: Backend[] }>({
    queryKey: ["cloud_backends"],
    queryFn: async () => {
      const res = await axios.get("/api/v1/cloud/backends");
      return res.data;
    },
  });

  const { data: jobsData, isLoading: isJobsLoading } = useQuery<{ jobs: Job[] }>({
    queryKey: ["cloud_jobs"],
    queryFn: async () => {
      const res = await axios.get("/api/v1/cloud/jobs");
      return res.data;
    },
    refetchInterval: 3000,
  });

  const submitMutation = useMutation({
    mutationFn: async (jobData: any) => {
      await axios.post("/api/v1/cloud/jobs", jobData);
    },
    onSuccess: () => {
      setDescription("");
      queryClient.invalidateQueries({ queryKey: ["cloud_jobs"] });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (jobId: string) => {
      await axios.delete(`/api/v1/cloud/jobs/${jobId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cloud_jobs"] });
    },
  });

  const handleSubmit = () => {
    submitMutation.mutate({
      backend_id: selectedBackend,
      description: description || `Job on ${selectedBackend}`,
      shots: shots,
      circuit_qasm: "// Mock QASM\nOPENQASM 2.0;\ninclude \"qelib1.inc\";\nqreg q[2];\ncreg c[2];\nh q[0];\ncx q[0],q[1];\nmeasure q[0] -> c[0];\nmeasure q[1] -> c[1];",
    });
  };

  const formatStatus = (status: string) => {
    switch (status) {
      case "queued": return <span className="text-yellow-500 bg-yellow-500/10 px-2 py-0.5 rounded-full text-xs font-semibold uppercase flex items-center gap-1 w-fit"><ForwardedIconComponent name="Clock" className="h-3 w-3" /> Queued</span>;
      case "running": return <span className="text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded-full text-xs font-semibold uppercase flex items-center gap-1 w-fit"><ForwardedIconComponent name="Loader2" className="h-3 w-3 animate-spin" /> Running</span>;
      case "completed": return <span className="text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full text-xs font-semibold uppercase flex items-center gap-1 w-fit"><ForwardedIconComponent name="CheckCircle2" className="h-3 w-3" /> Completed</span>;
      case "cancelled": return <span className="text-gray-500 bg-gray-500/10 px-2 py-0.5 rounded-full text-xs font-semibold uppercase flex items-center gap-1 w-fit"><ForwardedIconComponent name="Ban" className="h-3 w-3" /> Cancelled</span>;
      default: return <span className="text-muted-foreground uppercase text-xs">{status}</span>;
    }
  };

  return (
    <div className="flex h-full w-full flex-col bg-background overflow-hidden p-6 gap-6 relative">
       <div className="flex items-center justify-between border-b border-border pb-4">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ForwardedIconComponent name="Cloud" className="h-6 w-6 text-primary" />
          Qaulium Cloud
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 overflow-hidden">
        {/* Left Col: Submission form & Backends */}
        <div className="flex flex-col gap-6 md:col-span-1 border border-border/50 rounded-lg bg-card/60 backdrop-blur-md p-4 overflow-y-auto custom-scroll shadow-sm transition-all hover:shadow-md">
           
           <div>
             <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
               <ForwardedIconComponent name="Cpu" className="h-5 w-5 text-muted-foreground" />
               Quantum Backends
             </h2>
             <div className="flex flex-col gap-3">
               {isBackendsLoading ? (
                 <div className="text-sm text-muted-foreground">Loading backends...</div>
               ) : backendsData?.backends.map(b => (
                 <div 
                   key={b.id} 
                   className={`p-3 border rounded-md cursor-pointer transition-colors ${selectedBackend === b.id ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"}`}
                   onClick={() => setSelectedBackend(b.id)}
                 >
                    <div className="flex justify-between items-start">
                      <span className="font-semibold text-sm">{b.name}</span>
                      {b.status === "online" ? (
                         <div className="w-2 h-2 rounded-full bg-green-500 mt-1" title="Online" />
                      ) : (
                         <div className="w-2 h-2 rounded-full bg-yellow-500 mt-1" title={b.status} />
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1 flex gap-2">
                       <span className="bg-muted px-1.5 py-0.5 rounded-sm">{b.qubits} Qubits</span>
                       <span className="bg-muted px-1.5 py-0.5 rounded-sm uppercase">{b.type}</span>
                    </div>
                 </div>
               ))}
             </div>
           </div>

           <div className="border-t border-border pt-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
               <ForwardedIconComponent name="Send" className="h-5 w-5 text-muted-foreground" />
               Submit Workload
             </h2>
             <div className="flex flex-col gap-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">Description</label>
                  <Input 
                    placeholder="E.g., VQE ansatz test" 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">Shots</label>
                  <Input 
                    type="number"
                    value={shots}
                    onChange={(e) => setShots(parseInt(e.target.value) || 1024)}
                    min={1}
                    max={100000}
                  />
                </div>
                <div bg-muted className="p-3 bg-muted/50 rounded-md border border-border/50 text-xs font-mono text-muted-foreground">
                  Circuit definition will be loaded from active workspace...
                </div>
                <Button 
                  className="w-full font-semibold mt-2" 
                  onClick={handleSubmit} 
                  disabled={submitMutation.isPending || !selectedBackend}
                >
                  <ForwardedIconComponent name="CloudUpload" className="h-4 w-4 mr-2" />
                  {submitMutation.isPending ? "Submitting..." : "Submit to Cloud"}
                </Button>
             </div>
           </div>
        </div>

        {/* Right Col: Jobs List */}
        <div className="flex flex-col border border-border/50 rounded-lg bg-card/60 backdrop-blur-md md:col-span-2 overflow-hidden shadow-sm transition-all hover:shadow-md">
          <div className="bg-muted/40 backdrop-blur-sm px-4 py-3 border-b border-border/50 font-semibold flex items-center justify-between">
             <span className="drop-shadow-sm">Recent Jobs</span>
             <ForwardedIconComponent name="Activity" className="h-4 w-4 text-primary drop-shadow-sm" />
          </div>
          <div className="flex-1 overflow-auto p-4 custom-scroll relative">
            {isJobsLoading ? (
              <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">Loading jobs...</div>
            ) : !jobsData?.jobs || jobsData.jobs.length === 0 ? (
              <div className="h-full flex items-center justify-center flex-col gap-3 text-muted-foreground opacity-60">
                 <ForwardedIconComponent name="Inbox" className="h-10 w-10" />
                 <p>No jobs submitted yet.</p>
              </div>
            ) : (
               <div className="flex flex-col gap-4">
                  {jobsData.jobs.map(job => (
                    <div key={job.id} className="border border-border/50 rounded-md bg-background/50 backdrop-blur-md overflow-hidden shadow-sm hover:border-primary/50 transition-all">
                       <div className="p-4 flex items-start justify-between border-b border-border/30 bg-muted/20">
                          <div>
                            <div className="flex items-center gap-3 mb-1">
                               <h3 className="font-bold">{job.description}</h3>
                               {formatStatus(job.status)}
                            </div>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground font-mono">
                               <span>ID: {job.id}</span>
                               <span>•</span>
                               <span>{job.backend_name}</span>
                               <span>•</span>
                               <span>{job.shots} shots</span>
                            </div>
                          </div>
                          {job.status === "queued" && (
                             <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => cancelMutation.mutate(job.id)} title="Cancel Job">
                               <ForwardedIconComponent name="X" className="h-4 w-4" />
                             </Button>
                          )}
                       </div>
                       
                       {job.status === "completed" && job.results && (
                         <div className="p-4 bg-background">
                            <div className="flex justify-between items-center mb-3 text-sm text-muted-foreground border-b border-border pb-2">
                               <span>Execution Time: {job.results.execution_time_ms}ms</span>
                               <Button variant="outline" size="sm" className="h-7 text-xs">
                                  <ForwardedIconComponent name="Download" className="h-3 w-3 mr-1" /> Raw Results
                               </Button>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                               {Object.entries(job.results.probabilities || {}).map(([state, prob]: [string, any]) => (
                                 <div key={state} className="bg-muted p-2 rounded relative overflow-hidden">
                                    <div className="absolute top-0 bottom-0 left-0 bg-primary/20" style={{ width: `${prob * 100}%` }} />
                                    <div className="relative flex justify-between items-center z-10 font-mono text-xs">
                                      <span className="font-bold">|{state}⟩</span>
                                      <span>{(prob * 100).toFixed(1)}%</span>
                                    </div>
                                 </div>
                               ))}
                            </div>
                         </div>
                       )}
                    </div>
                  ))}
               </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
