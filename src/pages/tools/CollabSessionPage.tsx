import { useState } from "react";
import { Users, Link2, Copy, Check } from "lucide-react";
import ToolWorkspace from "@/components/tools/ToolWorkspace";
import BlitzButton from "@/components/BlitzButton";
import { toast } from "@/hooks/use-toast";

export default function CollabSessionPage() {
  const [code, setCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [copied, setCopied] = useState(false);

  const create = () => {
    const c = Math.random().toString(36).slice(2, 8).toUpperCase();
    setCode(c);
    toast({ title: "Session created", description: `Code: ${c}` });
  };

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const join = () => {
    if (!joinCode.trim()) return;
    toast({ title: "Joining…", description: "Realtime collab is coming soon." });
  };

  const status = code ? "complete" : "idle";

  return (
    <ToolWorkspace icon={Users} name="Collab Session" description="Study with friends in real time." status={status}>
      <div className="rounded-2xl border border-primary/10 bg-card p-6 space-y-3">
        <h3 className="text-[14px] font-display font-bold text-foreground">Create a Session</h3>
        <p className="text-[12.5px] text-muted-foreground">Generate a code and share it with friends.</p>
        {!code ? (
          <BlitzButton onClick={create}><Link2 size={15} strokeWidth={1.5} /> Create Session</BlitzButton>
        ) : (
          <div className="flex items-center gap-2 bg-secondary rounded-xl px-4 py-3">
            <span className="font-mono text-[18px] font-bold text-primary tracking-widest flex-1">{code}</span>
            <button onClick={copy} className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1.5 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 text-foreground transition-colors">
              {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} strokeWidth={1.5} />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-primary/10 bg-card p-6 space-y-3">
        <h3 className="text-[14px] font-display font-bold text-foreground">Join a Session</h3>
        <p className="text-[12.5px] text-muted-foreground">Paste a session code to join your friend.</p>
        <div className="flex gap-2">
          <input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === "Enter" && join()}
            placeholder="ABC123"
            className="flex-1 bg-secondary border border-border rounded-xl px-4 py-3 font-mono tracking-widest text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <BlitzButton variant="secondary" onClick={join}>Join</BlitzButton>
        </div>
      </div>

      <p className="text-[11px] text-muted-foreground text-center">Realtime collab is in beta — codes are local for now.</p>
    </ToolWorkspace>
  );
}
