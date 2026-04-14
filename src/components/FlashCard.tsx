import { motion } from "framer-motion";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface FlashCardProps {
  question: string;
  answer: string;
  index?: number;
  total?: number;
  onGotIt?: () => void;
  onReviewAgain?: () => void;
  compact?: boolean;
}

const FlashCard = ({ question, answer, index = 0, total = 1, onGotIt, onReviewAgain, compact }: FlashCardProps) => {
  const [flipped, setFlipped] = useState(false);

  if (compact) {
    return (
      <div
        className="relative w-full aspect-[2/1] cursor-pointer"
        style={{ perspective: "1000px" }}
        onClick={() => setFlipped(!flipped)}
      >
        <motion.div
          className="absolute inset-0"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{ transformStyle: "preserve-3d" }}
        >
          <div
            className="absolute inset-0 bg-secondary/50 border border-border rounded-xl p-4 flex flex-col items-center justify-center text-center"
            style={{ backfaceVisibility: "hidden" }}
          >
            <span className="text-micro text-muted-foreground mb-1">Q</span>
            <p className="text-small font-medium text-foreground">{question}</p>
            <span className="text-micro text-muted-foreground mt-2">Tap to flip</span>
          </div>
          <div
            className="absolute inset-0 bg-secondary/50 border border-border rounded-xl p-4 flex flex-col items-center justify-center text-center"
            style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
          >
            <span className="text-micro text-muted-foreground mb-1">A</span>
            <p className="text-small text-foreground">{answer}</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6">
      {total > 1 && (
        <div className="flex gap-1.5">
          {Array.from({ length: total }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "w-2 h-2 rounded-full transition-colors duration-200",
                i === index ? "bg-primary" : i < index ? "bg-success" : "bg-muted"
              )}
            />
          ))}
        </div>
      )}

      <div
        className="relative w-full max-w-md aspect-[3/2] cursor-pointer"
        style={{ perspective: "1000px" }}
        onClick={() => setFlipped(!flipped)}
      >
        <motion.div
          className="absolute inset-0"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{ transformStyle: "preserve-3d" }}
        >
          <div
            className="absolute inset-0 bg-card border border-border rounded-2xl p-6 flex flex-col items-center justify-center text-center"
            style={{ backfaceVisibility: "hidden" }}
          >
            <span className="text-micro text-muted-foreground mb-3">QUESTION</span>
            <p className="text-heading text-foreground">{question}</p>
            <span className="text-small text-muted-foreground mt-4">Tap to flip</span>
          </div>
          <div
            className="absolute inset-0 bg-card border border-border rounded-2xl p-6 flex flex-col items-center justify-center text-center"
            style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
          >
            <span className="text-micro text-muted-foreground mb-3">ANSWER</span>
            <p className="text-body text-foreground">{answer}</p>
          </div>
        </motion.div>
      </div>

      {flipped && onGotIt && onReviewAgain && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-3 w-full max-w-md"
        >
          <button
            onClick={() => { setFlipped(false); onReviewAgain(); }}
            className="flex-1 py-3 rounded-xl bg-destructive/10 text-destructive font-medium text-body transition-colors hover:bg-destructive/20"
          >
            Review Again
          </button>
          <button
            onClick={() => { setFlipped(false); onGotIt(); }}
            className="flex-1 py-3 rounded-xl bg-success/10 text-success font-medium text-body transition-colors hover:bg-success/20"
          >
            Got It
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default FlashCard;
