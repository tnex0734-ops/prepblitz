import { motion, animate, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: number;
  suffix?: string;
}

const StatCard = ({ icon, label, value, suffix = "" }: StatCardProps) => {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => Math.round(v));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const ctrl = animate(mv, value, { duration: 1.2, ease: [0.25, 0.46, 0.45, 0.94] });
    const unsub = rounded.on("change", (v) => setDisplay(v));
    return () => { ctrl.stop(); unsub(); };
  }, [value, mv, rounded]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-card border border-border rounded-xl p-4 flex items-center gap-3"
    >
      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-heading font-bold text-foreground tabular-nums">
          {display}{suffix}
        </p>
        <p className="text-micro text-muted-foreground">{label}</p>
      </div>
    </motion.div>
  );
};

export default StatCard;
