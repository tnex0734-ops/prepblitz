import { animate, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useState } from "react";

interface StatCardProps {
  label: string;
  value: number;
  suffix?: string;
}

const StatCard = ({ label, value, suffix = "" }: StatCardProps) => {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => Math.round(v));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const ctrl = animate(mv, value, { duration: 1.2, ease: [0.25, 0.46, 0.45, 0.94] });
    const unsub = rounded.on("change", (v) => setDisplay(v));
    return () => { ctrl.stop(); unsub(); };
  }, [value, mv, rounded]);

  return (
    <div className="bg-card border border-border rounded-lg p-5 relative overflow-hidden">
      <span className="ghost-text -right-2 -top-4 text-foreground">{label.charAt(0)}</span>
      <div className="relative">
        <p className="text-stat text-foreground tabular-nums">
          {display}{suffix}
        </p>
        <p className="text-micro text-muted-foreground mt-2">{label}</p>
      </div>
    </div>
  );
};

export default StatCard;
