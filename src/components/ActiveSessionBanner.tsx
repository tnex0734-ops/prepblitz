import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, ExternalLink } from "lucide-react";
import { useActiveSession } from "@/contexts/SessionContext";

/**
 * Shown at the top of every tool page so the tool feels "connected"
 * to the active study session (Bug 6). If no active session, prompts
 * the user with a CTA to start one.
 */
export default function ActiveSessionBanner({ toolName }: { toolName: string }) {
  const { active } = useActiveSession();

  if (!active) {
    return (
      <div className="rounded-xl border border-dashed border-primary/40 bg-primary/5 px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles size={16} strokeWidth={1.5} className="text-primary shrink-0" />
          <p className="text-small text-foreground">
            Start a session to power {toolName} with your own documents and chat history.
          </p>
        </div>
        <Link
          to="/session"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-small font-semibold hover:bg-primary/90 transition-colors"
        >
          Start a Session <ArrowRight size={14} strokeWidth={1.5} />
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
      <div className="flex items-center gap-2 min-w-0">
        <Sparkles size={16} strokeWidth={1.5} className="text-primary shrink-0" />
        <p className="text-small text-foreground truncate">
          Connected to your active session{active.subjectName ? ` · ${active.subjectName}` : ""}
        </p>
      </div>
      <Link
        to={`/session/${active.sessionId}`}
        className="inline-flex items-center gap-1.5 text-small text-primary hover:underline font-medium"
      >
        Open Session <ExternalLink size={12} strokeWidth={1.5} />
      </Link>
    </div>
  );
}
