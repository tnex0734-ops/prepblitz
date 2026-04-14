import { motion } from "framer-motion";
import { useState } from "react";
import LeaderboardRow from "@/components/LeaderboardRow";
import { cn } from "@/lib/utils";

const tabs = ["Weekly", "All-time", "Subject-wise"] as const;

const mockData = [
  { rank: 1, name: "Arjun Mehta", level: "Blitz Master", score: 1420 },
  { rank: 2, name: "Priya Sharma", level: "Blitz Expert", score: 1180 },
  { rank: 3, name: "Ravi Kumar", level: "Blitz Scholar", score: 890 },
  { rank: 4, name: "Sneha Iyer", level: "Blitz Learner", score: 650 },
  { rank: 5, name: "Karan Patel", level: "Blitz Learner", score: 420 },
];

export default function LeaderboardPage() {
  const [activeTab, setActiveTab] = useState<typeof tabs[number]>("Weekly");

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-display-m text-foreground mb-2">Leaderboard</h1>
        <p className="text-body text-muted-foreground">See how you stack up.</p>
      </motion.div>

      <div className="flex gap-1 bg-card border border-border rounded-xl p-1">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "flex-1 py-2 rounded-lg text-small font-medium transition-colors duration-200",
              activeTab === tab
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {mockData.map((entry, i) => (
          <LeaderboardRow
            key={entry.rank}
            rank={entry.rank}
            name={entry.name}
            level={entry.level}
            score={entry.score}
            isCurrentUser={entry.rank === 4}
            index={i}
          />
        ))}
      </div>
    </div>
  );
}
