import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BookOpen, Clock, HelpCircle, ArrowRight, Sparkles } from "lucide-react";
import StreakWidget from "@/components/StreakWidget";
import XPBadge from "@/components/XPBadge";
import ModeToggle from "@/components/ModeToggle";
import StatCard from "@/components/StatCard";
import SubjectCard from "@/components/SubjectCard";
import BlitzButton from "@/components/BlitzButton";
import BlitzCard from "@/components/BlitzCard";

const MOTIVATIONAL = [
  "Keep going.",
  "Almost there.",
  "You've got this.",
  "One more session.",
  "Stay sharp.",
];

const MOCK_SUBJECTS = [
  { name: "Physics", progress: 72, lastStudied: "2 hours ago" },
  { name: "Organic Chemistry", progress: 45, lastStudied: "Yesterday" },
  { name: "Mathematics", progress: 88, lastStudied: "3 hours ago" },
  { name: "Biology", progress: 31, lastStudied: "2 days ago" },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function HomeDashboard() {
  const [mode, setMode] = useState<"fast" | "deep">("fast");
  const [motivational] = useState(() => MOTIVATIONAL[Math.floor(Math.random() * MOTIVATIONAL.length)]);

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 space-y-8">
      {/* Greeting + Mode Toggle */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-display-m text-foreground">
            {getGreeting()}, <span className="text-primary">Student</span>
          </h1>
          <p className="text-body text-muted-foreground mt-1">Ready to Blitz?</p>
        </div>
        <ModeToggle mode={mode} onChange={setMode} />
      </motion.div>

      {/* Streak + XP Row */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <BlitzCard hoverable={false} className="flex items-center">
          <StreakWidget streak={12} />
        </BlitzCard>
        <BlitzCard hoverable={false}>
          <XPBadge xp={475} />
        </BlitzCard>
      </motion.div>

      {/* Today's Focus */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.15 }}
      >
        <BlitzCard className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={16} strokeWidth={1.5} className="text-primary" />
                <span className="text-micro text-primary font-semibold uppercase tracking-wider">Today's Focus</span>
              </div>
              <h3 className="text-heading text-foreground mb-1">Organic Chemistry — Alkenes</h3>
              <p className="text-small text-muted-foreground mb-4">
                Based on your last session, this topic needs more practice.
              </p>
              <BlitzButton size="sm">
                Start Session <ArrowRight size={14} strokeWidth={1.5} className="inline ml-1" />
              </BlitzButton>
            </div>
          </div>
        </BlitzCard>
      </motion.div>

      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="grid grid-cols-3 gap-3"
      >
        <StatCard icon={<BookOpen size={20} strokeWidth={1.5} />} label="Sessions today" value={3} />
        <StatCard icon={<HelpCircle size={20} strokeWidth={1.5} />} label="Questions" value={47} />
        <StatCard icon={<Clock size={20} strokeWidth={1.5} />} label="Minutes" value={52} suffix="m" />
      </motion.div>

      {/* Recent Subjects */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.25 }}
      >
        <h2 className="text-subheading text-foreground font-semibold mb-4">Recent Subjects</h2>
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
          {MOCK_SUBJECTS.map((s) => (
            <SubjectCard key={s.name} {...s} />
          ))}
        </div>
      </motion.div>

      {/* Continue Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
      >
        <BlitzCard className="flex items-center justify-between">
          <div>
            <p className="text-body font-semibold text-foreground">Continue where you left off</p>
            <p className="text-small text-muted-foreground">Physics — Wave Optics • 60% done</p>
          </div>
          <BlitzButton size="sm" variant="secondary">
            Resume <ArrowRight size={14} strokeWidth={1.5} className="inline ml-1" />
          </BlitzButton>
        </BlitzCard>
      </motion.div>

      {/* Motivational */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
        className="text-center text-small text-muted-foreground italic"
      >
        {motivational}
      </motion.p>
    </div>
  );
}
