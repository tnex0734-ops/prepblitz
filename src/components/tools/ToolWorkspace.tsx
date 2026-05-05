import { motion } from "framer-motion";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import ActiveSessionBanner from "@/components/ActiveSessionBanner";
import type { ReactNode } from "react";

interface Props {
  icon: LucideIcon;
  name: string;
  description: string;
  status?: "idle" | "generating" | "complete" | "error";
  children: ReactNode;
}

export default function ToolWorkspace({ icon: Icon, name, description, status = "idle", children }: Props) {
  const statusStyle = {
    idle: { dot: "bg-muted-foreground/40", label: "Idle" },
    generating: { dot: "bg-primary animate-pulse", label: "Generating" },
    complete: { dot: "bg-emerald-500", label: "Complete" },
    error: { dot: "bg-destructive", label: "Error" },
  }[status];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-4xl mx-auto px-4 md:px-8 py-6 space-y-5"
    >
      <ActiveSessionBanner toolName={name} />

      <div className="flex items-center justify-between gap-3">
        <Link
          to="/tools"
          className="inline-flex items-center gap-1.5 text-small text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft size={16} strokeWidth={1.5} /> Back to Tools
        </Link>
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-muted-foreground">
          <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
          {statusStyle.label}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
          <Icon size={20} strokeWidth={1.5} className="text-primary" />
        </div>
        <div className="min-w-0">
          <h1 className="text-[24px] md:text-[26px] leading-tight font-display font-black tracking-tight text-foreground">{name}</h1>
          <p className="text-[12px] text-muted-foreground mt-0.5">{description}</p>
        </div>
      </div>

      {children}
    </motion.div>
  );
}
