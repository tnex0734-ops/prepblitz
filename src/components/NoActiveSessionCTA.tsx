import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import BlitzButton from "@/components/BlitzButton";
import BlitzCard from "@/components/BlitzCard";

export default function NoActiveSessionCTA({ toolName }: { toolName: string }) {
  return (
    <BlitzCard hoverable={false}>
      <div className="flex flex-col items-center text-center py-8 gap-3">
        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
          <Sparkles size={20} strokeWidth={1.5} className="text-primary" />
        </div>
        <h3 className="text-subheading font-semibold text-foreground">Start a session to use {toolName}</h3>
        <p className="text-small text-muted-foreground max-w-sm">
          {toolName} pulls from your active session's documents, chat, and subject context.
        </p>
        <Link to="/session">
          <BlitzButton>
            Start a Session <ArrowRight size={16} strokeWidth={1.5} />
          </BlitzButton>
        </Link>
      </div>
    </BlitzCard>
  );
}
