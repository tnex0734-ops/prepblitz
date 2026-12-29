import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import BlitzButton from "@/components/BlitzButton";
import BlitzCard from "@/components/BlitzCard";
import QuizOption from "@/components/QuizOption";
import BlitzToast from "@/components/BlitzToast";
import { DEMO_QUIZ_BANK } from "@/lib/demoData";
import { demoStore } from "@/lib/demoStore";

const DECKS = ["All Topics", "Quantum Mechanics", "Cellular Respiration", "Linear Algebra"] as const;

export default function QuizPage() {
  const navigate = useNavigate();
  const [deck, setDeck] = useState<(typeof DECKS)[number]>("All Topics");
  const [started, setStarted] = useState(false);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [xpToast, setXpToast] = useState(false);

  const questions = useMemo(() => {
    if (deck === "All Topics") return DEMO_QUIZ_BANK;
    return DEMO_QUIZ_BANK.filter((q) => q.subject === deck);
  }, [deck]);

  const startSprint = () => {
    setStarted(true);
    setIdx(0);
    setSelected(null);
    setScore(0);
    setDone(false);
  };

  const handleSelect = (optionIdx: number) => {
    if (selected !== null) return;
    setSelected(optionIdx);
    const correct = optionIdx === questions[idx].correctIndex;
    if (correct) {
      setScore((s) => s + 1);
      demoStore.awardXp(15, 1, 1);
      setXpToast(true);
      setTimeout(() => setXpToast(false), 1800);
    } else {
      demoStore.awardXp(0, 1, 0);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      setDone(true);
    } else {
      setIdx((i) => i + 1);
      setSelected(null);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-display-m text-foreground mb-2">Quiz</h1>
        <p className="text-body text-muted-foreground">Test your knowledge with adaptive quizzes or a quick demo sprint.</p>
      </motion.div>

      {!started ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="space-y-4">
          <BlitzCard hoverable={false} className="flex flex-col items-center py-8">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Brain size={32} strokeWidth={1.5} className="text-primary" />
            </div>
            <h3 className="text-heading font-semibold text-foreground mb-2">Quick Demo Sprint</h3>
            <p className="text-small text-muted-foreground text-center max-w-sm mb-5">
              Pick a demo subject deck to practice immediately, or launch a full document session.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              {DECKS.map((d) => (
                <button
                  key={d}
                  onClick={() => setDeck(d)}
                  className={`px-3 py-1.5 rounded-full text-micro border transition-colors ${
                    deck === d
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-secondary text-muted-foreground border-border hover:text-foreground"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <BlitzButton onClick={startSprint}>
                <Sparkles size={15} strokeWidth={1.5} /> Start Sprint ({questions.length} Qs)
              </BlitzButton>
              <BlitzButton variant="secondary" onClick={() => navigate("/session")}>
                Open Study Session <ArrowRight size={14} strokeWidth={1.5} />
              </BlitzButton>
            </div>
          </BlitzCard>
        </motion.div>
      ) : done ? (
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
          <BlitzCard hoverable={false} className="text-center py-10 space-y-4">
            <p className="text-micro text-primary">SPRINT COMPLETE</p>
            <div className="text-[56px] font-display font-black text-foreground leading-none">
              {score}
              <span className="text-muted-foreground text-[28px]">/{questions.length}</span>
            </div>
            <p className="text-small text-muted-foreground">+{score * 15} XP added to your demo profile</p>
            <div className="flex justify-center gap-3 pt-2">
              <BlitzButton onClick={startSprint}>
                <RotateCcw size={14} strokeWidth={1.5} /> Retry Sprint
              </BlitzButton>
              <BlitzButton variant="secondary" onClick={() => setStarted(false)}>
                Change Topic
              </BlitzButton>
            </div>
          </BlitzCard>
        </motion.div>
      ) : (
        <motion.div key={questions[idx].id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
          <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${((idx + (selected !== null ? 1 : 0)) / questions.length) * 100}%` }}
            />
          </div>
          <BlitzCard hoverable={false} className="space-y-5">
            <div className="flex items-center justify-between text-micro text-muted-foreground">
              <span>{questions[idx].subject}</span>
              <span>Question {idx + 1} / {questions.length}</span>
            </div>
            <h2 className="text-subheading font-semibold text-foreground leading-snug">{questions[idx].q}</h2>
            <div className="space-y-2.5">
              {questions[idx].options.map((opt, i) => {
                const state =
                  selected === null
                    ? "default"
                    : i === questions[idx].correctIndex
                    ? "correct"
                    : selected === i
                    ? "wrong"
                    : "default";
                return (
                  <QuizOption
                    key={i}
                    index={i}
                    label={opt}
                    state={state}
                    disabled={selected !== null}
                    onSelect={() => handleSelect(i)}
                  />
                );
              })}
            </div>
            <AnimatePresence>
              {selected !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-small text-muted-foreground italic border-l-2 border-primary pl-3"
                >
                  {questions[idx].explanation}
                </motion.div>
              )}
            </AnimatePresence>
            {selected !== null && (
              <BlitzButton fullWidth onClick={handleNext}>
                {idx + 1 >= questions.length ? "Finish Sprint" : "Next Question"} <ArrowRight size={15} strokeWidth={1.5} />
              </BlitzButton>
            )}
          </BlitzCard>
        </motion.div>
      )}

      <BlitzToast xp={15} visible={xpToast} message="Correct!" />
    </div>
  );
}
