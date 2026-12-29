import { motion } from "framer-motion";
import { Edit, Camera, Layers } from "lucide-react";
import XPBadge from "@/components/XPBadge";
import BlitzCard from "@/components/BlitzCard";
import StatCard from "@/components/StatCard";
import BlitzButton from "@/components/BlitzButton";
import { useState, useRef } from "react";
import { demoStore, useDemoStore } from "@/lib/demoStore";
import { Link } from "react-router-dom";

export default function ProfilePage() {
  const { profile, flashcards } = useDemoStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(profile.name);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    const trimmed = editName.trim();
    if (trimmed) {
      demoStore.updateProfile({ name: trimmed });
    }
    setIsEditing(false);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        demoStore.updateProfile({ avatarUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const hoursStudied = Math.max(1, Math.round(profile.totalMinutes / 60));

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="relative w-20 h-20 mx-auto mb-4">
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt="Profile"
              className="w-20 h-20 rounded-full object-cover border-2 border-primary"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center">
              <span className="text-display-m text-primary">{profile.name[0]?.toUpperCase()}</span>
            </div>
          )}
          <input type="file" ref={fileInputRef} onChange={handleAvatarChange} className="hidden" accept="image/*" />
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => fileInputRef.current?.click()}
            className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md"
            aria-label="Change profile picture"
          >
            <Camera size={14} strokeWidth={1.5} />
          </motion.button>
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
            <h1 className="text-heading text-foreground">{profile.name}</h1>
            <button
              onClick={() => {
                setEditName(profile.name);
                setIsEditing(true);
              }}
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Edit name"
            >
              <Edit size={16} strokeWidth={1.5} />
            </button>
          </div>
        )}
        <p className="text-small text-muted-foreground">{profile.email} · Local Demo</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <BlitzCard hoverable={false}>
          <XPBadge xp={profile.xp} />
        </BlitzCard>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="grid grid-cols-2 gap-3"
      >
        <StatCard label="SESSIONS" value={profile.totalSessions} />
        <StatCard label="QUESTIONS" value={profile.totalQuestions} />
        <StatCard label="HOURS" value={hoursStudied} suffix="h" />
        <StatCard label="BEST STREAK" value={profile.bestStreak} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <BlitzCard hoverable={false} className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Layers size={18} strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-body font-semibold text-foreground">{flashcards.length} Saved Flashcards</p>
              <p className="text-micro text-muted-foreground">Ready for quick active recall</p>
            </div>
          </div>
          <Link to="/tools/flashcards">
            <BlitzButton size="sm" variant="secondary">Review</BlitzButton>
          </Link>
        </BlitzCard>
      </motion.div>
    </div>
  );
}
