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
        {/* Outer glow ring */}
        <motion.div
          className="absolute inset-[-6px] rounded-full"
          style={{
            background: "radial-gradient(circle, hsl(36 90% 55% / 0.25) 0%, transparent 70%)",
          }}
          animate={{ scale: [1, 1.2, 1], opacity: [0.6, 0.3, 0.6] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        />
        {/* Fire container */}
        <div className="relative flex items-center justify-center w-14 h-14 rounded-full"
          style={{
            background: "linear-gradient(180deg, hsl(36 90% 55% / 0.2) 0%, hsl(20 90% 50% / 0.15) 60%, hsl(8 83% 60% / 0.1) 100%)",
            boxShadow: "0 4px 20px hsl(36 90% 55% / 0.2), inset 0 -2px 8px hsl(36 90% 55% / 0.1)",
          }}
        >
          {/* Inner flame glow */}
          <motion.div
            className="absolute inset-1 rounded-full"
            style={{
              background: "radial-gradient(circle at 50% 60%, hsl(36 90% 55% / 0.3) 0%, transparent 70%)",
            }}
            animate={{ opacity: [0.5, 0.8, 0.5], scale: [0.95, 1.05, 0.95] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          />
          {/* Flame icon with 3D-like gradient effect */}
          <motion.div
            className="relative z-10"
            animate={{ y: [0, -1.5, 0], scale: [1, 1.04, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <Flame size={28} strokeWidth={1.5} className="text-primary drop-shadow-[0_2px_4px_rgba(245,166,35,0.4)]" />
          </motion.div>
          {/* Secondary tiny flame overlay */}
          <motion.div
            className="absolute top-2 left-1/2 -translate-x-1/2 z-10"
            animate={{ y: [0, -3, 0], opacity: [0.3, 0.6, 0.3], scale: [0.8, 1.1, 0.8] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
          >
            <Flame size={14} strokeWidth={2} className="text-primary/60" />
          </motion.div>
        </div>
      </div>
      <div>
        <motion.span className="text-display-m text-primary font-extrabold tabular-nums drop-shadow-[0_0_8px_rgba(245,166,35,0.3)]">
          {display}
        </motion.span>
        <p className="text-micro text-muted-foreground uppercase tracking-wider">Day Streak</p>
      </div>
    </div>
  );
};

export default StreakWidget;
