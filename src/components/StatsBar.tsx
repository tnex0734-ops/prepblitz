import { animate, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useState } from "react";

interface StatsBarProps {
  sessions: number;
  minutes: number;
  questions: number;
}

function useCounter(value: number) {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => Math.round(v));
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const ctrl = animate(mv, value, { duration: 1, ease: [0.25, 0.46, 0.45, 0.94] });
    const unsub = rounded.on("change", (v) => setDisplay(v));
    return () => { ctrl.stop(); unsub(); };
  }, [value, mv, rounded]);
  return display;
}

function formatTime(totalMin: number) {
  if (totalMin < 60) return `${totalMin}m`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export default function StatsBar({ sessions, minutes, questions }: StatsBarProps) {
  const s = useCounter(sessions);
  const q = useCounter(questions);
  const m = useCounter(minutes);

  const Cell = ({ label, value }: { label: string; value: string | number }) => (
    <div className="flex-1 flex flex-col items-center justify-center px-2 min-w-0">
      <p className="font-bitcount text-[22px] font-bold text-primary leading-none tabular-nums truncate">
        {value}
      </p>
      <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-muted-foreground mt-2">
        {label}
      </p>
    </div>
  );

  return (
    <div className="neu-raised rounded-2xl h-full flex items-center divide-x divide-border/60 px-2">
      <Cell label="Sessions" value={s} />
      <Cell label="Time Spent" value={formatTime(m)} />
      <Cell label="Questions" value={q} />
    </div>
  );
}
