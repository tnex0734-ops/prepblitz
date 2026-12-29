import { useState } from "react";
import { motion } from "framer-motion";
import { Mic, Volume2, Loader2, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import ToolWorkspace from "@/components/tools/ToolWorkspace";
import BlitzButton from "@/components/BlitzButton";
import VoiceOverlay from "@/components/session/VoiceOverlay";
import { toast } from "@/hooks/use-toast";
import { streamChatWithFallback } from "@/lib/demoAi";
import { useActiveSession } from "@/contexts/SessionContext";
import { demoStore } from "@/lib/demoStore";

const SAMPLE_PROMPTS = [
  "Explain quantum tunneling simply",
  "How much ATP comes from glycolysis?",
  "What does the Spectral Theorem guarantee?",
];

export default function VoiceAssistantPage() {
  const { active } = useActiveSession();
  const [open, setOpen] = useState(false);
  const [lastQuery, setLastQuery] = useState<string>("");
  const [answer, setAnswer] = useState<string>("");
  const [answering, setAnswering] = useState(false);

  const handleQuery = async (text: string) => {
    setLastQuery(text);
    setAnswer("");
    setAnswering(true);
    toast({ title: "Captured", description: text });

    const docContext = active
      ? demoStore
          .getState()
          .uploads.filter((u) => u.session_id === active.sessionId && u.extracted_text)
          .map((u) => u.extracted_text)
          .join("\n\n")
      : "";

    let full = "";
    await streamChatWithFallback(
      [{ role: "user", content: text }],
      "fast",
      (chunk) => {
        full += chunk;
        setAnswer(full);
      },
      docContext
    );
    setAnswering(false);
    demoStore.awardXp(10, 1, 1);

    if ("speechSynthesis" in window && full) {
      try {
        window.speechSynthesis.cancel();
        const plain = full.replace(/[#*`>_-]/g, " ");
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(plain.slice(0, 400)));
      } catch {
        // Ignore browser TTS errors
      }
    }
  };

  const status = answering ? "generating" : answer || lastQuery ? "complete" : "idle";

  return (
    <ToolWorkspace icon={Mic} name="Voice Assistant" description="Ask questions with your voice and get instant answers." status={status}>
      <div className="rounded-2xl border border-primary/10 bg-card p-8 flex flex-col items-center">
        <motion.button
          className="w-24 h-24 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mb-5"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setOpen(true)}
        >
          <Mic size={36} strokeWidth={1.5} className="text-primary" />
        </motion.button>
        <h3 className="text-[16px] font-display font-bold text-foreground mb-1.5">Tap to Speak</h3>
        <p className="text-[12.5px] text-muted-foreground text-center max-w-sm leading-relaxed">
          Press the microphone and ask anything about your study material.
        </p>
        <BlitzButton className="mt-5" size="lg" onClick={() => setOpen(true)}>
          <Mic size={16} strokeWidth={1.5} /> Start Listening
        </BlitzButton>

        {/* Quick demo voice prompts */}
        <div className="mt-6 flex flex-wrap justify-center gap-2 max-w-lg">
          {SAMPLE_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleQuery(p)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-secondary/50 text-[11px] text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors"
            >
              <Sparkles size={11} strokeWidth={1.5} className="text-primary" />
              {p}
            </button>
          ))}
        </div>

        {lastQuery && (
          <div className="mt-7 w-full max-w-xl space-y-3">
            <div className="p-4 rounded-xl bg-secondary border border-border">
              <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground mb-1.5">Question</p>
              <p className="text-body text-foreground">{lastQuery}</p>
            </div>
            {(answering || answer) && (
              <div className="p-5 rounded-xl bg-card border border-primary/20 chat-prose">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] uppercase tracking-[0.12em] text-primary font-semibold flex items-center gap-1.5">
                    {answering ? <Loader2 size={12} className="animate-spin" /> : <Volume2 size={12} />}
                    {answering ? "Thinking…" : "Spoken Answer"}
                  </span>
                </div>
                <ReactMarkdown>{answer}</ReactMarkdown>
              </div>
            )}
          </div>
        )}
      </div>

      <VoiceOverlay open={open} onClose={() => setOpen(false)} onSubmit={handleQuery} />
    </ToolWorkspace>
  );
}
