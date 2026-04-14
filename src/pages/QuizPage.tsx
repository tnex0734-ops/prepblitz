import { motion } from "framer-motion";
import { Brain, ArrowRight } from "lucide-react";
import BlitzButton from "@/components/BlitzButton";
import BlitzCard from "@/components/BlitzCard";

const QUIZ_TOPICS = [
  { name: "Physics — Wave Optics", questions: 15, difficulty: "Medium" },
  { name: "Chemistry — Alkenes", questions: 10, difficulty: "Hard" },
  { name: "Mathematics — Calculus", questions: 12, difficulty: "Easy" },
  { name: "Biology — Cell Division", questions: 8, difficulty: "Medium" },
];

export default function QuizPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-display-m text-foreground mb-2">Quiz</h1>
        <p className="text-body text-muted-foreground">Test your knowledge with adaptive quizzes.</p>
      </motion.div>

      <div className="space-y-3">
        {QUIZ_TOPICS.map((topic, i) => (
          <motion.div
            key={topic.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 + 0.1 }}
          >
            <BlitzCard className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Brain size={20} strokeWidth={1.5} className="text-primary" />
                </div>
                <div>
                  <p className="text-body font-semibold text-foreground">{topic.name}</p>
                  <p className="text-micro text-muted-foreground">{topic.questions} questions · {topic.difficulty}</p>
                </div>
              </div>
              <BlitzButton size="sm" variant="secondary">
                Start <ArrowRight size={14} strokeWidth={1.5} className="inline ml-1" />
              </BlitzButton>
            </BlitzCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
