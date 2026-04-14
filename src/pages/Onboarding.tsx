import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import BlitzButton from "@/components/BlitzButton";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

const EXAM_TYPES = [
  { id: "jee", name: "JEE", desc: "Engineering" },
  { id: "neet", name: "NEET", desc: "Medical" },
  { id: "upsc", name: "UPSC", desc: "Civil Services" },
  { id: "boards", name: "Boards", desc: "10th / 12th" },
  { id: "custom", name: "Custom", desc: "Other exams" },
];

const pageVariants = {
  enter: { opacity: 0, x: 40 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -40 },
};

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [selectedExams, setSelectedExams] = useState<string[]>([]);
  const [mode, setMode] = useState<"fast" | "deep" | null>(null);
  const navigate = useNavigate();

  const toggleExam = (id: string) => {
    setSelectedExams((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  const finish = () => {
    localStorage.setItem("prepblitz_onboarded", "true");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Progress dots */}
        <div className="flex justify-center gap-2 mb-12">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className={cn("h-1.5 rounded-full", i === step ? "bg-primary w-8" : "bg-secondary w-4")}
              layout
              transition={{ type: "spring", stiffness: 500, damping: 35 }}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step0"
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="text-center"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="mb-4"
              >
                <div className="w-16 h-16 rounded-2xl bg-primary mx-auto flex items-center justify-center mb-8">
                  <span className="text-primary-foreground font-extrabold text-display-m">P</span>
                </div>
              </motion.div>
              <motion.h1
                className="text-display-l text-foreground mb-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.4 }}
              >
                PrepBlitz
              </motion.h1>
              <motion.p
                className="text-subheading text-muted-foreground mb-12"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.4 }}
              >
                Study smarter. Not harder.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.4 }}
              >
                <BlitzButton fullWidth size="lg" onClick={() => setStep(1)}>
                  Get Started <ArrowRight size={18} strokeWidth={1.5} className="inline ml-2" />
                </BlitzButton>
              </motion.div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step1"
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <h2 className="text-heading text-foreground text-center mb-2">
                What are you preparing for?
              </h2>
              <p className="text-small text-muted-foreground text-center mb-8">
                Select one or more
              </p>
              <div className="grid grid-cols-2 gap-3 mb-8">
                {EXAM_TYPES.map((exam, i) => {
                  const selected = selectedExams.includes(exam.id);
                  return (
                    <motion.button
                      key={exam.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 + 0.1 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => toggleExam(exam.id)}
                      className={cn(
                        "relative p-4 rounded-xl border text-left transition-colors duration-200",
                        selected
                          ? "border-primary bg-primary/5"
                          : "border-border bg-card hover:border-muted-foreground/20"
                      )}
                    >
                      {selected && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center"
                        >
                          <Check size={12} strokeWidth={2} className="text-primary-foreground" />
                        </motion.div>
                      )}
                      <p className="text-body font-semibold text-foreground">{exam.name}</p>
                      <p className="text-micro text-muted-foreground">{exam.desc}</p>
                    </motion.button>
                  );
                })}
              </div>
              <div className="flex gap-3">
                <BlitzButton variant="ghost" onClick={() => setStep(2)} className="flex-1">
                  Skip for now
                </BlitzButton>
                <BlitzButton onClick={() => setStep(2)} className="flex-1">
                  Continue
                </BlitzButton>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <h2 className="text-heading text-foreground text-center mb-2">
                How fast are we going?
              </h2>
              <p className="text-small text-muted-foreground text-center mb-8">
                You can always switch modes later
              </p>
              <div className="space-y-3 mb-8">
                {[
                  { id: "fast" as const, title: "Fast Mode", desc: "5-minute sprint sessions. Summary, flashcards, quick quiz.", icon: "⚡" },
                  { id: "deep" as const, title: "Deep Mode", desc: "Full learning flow. Take your time, go deeper.", icon: "📚" },
                ].map((m, i) => (
                  <motion.button
                    key={m.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 + 0.1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setMode(m.id)}
                    className={cn(
                      "w-full p-5 rounded-xl border text-left transition-colors duration-200",
                      mode === m.id
                        ? "border-primary bg-primary/5"
                        : "border-border bg-card hover:border-muted-foreground/20"
                    )}
                  >
                    <p className="text-subheading font-semibold text-foreground mb-1">{m.title}</p>
                    <p className="text-small text-muted-foreground">{m.desc}</p>
                  </motion.button>
                ))}
              </div>
              <BlitzButton fullWidth size="lg" onClick={finish}>
                Let's Blitz <ArrowRight size={18} strokeWidth={1.5} className="inline ml-2" />
              </BlitzButton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
