import { motion } from "framer-motion";
import { Brain, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import BlitzButton from "@/components/BlitzButton";
import BlitzCard from "@/components/BlitzCard";

export default function QuizPage() {
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-display-m text-foreground mb-2">Quiz</h1>
        <p className="text-body text-muted-foreground">Test your knowledge with adaptive quizzes.</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <BlitzCard className="flex flex-col items-center py-10">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Brain size={32} strokeWidth={1.5} className="text-primary" />
          </div>
          <h3 className="text-heading font-semibold text-foreground mb-2">Start a Quiz Session</h3>
          <p className="text-small text-muted-foreground text-center max-w-sm mb-6">
            Upload your study material or enter a topic, and I'll generate an adaptive quiz that adjusts to your level.
          </p>
          <BlitzButton onClick={() => navigate("/session")}>
            Start Quiz <ArrowRight size={14} strokeWidth={1.5} className="inline ml-1" />
          </BlitzButton>
        </BlitzCard>
      </motion.div>
    </div>
  );
}
