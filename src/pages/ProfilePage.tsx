import { motion } from "framer-motion";
import { User, Trophy, BookOpen, Clock, Flame, Settings, Moon, Sun } from "lucide-react";
import XPBadge from "@/components/XPBadge";
import BlitzCard from "@/components/BlitzCard";
import StatCard from "@/components/StatCard";
import { useState } from "react";

export default function ProfilePage() {
  const [darkMode, setDarkMode] = useState(true);

  const toggleTheme = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle("dark");
  };

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary mx-auto flex items-center justify-center mb-4">
          <span className="text-display-m text-primary">S</span>
        </div>
        <h1 className="text-heading text-foreground">Student</h1>
        <p className="text-small text-muted-foreground">student@example.com</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <BlitzCard hoverable={false}>
          <XPBadge xp={475} />
        </BlitzCard>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="grid grid-cols-2 gap-3"
      >
        <StatCard icon={<BookOpen size={20} strokeWidth={1.5} />} label="Sessions" value={48} />
        <StatCard icon={<Trophy size={20} strokeWidth={1.5} />} label="Questions" value={342} />
        <StatCard icon={<Clock size={20} strokeWidth={1.5} />} label="Hours studied" value={18} suffix="h" />
        <StatCard icon={<Flame size={20} strokeWidth={1.5} />} label="Best streak" value={15} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <BlitzCard hoverable={false} className="flex items-center justify-between" onClick={toggleTheme}>
          <div className="flex items-center gap-3">
            {darkMode ? <Moon size={20} strokeWidth={1.5} className="text-muted-foreground" /> : <Sun size={20} strokeWidth={1.5} className="text-muted-foreground" />}
            <span className="text-body text-foreground">{darkMode ? "Dark Mode" : "Light Mode"}</span>
          </div>
          <div className={`w-10 h-6 rounded-full relative transition-colors duration-200 ${darkMode ? "bg-primary" : "bg-secondary"}`}>
            <motion.div
              className="w-4 h-4 rounded-full bg-card absolute top-1"
              animate={{ left: darkMode ? 22 : 4 }}
              transition={{ type: "spring", stiffness: 500, damping: 35 }}
            />
          </div>
        </BlitzCard>
      </motion.div>
    </div>
  );
}
