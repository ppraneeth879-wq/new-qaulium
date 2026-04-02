import { useEffect, useState } from "react";
import { ForwardedIconComponent } from "@/components/common/genericIconComponent";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import axios from "axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface GitStatus {
  branch: string;
  is_dirty: boolean;
  changed_files: { state: string; file: string }[];
}

interface GitCommit {
  hash: string;
  message: string;
  time: string;
  author: string;
}

export default function HubPage() {
  const [commitMessage, setCommitMessage] = useState("");
  const queryClient = useQueryClient();

  const { data: status, isLoading: isStatusLoading } = useQuery<GitStatus>({
    queryKey: ["hub_status"],
    queryFn: async () => {
      const res = await axios.get("/api/v1/hub/status");
      return res.data;
    },
    refetchInterval: 5000,
  });

  const { data: log, isLoading: isLogLoading } = useQuery<{commits: GitCommit[]}>({
    queryKey: ["hub_log"],
    queryFn: async () => {
      const res = await axios.get("/api/v1/hub/log");
      return res.data;
    },
    refetchInterval: 5000,
  });

  const commitMutation = useMutation({
    mutationFn: async (message: string) => {
      await axios.post(`/api/v1/hub/commit?message=${encodeURIComponent(message)}`);
    },
    onSuccess: () => {
      setCommitMessage("");
      queryClient.invalidateQueries({ queryKey: ["hub_status"] });
      queryClient.invalidateQueries({ queryKey: ["hub_log"] });
    },
  });

  const handleCommit = () => {
    if (!commitMessage.trim()) return;
    commitMutation.mutate(commitMessage);
  };

  return (
    <div className="flex h-full w-full flex-col bg-background overflow-hidden p-6 gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ForwardedIconComponent name="Orbit" className="h-6 w-6 text-primary" />
          Qaulium Hub
        </h1>
        <div className="text-sm border border-border px-3 py-1 rounded-md bg-muted text-muted-foreground flex items-center gap-2">
          <ForwardedIconComponent name="GitBranch" className="h-4 w-4" />
          {status?.branch || "main"}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 overflow-hidden">
        {/* Changed Files */}
        <div className="border border-border/50 rounded-lg bg-card/60 backdrop-blur-md flex flex-col overflow-hidden shadow-sm hover:shadow-md transition-all">
          <div className="bg-muted/40 backdrop-blur-sm px-4 py-3 border-b border-border/50 font-semibold flex items-center justify-between">
            <span className="drop-shadow-sm">Staged Changes</span>
            {status?.is_dirty && (
               <span className="text-xs bg-yellow-500/20 text-yellow-600 px-2 py-0.5 rounded-full drop-shadow-sm">Uncommitted</span>
            )}
          </div>
          <div className="flex-1 overflow-auto p-4 custom-scroll">
            {isStatusLoading ? (
              <div className="text-sm text-muted-foreground">Loading status...</div>
            ) : !status?.is_dirty ? (
              <div className="flex flex-col items-center justify-center text-sm text-muted-foreground h-full gap-2 opacity-60">
                <ForwardedIconComponent name="CheckCircle2" className="h-8 w-8" />
                Working tree clean.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {status.changed_files.map((file, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm p-2 bg-muted/50 rounded-md border border-border/50">
                    <span className={`font-mono font-bold w-6 text-center ${file.state.includes('M') ? 'text-blue-500' : file.state.includes('A') || file.state.includes('?') ? 'text-green-500' : 'text-red-500'}`}>
                      {file.state}
                    </span>
                    <span className="font-mono text-foreground font-medium truncate">{file.file}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="p-4 border-t border-border bg-card">
            <div className="flex flex-col gap-2">
              <Input 
                placeholder="Commit message..." 
                value={commitMessage}
                onChange={(e) => setCommitMessage(e.target.value)}
                disabled={!status?.is_dirty || commitMutation.isPending}
                onKeyDown={(e) => e.key === "Enter" && handleCommit()}
              />
              <Button 
                className="w-full font-semibold" 
                disabled={!status?.is_dirty || !commitMessage.trim() || commitMutation.isPending}
                onClick={handleCommit}
              >
                {commitMutation.isPending ? "Committing..." : "Commit Changes"}
              </Button>
            </div>
          </div>
        </div>

        {/* History */}
        <div className="border border-border/50 rounded-lg bg-card/60 backdrop-blur-md flex flex-col overflow-hidden shadow-sm hover:shadow-md transition-all">
          <div className="bg-muted/40 backdrop-blur-sm px-4 py-3 border-b border-border/50 font-semibold flex items-center justify-between">
             <span className="drop-shadow-sm">Commit History</span>
             <ForwardedIconComponent name="History" className="h-4 w-4 text-primary drop-shadow-sm" />
          </div>
          <div className="flex-1 overflow-auto p-4 custom-scroll">
            {isLogLoading ? (
              <div className="text-sm text-muted-foreground">Loading history...</div>
            ) : !log?.commits || log.commits.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-sm text-muted-foreground h-full gap-2 opacity-60">
                <ForwardedIconComponent name="GitCommit" className="h-8 w-8" />
                No commits found in this project yet.
              </div>
            ) : (
              <div className="relative border-l-2 border-border ml-3 flex flex-col gap-6 py-2">
                {log.commits.map((commit, i) => (
                  <div key={commit.hash} className="relative pl-6">
                    <div className="absolute -left-[9px] top-1 bg-background border-2 border-primary h-4 w-4 rounded-full" />
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground text-sm">{commit.message}</span>
                        {i === 0 && <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-sm font-semibold uppercase">HEAD</span>}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-mono bg-muted px-1.5 py-0.5 rounded-sm">{commit.hash.substring(0, 7)}</span>
                        <span>·</span>
                        <span>{commit.author}</span>
                        <span>·</span>
                        <span className="text-muted-foreground/70">{commit.time}</span>
                      </div>
                    </div>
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
