import { useState } from "react";
import { Users, Link2, Copy, Check, Sparkles } from "lucide-react";
import ToolWorkspace from "@/components/tools/ToolWorkspace";
import BlitzButton from "@/components/BlitzButton";
import { toast } from "@/hooks/use-toast";

interface Peer {
  name: string;
  topic: string;
  status: string;
}

export default function CollabSessionPage() {
  const [code, setCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [activeRoom, setActiveRoom] = useState<string | null>(null);
  const [peers, setPeers] = useState<Peer[]>([]);
  const [copied, setCopied] = useState(false);

  const create = () => {
    const c = Math.random().toString(36).slice(2, 8).toUpperCase();
    setCode(c);
    setActiveRoom(c);
    setPeers([{ name: "You (Host)", topic: "Quantum Mechanics", status: "Active now" }]);
    toast({ title: "Session created", description: `Code: ${c}` });
  };

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const join = (customCode?: string) => {
    const target = (customCode ?? joinCode).trim().toUpperCase();
    if (!target) return;
    setJoinCode(target);
    setActiveRoom(target);
    setPeers([
      { name: "Maya Lin", topic: "Quantum Mechanics", status: "Reviewing Page 3" },
      { name: "Dev Patel", topic: "Cellular Respiration", status: "5-card flashcard sprint" },
      { name: "You", topic: "Joined room", status: "Synced" },
    ]);
    toast({ title: `Joined room ${target}`, description: "Synced with demo study peers." });
  };

  const status = code || activeRoom ? "complete" : "idle";

  return (
    <ToolWorkspace icon={Users} name="Collab Session" description="Study with friends in real time." status={status}>
      <div className="rounded-2xl border border-primary/10 bg-card p-6 space-y-3">
        <h3 className="text-[14px] font-display font-bold text-foreground">Create a Session</h3>
        <p className="text-[12.5px] text-muted-foreground">Generate a code and share it with friends.</p>
        {!code ? (
          <BlitzButton onClick={create}>
            <Link2 size={15} strokeWidth={1.5} /> Create Session
          </BlitzButton>
        ) : (
          <div className="flex items-center gap-2 bg-secondary rounded-xl px-4 py-3">
            <span className="font-mono text-[18px] font-bold text-primary tracking-widest flex-1">{code}</span>
            <button
              onClick={copy}
              className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1.5 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 text-foreground transition-colors"
            >
              {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} strokeWidth={1.5} />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-primary/10 bg-card p-6 space-y-3">
        <h3 className="text-[14px] font-display font-bold text-foreground">Join a Session</h3>
        <p className="text-[12.5px] text-muted-foreground">Paste a session code or join the active demo room.</p>
        <div className="flex gap-2">
          <input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === "Enter" && join()}
            placeholder="BLITZ7"
            className="flex-1 bg-secondary border border-border rounded-xl px-4 py-3 font-mono tracking-widest text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <BlitzButton variant="secondary" onClick={() => join()}>
            Join
          </BlitzButton>
        </div>
        <button
          type="button"
          onClick={() => join("BLITZ7")}
          className="inline-flex items-center gap-1.5 text-[11px] text-primary hover:underline"
        >
          <Sparkles size={12} strokeWidth={1.5} /> Try live demo room: BLITZ7
        </button>
      </div>

      {activeRoom && peers.length > 0 && (
        <div className="rounded-2xl border border-primary/20 bg-card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-display font-bold text-foreground">Room {activeRoom}</h3>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-medium">
              {peers.length} online
            </span>
          </div>
          <div className="space-y-2">
            {peers.map((p) => (
              <div key={p.name} className="flex items-center justify-between rounded-xl bg-secondary px-4 py-2.5 text-small">
                <div>
                  <p className="font-semibold text-foreground">{p.name}</p>
                  <p className="text-[11px] text-muted-foreground">{p.topic}</p>
                </div>
                <span className="text-[11px] text-primary font-medium">{p.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-[11px] text-muted-foreground text-center">Demo Mode — simulated local study rooms.</p>
    </ToolWorkspace>
  );
}
