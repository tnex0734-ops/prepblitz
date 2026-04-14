import { useState } from "react";
import { motion } from "framer-motion";
import { Moon, Sun, Bell, BellOff, Volume2, VolumeX, Info } from "lucide-react";
import BlitzCard from "@/components/BlitzCard";

interface ToggleRowProps {
  icon: React.ReactNode;
  label: string;
  description?: string;
  enabled: boolean;
  onToggle: () => void;
}

function ToggleRow({ icon, label, description, enabled, onToggle }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between py-3 cursor-pointer" onClick={onToggle}>
      <div className="flex items-center gap-3">
        <span className="text-muted-foreground">{icon}</span>
        <div>
          <span className="text-body text-foreground">{label}</span>
          {description && <p className="text-micro text-muted-foreground">{description}</p>}
        </div>
      </div>
      <div className={`w-12 h-7 rounded-full relative transition-colors duration-200 ${enabled ? "bg-primary" : "bg-secondary border border-border"}`}>
        <motion.div
          className={`w-5 h-5 rounded-full absolute top-1 shadow-sm ${enabled ? "bg-primary-foreground" : "bg-muted-foreground/40"}`}
          animate={{ left: enabled ? 24 : 4 }}
          transition={{ type: "spring", stiffness: 500, damping: 35 }}
        />
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [darkMode, setDarkMode] = useState(document.documentElement.classList.contains("dark"));
  const [notifications, setNotifications] = useState(true);
  const [soundEffects, setSoundEffects] = useState(true);

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("prepblitz_theme", next ? "dark" : "light");
  };

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-display-m text-foreground mb-2">Settings</h1>
        <p className="text-body text-muted-foreground">Customize your PrepBlitz experience.</p>
      </motion.div>

      {/* Appearance */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <h2 className="text-subheading font-semibold text-foreground mb-3">Appearance</h2>
        <BlitzCard hoverable={false}>
          <ToggleRow
            icon={darkMode ? <Moon size={20} strokeWidth={1.5} /> : <Sun size={20} strokeWidth={1.5} />}
            label={darkMode ? "Dark Mode" : "Light Mode"}
            description="Toggle between dark and light theme"
            enabled={darkMode}
            onToggle={toggleTheme}
          />
        </BlitzCard>
      </motion.div>

      {/* Notifications */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <h2 className="text-subheading font-semibold text-foreground mb-3">Notifications</h2>
        <BlitzCard hoverable={false} className="divide-y divide-border">
          <ToggleRow
            icon={notifications ? <Bell size={20} strokeWidth={1.5} /> : <BellOff size={20} strokeWidth={1.5} />}
            label="Push Notifications"
            description="Streak reminders and study nudges"
            enabled={notifications}
            onToggle={() => setNotifications(!notifications)}
          />
          <ToggleRow
            icon={soundEffects ? <Volume2 size={20} strokeWidth={1.5} /> : <VolumeX size={20} strokeWidth={1.5} />}
            label="Sound Effects"
            description="XP gains, correct answers, level ups"
            enabled={soundEffects}
            onToggle={() => setSoundEffects(!soundEffects)}
          />
        </BlitzCard>
      </motion.div>

      {/* About */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h2 className="text-subheading font-semibold text-foreground mb-3">About</h2>
        <BlitzCard hoverable={false}>
          <div className="flex items-center gap-3">
            <Info size={20} strokeWidth={1.5} className="text-muted-foreground" />
            <div>
              <p className="text-body text-foreground">PrepBlitz v1.0</p>
              <p className="text-micro text-muted-foreground">Study smarter. Not harder.</p>
            </div>
          </div>
        </BlitzCard>
      </motion.div>
    </div>
  );
}
