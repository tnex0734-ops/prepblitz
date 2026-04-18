import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Play, Pause, RotateCcw } from "lucide-react";

interface SessionTimerProps {
  onTimeUpdate?: (seconds: number) => void;
}

export default function SessionTimer({ onTimeUpdate }: SessionTimerProps) {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => {
          const next = s + 1;
          onTimeUpdate?.(next);
          return next;
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, onTimeUpdate]);

  const hh = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const mm = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="timer-card rounded-xl px-4 py-2 flex items-center gap-3">
      {/* Pulsing dot */}
      <motion.div
        className="w-2 h-2 rounded-full bg-primary"
        animate={running ? { opacity: [1, 0.3, 1] } : { opacity: 0.3 }}
        transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
      />
      <span
        className={`font-bitcount text-[20px] font-bold tabular-nums tracking-wider transition-colors ${
          running ? "text-primary" : "text-muted-foreground/50"
        }`}
      >
        {hh}:{mm}:{ss}
      </span>
      <div className="flex items-center gap-1 ml-1">
        <button
          onClick={() => setRunning(!running)}
          className="p-1 text-muted-foreground hover:text-foreground transition-colors"
          aria-label={running ? "Pause" : "Play"}
        >
          {running ? <Pause size={14} strokeWidth={1.5} /> : <Play size={14} strokeWidth={1.5} />}
        </button>
        <button
          onClick={() => { setSeconds(0); setRunning(true); }}
          className="p-1 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Reset"
        >
          <RotateCcw size={14} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
