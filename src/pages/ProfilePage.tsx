import { motion } from "framer-motion";
import { User, Trophy, BookOpen, Clock, Flame, Edit } from "lucide-react";
import XPBadge from "@/components/XPBadge";
import BlitzCard from "@/components/BlitzCard";
import StatCard from "@/components/StatCard";
import BlitzButton from "@/components/BlitzButton";
import { useState } from "react";

export default function ProfilePage() {
  const [name, setName] = useState("Student");
  const [email] = useState("student@example.com");
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(name);

  const handleSave = () => {
    const trimmed = editName.trim();
    if (trimmed) {
      setName(trimmed);
    }
    setIsEditing(false);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary mx-auto flex items-center justify-center mb-4">
          <span className="text-display-m text-primary">{name[0]?.toUpperCase()}</span>
        </div>
        {isEditing ? (
          <div className="flex items-center justify-center gap-2 mb-1">
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
              autoFocus
              className="bg-secondary border border-border rounded-lg px-3 py-1.5 text-heading text-foreground text-center focus:outline-none focus:ring-2 focus:ring-ring w-48"
            />
            <BlitzButton size="sm" onClick={handleSave}>Save</BlitzButton>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 mb-1">
            <h1 className="text-heading text-foreground">{name}</h1>
            <button onClick={() => { setEditName(name); setIsEditing(true); }} className="text-muted-foreground hover:text-foreground transition-colors">
              <Edit size={16} strokeWidth={1.5} />
            </button>
          </div>
        )}
        <p className="text-small text-muted-foreground">{email}</p>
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
        <StatCard icon={<BookOpen size={20} strokeWidth={1.5} />} label="Sessions" value={0} />
        <StatCard icon={<Trophy size={20} strokeWidth={1.5} />} label="Questions" value={0} />
        <StatCard icon={<Clock size={20} strokeWidth={1.5} />} label="Hours studied" value={0} suffix="h" />
        <StatCard icon={<Flame size={20} strokeWidth={1.5} />} label="Best streak" value={0} />
      </motion.div>
    </div>
  );
}
