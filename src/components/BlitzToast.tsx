import { motion, AnimatePresence } from "framer-motion";
import { Zap } from "lucide-react";

interface BlitzToastProps {
  xp: number;
  visible: boolean;
  message?: string;
}

const BlitzToast = ({ xp, visible, message }: BlitzToastProps) => {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 40, x: 0 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="fixed bottom-24 right-6 z-50 flex items-center gap-2 bg-card border border-primary/20 rounded-xl px-4 py-3 shadow-lg glow-accent"
        >
          <Zap size={18} strokeWidth={1.5} className="text-primary" />
          <span className="text-small font-semibold text-primary">+{xp} XP</span>
          {message && <span className="text-small text-muted-foreground ml-1">{message}</span>}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default BlitzToast;
