import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Check, X } from "lucide-react";

type OptionState = "default" | "selected" | "correct" | "wrong";

interface QuizOptionProps {
  label: string;
  state: OptionState;
  index: number;
  onSelect: () => void;
  disabled?: boolean;
}

const prefixes = ["A", "B", "C", "D"];

const QuizOption = ({ label, state, index, onSelect, disabled }: QuizOptionProps) => {
  return (
    <motion.button
      whileTap={!disabled ? { scale: 0.97 } : undefined}
      animate={
        state === "wrong"
          ? { x: [0, -4, 4, -4, 0] }
          : state === "correct"
          ? { scale: [1, 1.02, 1] }
          : {}
      }
      transition={{ duration: 0.3 }}
      onClick={onSelect}
      disabled={disabled}
      className={cn(
        "w-full flex items-center gap-3 p-4 rounded-xl border text-left transition-colors duration-200",
        state === "default" && "bg-card border-border hover:border-primary/30",
        state === "selected" && "bg-primary/10 border-primary",
        state === "correct" && "bg-success/15 border-success",
        state === "wrong" && "bg-destructive/15 border-destructive",
        disabled && "pointer-events-none"
      )}
    >
      <span
        className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center text-small font-medium shrink-0",
          state === "default" && "bg-muted text-muted-foreground",
          state === "selected" && "bg-primary text-primary-foreground",
          state === "correct" && "bg-success text-success-foreground",
          state === "wrong" && "bg-destructive text-destructive-foreground"
        )}
      >
        {state === "correct" ? <Check size={16} strokeWidth={1.5} /> :
         state === "wrong" ? <X size={16} strokeWidth={1.5} /> :
         prefixes[index]}
      </span>
      <span className={cn(
        "text-body",
        state === "correct" && "font-semibold text-foreground",
        state === "wrong" && "text-muted-foreground",
        (state === "default" || state === "selected") && "text-foreground"
      )}>
        {label}
      </span>
    </motion.button>
  );
};

export default QuizOption;
