import { useState, useEffect, useRef } from "react";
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
    <div className="flex items-center gap-3">
      <span className="font-mono text-small text-muted-foreground tabular-nums tracking-wider">
        {hh}:{mm}:{ss}
      </span>
      <div className="flex items-center gap-1">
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
