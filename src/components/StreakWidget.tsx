import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { Flame } from "lucide-react";
import { useEffect, useState } from "react";

interface StreakWidgetProps {
  streak: number;
}

const StreakWidget = ({ streak }: StreakWidgetProps) => {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) => Math.round(v));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const controls = animate(count, streak, {
      duration: 1.2,
      ease: [0.25, 0.46, 0.45, 0.94],
    });
    const unsub = rounded.on("change", (v) => setDisplay(v));
    return () => { controls.stop(); unsub(); };
  }, [streak, count, rounded]);

  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <motion.div
          className="absolute inset-0 rounded-full bg-primary/20"
          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0.2, 0.5] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="relative flex items-center justify-center w-12 h-12 rounded-full bg-primary/10">
          <Flame size={24} strokeWidth={1.5} className="text-primary" />
        </div>
      </div>
      <div>
        <motion.span className="text-display-m text-primary font-extrabold tabular-nums">
          {display}
        </motion.span>
        <p className="text-micro text-muted-foreground uppercase tracking-wider">Day Streak</p>
      </div>
    </div>
  );
};

export default StreakWidget;
