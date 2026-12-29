import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Check, X, RotateCcw } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import ToolWorkspace from "@/components/tools/ToolWorkspace";
import ToolInput from "@/components/tools/ToolInput";
import { cn } from "@/lib/utils";
import { generateToolWithFallback } from "@/lib/demoAi";
import { demoStore } from "@/lib/demoStore";

interface Q {
  q: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export default function AdaptiveQuizPage() {
  const [source, setSource] = useState<{ text: string; name: string }>({ text: "", name: "" });
  const [questions, setQuestions] = useState<Q[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const generate = async () => {
    if (!source.text) return;
    setIsGenerating(true);
    setQuestions([]);
    setIdx(0);
    setScore(0);
    setSelected(null);
    setDone(false);
    try {
      const isTopic = source.name === "topic";
      const raw = await generateToolWithFallback("quiz", {
        content: isTopic ? "" : source.text,
        topic: isTopic ? source.text : undefined,
      });
      const m = raw.match(/\{[\s\S]*\}/);
      if (!m) throw new Error("Bad response");
      const parsed = JSON.parse(m[0]);
      const qs: Q[] = parsed.questions || [];
      if (!qs.length) throw new Error("No questions");
      setQuestions(qs);
    } catch (e: unknown) {
      toast({ title: "Generation failed", description: e instanceof Error ? e.message : "Try again", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  const pick = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    if (i === questions[idx].correctIndex) setScore((s) => s + 1);
  };

  const next = () => {
    if (idx + 1 >= questions.length) {
      setDone(true);
      demoStore.awardXp(score * 10, questions.length, 3);
    } else {
      setIdx((i) => i + 1);
      setSelected(null);
    }
  };

  const reset = () => {
    setQuestions([]);
    setIdx(0);
    setSelected(null);
    setScore(0);
    setDone(false);
  };

  const status: "idle" | "generating" | "complete" = isGenerating ? "generating" : done || questions.length ? "complete" : "idle";

  return (
    <ToolWorkspace icon={Brain} name="Adaptive Quiz" description="MCQs with instant feedback and explanations." status={status}>
      {!questions.length && (
        <ToolInput
          onReady={(text, name) => setSource({ text, name })}
          onGenerate={generate}
          isGenerating={isGenerating}
          hasOutput={false}
          generateLabel="Start Quiz"
        />
      )}

      {isGenerating && <div className="h-64 rounded-2xl bg-muted animate-pulse" />}

      {!isGenerating && questions.length > 0 && !done && (
        <motion.div key={idx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="max-w-xl mx-auto">
          <div className="h-1 bg-muted rounded-full overflow-hidden mb-5">
            <motion.div className="h-full bg-primary" initial={{ width: 0 }} animate={{ width: `${(idx / questions.length) * 100}%` }} />
          </div>
          <div className="rounded-2xl border border-primary/10 bg-card p-6 md:p-7">
            <p className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground mb-2">
              Question {idx + 1} / {questions.length}
            </p>
            <h2 className="text-[17px] font-semibold text-foreground mb-5 leading-snug">{questions[idx].q}</h2>
            <div className="space-y-2.5">
              {questions[idx].options.map((opt, i) => {
                const isCorrect = i === questions[idx].correctIndex;
                const isSelected = selected === i;
                return (
                  <button
                    key={i}
                    onClick={() => pick(i)}
                    disabled={selected !== null}
                    className={cn(
                      "w-full text-left px-4 py-3 rounded-xl border text-small transition-all flex items-center justify-between gap-3",
                      selected === null && "border-border hover:border-primary/40 hover:bg-primary/5 text-foreground",
                      selected !== null && isCorrect && "border-emerald-500 bg-emerald-500/10 text-foreground",
                      selected !== null && isSelected && !isCorrect && "border-destructive bg-destructive/10 text-foreground",
                      selected !== null && !isCorrect && !isSelected && "border-border opacity-50"
                    )}
                  >
                    <span>{opt}</span>
                    {selected !== null && isCorrect && <Check size={16} strokeWidth={2} className="text-emerald-500" />}
                    {selected !== null && isSelected && !isCorrect && <X size={16} strokeWidth={2} className="text-destructive" />}
                  </button>
                );
              })}
            </div>
            <AnimatePresence>
              {selected !== null && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 text-[12.5px] italic text-muted-foreground leading-relaxed">
                  {questions[idx].explanation}
                </motion.div>
              )}
            </AnimatePresence>
            {selected !== null && (
              <button onClick={next} className="mt-5 w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-small hover:brightness-110">
                {idx + 1 >= questions.length ? "See Score" : "Next →"}
              </button>
            )}
          </div>
        </motion.div>
      )}

      {done && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-10 rounded-2xl border border-primary/10 bg-card">
          <p className="text-[11px] uppercase tracking-[0.12em] text-primary font-bold mb-2">Quiz complete</p>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
            className="text-[64px] font-display font-black text-foreground leading-none"
          >
            {score}
            <span className="text-muted-foreground text-[32px]">/{questions.length}</span>
          </motion.div>
          <p className="text-small text-muted-foreground mt-3">+{score * 10} XP earned</p>
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-xl border border-primary/30 hover:bg-primary/10 text-primary font-semibold text-small"
          >
            <RotateCcw size={14} strokeWidth={1.5} /> New Quiz
          </button>
        </motion.div>
      )}
    </ToolWorkspace>
  );
}
