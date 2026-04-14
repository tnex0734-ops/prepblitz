import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface LeaderboardRowProps {
  rank: number;
  name: string;
  level: string;
  score: number;
  avatarUrl?: string;
  isCurrentUser?: boolean;
  index: number;
}

const LeaderboardRow = ({ rank, name, level, score, avatarUrl, isCurrentUser, index }: LeaderboardRowProps) => {
  const initials = name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn(
        "flex items-center gap-3 p-3 rounded-xl transition-colors",
        isCurrentUser ? "bg-primary/10 border border-primary/20" : "bg-card border border-border"
      )}
    >
      <span className={cn(
        "w-8 h-8 rounded-full flex items-center justify-center text-small font-bold shrink-0",
        rank === 1 && "bg-primary text-primary-foreground",
        rank === 2 && "bg-muted text-foreground",
        rank === 3 && "bg-muted text-foreground",
        rank > 3 && "bg-muted text-muted-foreground"
      )}>
        {rank}
      </span>

      <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-small font-medium text-muted-foreground shrink-0 overflow-hidden">
        {avatarUrl ? (
          <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
        ) : (
          initials
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-small font-medium text-foreground truncate">{name}</p>
        <p className="text-micro text-muted-foreground">{level}</p>
      </div>

      <span className="text-subheading font-semibold text-foreground">{score.toLocaleString()}</span>
    </motion.div>
  );
};

export default LeaderboardRow;
