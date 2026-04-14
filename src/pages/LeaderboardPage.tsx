import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, UserPlus, Trophy, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import LeaderboardRow from "@/components/LeaderboardRow";
import BlitzButton from "@/components/BlitzButton";
import BlitzCard from "@/components/BlitzCard";
import { cn } from "@/lib/utils";

const tabs = ["Weekly", "All-time", "Subject-wise"] as const;

export default function LeaderboardPage() {
  const [activeTab, setActiveTab] = useState<typeof tabs[number]>("Weekly");
  const [friends, setFriends] = useState<string[]>([]);
  const [friendInput, setFriendInput] = useState("");
  const [showAddFriend, setShowAddFriend] = useState(false);
  const navigate = useNavigate();

  const handleAddFriend = () => {
    const trimmed = friendInput.trim();
    if (trimmed && !friends.includes(trimmed)) {
      setFriends((prev) => [...prev, trimmed]);
      setFriendInput("");
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-display-m text-foreground mb-2">Leaderboard</h1>
        <p className="text-body text-muted-foreground">See how you stack up against friends.</p>
      </motion.div>

      <div className="flex gap-1 bg-card border border-border rounded-xl p-1">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "flex-1 py-2.5 rounded-lg text-small font-medium transition-colors duration-200",
              activeTab === tab
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {friends.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <BlitzCard hoverable={false} className="flex flex-col items-center py-12">
            {/* Illustration */}
            <div className="relative mb-6">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                <Trophy size={40} strokeWidth={1.5} className="text-primary" />
              </div>
              <motion.div
                className="absolute -top-1 -right-1 w-10 h-10 rounded-full bg-card border-2 border-border flex items-center justify-center"
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <Users size={18} strokeWidth={1.5} className="text-muted-foreground" />
              </motion.div>
            </div>
            <h3 className="text-heading font-semibold text-foreground mb-2">No friends yet</h3>
            <p className="text-small text-muted-foreground text-center max-w-xs mb-6">
              Add friends to compete on the leaderboard. Compare scores, streaks, and study time.
            </p>
            <BlitzButton onClick={() => setShowAddFriend(true)}>
              <UserPlus size={16} strokeWidth={1.5} /> Add Friends
            </BlitzButton>
          </BlitzCard>
        </motion.div>
      ) : (
        <div className="space-y-2">
          {/* Current user always first */}
          <LeaderboardRow
            rank={1}
            name="You"
            level="Blitz Rookie"
            score={0}
            isCurrentUser={true}
            index={0}
          />
          {friends.map((f, i) => (
            <LeaderboardRow
              key={f}
              rank={i + 2}
              name={f}
              level="Blitz Rookie"
              score={0}
              isCurrentUser={false}
              index={i + 1}
            />
          ))}
          <div className="pt-2">
            <BlitzButton size="sm" variant="secondary" onClick={() => setShowAddFriend(true)}>
              <UserPlus size={14} strokeWidth={1.5} /> Add More Friends
            </BlitzButton>
          </div>
        </div>
      )}

      {/* Add Friend Dialog */}
      <AnimatePresence>
        {showAddFriend && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <BlitzCard hoverable={false}>
              <h3 className="text-subheading font-semibold text-foreground mb-3">Add a Friend</h3>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={friendInput}
                  onChange={(e) => setFriendInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddFriend()}
                  placeholder="Enter username or email..."
                  autoFocus
                  className="flex-1 bg-secondary border border-border rounded-lg px-4 py-2.5 text-small text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                />
                <BlitzButton size="sm" onClick={handleAddFriend}>Add</BlitzButton>
                <BlitzButton size="sm" variant="ghost" onClick={() => setShowAddFriend(false)}>Done</BlitzButton>
              </div>
            </BlitzCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
