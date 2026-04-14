import { motion, animate, useMotionValue, useTransform } from "framer-motion";
import { Trophy } from "lucide-react";
import { useEffect, useState } from "react";

const LEVELS = [
  { name: "Blitz Rookie", min: 0, max: 100 },
  { name: "Blitz Learner", min: 101, max: 300 },
  { name: "Blitz Scholar", min: 301, max: 600 },
  { name: "Blitz Expert", min: 601, max: 1000 },
  { name: "Blitz Master", min: 1001, max: 1500 },
  { name: "Blitz Legend", min: 1501, max: 9999 },
];

function getLevel(xp: number) {
  return LEVELS.find((l) => xp >= l.min && xp <= l.max) || LEVELS[0];
}

interface XPBadgeProps {
  xp: number;
  compact?: boolean;
}

const XPBadge = ({ xp, compact }: XPBadgeProps) => {
  const level = getLevel(xp);
  const progress = ((xp - level.min) / (level.max - level.min)) * 100;
  const xpMotion = useMotionValue(0);
  const xpRounded = useTransform(xpMotion, (v) => Math.round(v));
  const [xpDisplay, setXpDisplay] = useState(0);

  useEffect(() => {
    const ctrl = animate(xpMotion, xp, { duration: 1, ease: [0.25, 0.46, 0.45, 0.94] });
    const unsub = xpRounded.on("change", (v) => setXpDisplay(v));
    return () => { ctrl.stop(); unsub(); };
  }, [xp, xpMotion, xpRounded]);

  if (compact) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-full">
        <Trophy size={14} strokeWidth={1.5} className="text-primary" />
        <span className="text-micro text-primary font-semibold">{xpDisplay} XP</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy size={18} strokeWidth={1.5} className="text-primary" />
          <span className="text-small font-semibold text-foreground">{level.name}</span>
        </div>
        <span className="text-micro text-muted-foreground">{xpDisplay} XP</span>
      </div>
      <div className="h-2 bg-secondary rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-primary rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.3 }}
        />
      </div>
      <p className="text-micro text-muted-foreground">
        {level.max - xp} XP to next level
      </p>
    </div>
  );
};

export default XPBadge;
