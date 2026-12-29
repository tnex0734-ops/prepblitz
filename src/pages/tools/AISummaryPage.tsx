import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Copy, Volume2, Square, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { toast } from "@/hooks/use-toast";
import ToolWorkspace from "@/components/tools/ToolWorkspace";
import ToolInput from "@/components/tools/ToolInput";
import { generateToolWithFallback } from "@/lib/demoAi";
import { demoStore } from "@/lib/demoStore";

export default function AISummaryPage() {
  const [source, setSource] = useState<{ text: string; name: string }>({ text: "", name: "" });
  const [isGenerating, setIsGenerating] = useState(false);
  const [output, setOutput] = useState("");
  const [speaking, setSpeaking] = useState(false);

  const generate = async () => {
    if (!source.text) {
      toast({ title: "Add a source first", variant: "destructive" });
      return;
    }
    setIsGenerating(true);
    setOutput("");
    try {
      const isTopic = source.name === "topic";
      const out = await generateToolWithFallback("summary", {
        content: isTopic ? "" : source.text,
        topic: isTopic ? source.text : undefined,
      });
      setOutput(out);
      demoStore.awardXp(15, 0, 2);
    } catch (e: unknown) {
      toast({ title: "Generation failed", description: e instanceof Error ? e.message : "Try again", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(output);
    toast({ title: "Copied" });
  };
  const toggleSpeak = () => {
    if (!("speechSynthesis" in window)) {
      toast({ title: "Speech synthesis not available in this browser" });
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(output.replace(/[#*`>_-]/g, " "));
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
    setSpeaking(true);
  };

  const status = isGenerating ? "generating" : output ? "complete" : "idle";

  return (
    <ToolWorkspace icon={FileText} name="AI Summary" description="Distill any document into key topics and takeaways." status={status}>
      <ToolInput
        onReady={(text, name) => setSource({ text, name })}
        onGenerate={generate}
        isGenerating={isGenerating}
        hasOutput={!!output}
        generateLabel="Generate Summary"
      />

      {(output || isGenerating) && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-primary/10 bg-card p-6 md:p-7"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] uppercase tracking-[0.12em] font-bold text-primary">Summary</span>
            {output && !isGenerating && (
              <div className="flex gap-1.5">
                <button
                  onClick={copy}
                  className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1.5 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 text-foreground transition-colors"
                >
                  <Copy size={12} strokeWidth={1.5} /> Copy
                </button>
                <button
                  onClick={toggleSpeak}
                  className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1.5 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 text-foreground transition-colors"
                >
                  {speaking ? <Square size={12} strokeWidth={1.5} /> : <Volume2 size={12} strokeWidth={1.5} />}
                  {speaking ? "Stop" : "Listen"}
                </button>
              </div>
            )}
          </div>
          {isGenerating ? (
            <div className="space-y-3">
              {[100, 90, 95, 70, 88].map((w, i) => (
                <div key={i} className="h-3 bg-muted rounded animate-pulse" style={{ width: `${w}%` }} />
              ))}
              <div className="flex items-center gap-2 text-muted-foreground pt-2">
                <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />
                <span className="text-[12px]">Generating your summary…</span>
              </div>
            </div>
          ) : (
            <div className="prose dark:prose-invert max-w-none text-[15px] leading-[1.7] text-foreground prose-headings:text-primary prose-headings:text-[13px] prose-headings:uppercase prose-headings:tracking-[0.08em] prose-headings:font-bold prose-strong:text-primary">
              <ReactMarkdown>{output}</ReactMarkdown>
            </div>
          )}
        </motion.div>
      )}
    </ToolWorkspace>
  );
}
