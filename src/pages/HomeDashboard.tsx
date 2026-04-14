import { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Clock, HelpCircle, ArrowRight, Plus, Users, X, UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import StreakWidget from "@/components/StreakWidget";
import XPBadge from "@/components/XPBadge";
import ModeToggle from "@/components/ModeToggle";
import StatCard from "@/components/StatCard";
import BlitzButton from "@/components/BlitzButton";
import BlitzCard from "@/components/BlitzCard";

const MOTIVATIONAL = [
  "Keep going.",
  "Almost there.",
  "You've got this.",
  "One more session.",
  "Stay sharp.",
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function HomeDashboard() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"fast" | "deep">("fast");
  const [motivational] = useState(() => MOTIVATIONAL[Math.floor(Math.random() * MOTIVATIONAL.length)]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [showInput, setShowInput] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [showFriends, setShowFriends] = useState(false);
  const [friends, setFriends] = useState<string[]>([]);
  const [friendInput, setFriendInput] = useState("");

  const handleAddSubject = () => {
    const trimmed = newSubject.trim();
    if (trimmed && !subjects.includes(trimmed)) {
      setSubjects((prev) => [...prev, trimmed]);
      setNewSubject("");
      setShowInput(false);
    }
  };

  const handleAddFriend = () => {
    const trimmed = friendInput.trim();
    if (trimmed && !friends.includes(trimmed)) {
      setFriends((prev) => [...prev, trimmed]);
      setFriendInput("");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 space-y-8">
      {/* Greeting + Mode Toggle + Friends */}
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
        <div className="flex items-center gap-3">
          <ModeToggle mode={mode} onChange={setMode} />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowFriends(true)}
            className="relative w-10 h-10 rounded-lg bg-card border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/20 transition-colors"
            aria-label="Friends"
          >
            <Users size={20} strokeWidth={1.5} />
            {friends.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                {friends.length}
              </span>
            )}
          </motion.button>
        </div>
      </motion.div>

      {/* Friends Panel */}
      <AnimatePresence>
        {showFriends && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <BlitzCard hoverable={false}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-subheading font-semibold text-foreground">Friends</h3>
                <button onClick={() => setShowFriends(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>
              <div className="flex gap-3 mb-4">
                <input
                  type="text"
                  value={friendInput}
                  onChange={(e) => setFriendInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddFriend()}
                  placeholder="Add friend by username or email..."
                  className="flex-1 bg-secondary border border-border rounded-lg px-4 py-2.5 text-small text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                />
                <BlitzButton size="sm" onClick={handleAddFriend} className="shrink-0">
                  <UserPlus size={14} strokeWidth={1.5} /> Add
                </BlitzButton>
              </div>
              {friends.length === 0 ? (
                <p className="text-small text-muted-foreground text-center py-4">No friends added yet. Add someone to study together.</p>
              ) : (
                <div className="space-y-2">
                  {friends.map((f) => (
                    <div key={f} className="flex items-center gap-3 bg-secondary/50 rounded-lg px-3 py-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-micro text-primary font-semibold">{f[0].toUpperCase()}</span>
                      </div>
                      <span className="text-small text-foreground">{f}</span>
                    </div>
                  ))}
                </div>
              )}
            </BlitzCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Streak + XP Row */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <BlitzCard hoverable={false} className="flex items-center">
          <StreakWidget streak={0} />
        </BlitzCard>
        <BlitzCard hoverable={false}>
          <XPBadge xp={0} />
        </BlitzCard>
      </motion.div>

      {/* Start a Session CTA */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.15 }}
      >
        <BlitzCard className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-heading text-foreground mb-1">Start a New Session</h3>
              <p className="text-small text-muted-foreground">
                Upload content, enter a topic, or ask anything to begin studying.
              </p>
            </div>
            <BlitzButton onClick={() => navigate("/session")} className="shrink-0 w-full sm:w-auto">
              Start Session <ArrowRight size={14} strokeWidth={1.5} />
            </BlitzButton>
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
        <StatCard icon={<BookOpen size={20} strokeWidth={1.5} />} label="Sessions today" value={0} />
        <StatCard icon={<HelpCircle size={20} strokeWidth={1.5} />} label="Questions" value={0} />
        <StatCard icon={<Clock size={20} strokeWidth={1.5} />} label="Minutes" value={0} suffix="m" />
      </motion.div>

      {/* Subjects */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.25 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-subheading text-foreground font-semibold">Your Subjects</h2>
          <BlitzButton size="sm" variant="secondary" onClick={() => setShowInput(true)}>
            <Plus size={14} strokeWidth={1.5} /> Add Subject
          </BlitzButton>
        </div>

        {showInput && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="mb-4"
          >
            <div className="flex gap-2">
              <input
                type="text"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddSubject()}
                placeholder="e.g. Physics, Chemistry, Mathematics..."
                autoFocus
                className="flex-1 min-w-0 bg-secondary border border-border rounded-lg px-4 py-2.5 text-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
              />
              <BlitzButton size="sm" onClick={handleAddSubject} className="shrink-0">Add</BlitzButton>
              <BlitzButton size="sm" variant="ghost" onClick={() => { setShowInput(false); setNewSubject(""); }} className="shrink-0">Cancel</BlitzButton>
            </div>
          </motion.div>
        )}

        {subjects.length === 0 && !showInput ? (
          <BlitzCard className="flex flex-col items-center py-8">
            <p className="text-body text-muted-foreground mb-3">No subjects yet. Add one to get started.</p>
            <BlitzButton size="sm" onClick={() => setShowInput(true)}>
              <Plus size={14} strokeWidth={1.5} /> Add Your First Subject
            </BlitzButton>
          </BlitzCard>
        ) : (
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
            {subjects.map((name) => (
              <motion.div
                key={name}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate("/session")}
                className="min-w-[200px] bg-card border border-border rounded-xl p-4 cursor-pointer flex-shrink-0 hover:border-primary/20 transition-colors"
              >
                <p className="text-body font-semibold text-foreground mb-1">{name}</p>
                <p className="text-micro text-muted-foreground">Tap to study</p>
                <div className="h-1.5 bg-secondary rounded-full overflow-hidden mt-3">
                  <div className="h-full bg-primary rounded-full w-0" />
                </div>
                <p className="text-micro text-muted-foreground mt-1">0% complete</p>
              </motion.div>
            ))}
          </div>
        )}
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
