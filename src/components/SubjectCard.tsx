import { motion } from "framer-motion";

interface SubjectCardProps {
  name: string;
  progress: number;
  lastStudied: string;
}

const SubjectCard = ({ name, progress, lastStudied }: SubjectCardProps) => {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      className="min-w-[200px] bg-card border border-border rounded-xl p-4 cursor-pointer flex-shrink-0"
    >
      <p className="text-body font-semibold text-foreground mb-1">{name}</p>
      <p className="text-micro text-muted-foreground mb-3">{lastStudied}</p>
      <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-primary rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.2 }}
        />
      </div>
      <p className="text-micro text-muted-foreground mt-1">{progress}% complete</p>
    </motion.div>
  );
};

export default SubjectCard;
