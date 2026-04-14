import { motion } from "framer-motion";
import { Zap, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModeToggleProps {
  mode: "fast" | "deep";
  onChange: (mode: "fast" | "deep") => void;
}

const ModeToggle = ({ mode, onChange }: ModeToggleProps) => {
  return (
    <div className="relative flex items-center bg-secondary rounded-full p-1 w-fit">
      <motion.div
        className="absolute top-1 bottom-1 rounded-full bg-primary"
        layout
        transition={{ type: "spring", stiffness: 500, damping: 35 }}
        style={{
          left: mode === "fast" ? 4 : "50%",
          right: mode === "deep" ? 4 : "50%",
        }}
      />
      <button
        onClick={() => onChange("fast")}
        className={cn(
          "relative z-10 flex items-center gap-2 px-4 py-2 rounded-full text-small font-medium transition-colors duration-200",
          mode === "fast" ? "text-primary-foreground" : "text-muted-foreground"
        )}
      >
        <Zap size={16} strokeWidth={1.5} />
        Fast
      </button>
      <button
        onClick={() => onChange("deep")}
        className={cn(
          "relative z-10 flex items-center gap-2 px-4 py-2 rounded-full text-small font-medium transition-colors duration-200",
          mode === "deep" ? "text-primary-foreground" : "text-muted-foreground"
        )}
      >
        <BookOpen size={16} strokeWidth={1.5} />
        Deep
      </button>
    </div>
  );
};

export default ModeToggle;
