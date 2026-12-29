import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Headphones, Play, Pause, Square } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import ToolWorkspace from "@/components/tools/ToolWorkspace";
import ToolInput from "@/components/tools/ToolInput";
import { generateToolWithFallback } from "@/lib/demoAi";
import { demoStore } from "@/lib/demoStore";

const SPEEDS = [0.75, 1, 1.25, 1.5];

export default function AudiobookPage() {
  const [source, setSource] = useState<{ text: string; name: string }>({ text: "", name: "" });
  const [script, setScript] = useState("");
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [utter, setUtter] = useState<SpeechSynthesisUtterance | null>(null);

  useEffect(() => () => {
    window.speechSynthesis?.cancel();
  }, []);

  const generate = async () => {
    if (!source.text) return;
    setLoading(true);
    setScript("");
    try {
      const isTopic = source.name === "topic";
      const out = await generateToolWithFallback("script", {
        content: isTopic ? "" : source.text,
        topic: isTopic ? source.text : undefined,
      });
      setScript(out);
      demoStore.awardXp(15, 0, 2);
    } catch (e: unknown) {
      toast({ title: "Generation failed", description: e instanceof Error ? e.message : "Try again", variant: "destructive" });
    }
    setLoading(false);
  };

  const play = () => {
    if (!("speechSynthesis" in window)) {
      toast({ title: "Browser TTS unavailable", description: "Read the generated script below." });
      return;
    }
    if (paused && utter) {
      window.speechSynthesis.resume();
      setPaused(false);
      setPlaying(true);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(script);
    u.rate = speed;
    u.onend = () => {
      setPlaying(false);
      setPaused(false);
    };
    u.onerror = () => {
      setPlaying(false);
      setPaused(false);
    };
    setUtter(u);
    window.speechSynthesis.speak(u);
    setPlaying(true);
    setPaused(false);
  };
  const pause = () => {
    window.speechSynthesis.pause();
    setPaused(true);
    setPlaying(false);
  };
  const stop = () => {
    window.speechSynthesis.cancel();
    setPlaying(false);
    setPaused(false);
  };

  const status = loading ? "generating" : script ? "complete" : "idle";

  return (
    <ToolWorkspace icon={Headphones} name="Audiobook" description="AI-narrated study scripts you can listen to." status={status}>
      <ToolInput
        onReady={(text, name) => setSource({ text, name })}
        onGenerate={generate}
        isGenerating={loading}
        hasOutput={!!script}
        generateLabel="Generate Script"
      />

      {loading && <div className="h-32 rounded-2xl bg-muted animate-pulse" />}

      {script && !loading && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-primary/10 bg-card p-6 space-y-4">
          {/* Player */}
          <div className="flex items-center gap-3">
            {!playing ? (
              <button onClick={play} className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:brightness-110">
                <Play size={20} strokeWidth={2} className="ml-0.5" />
              </button>
            ) : (
              <button onClick={pause} className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:brightness-110">
                <Pause size={20} strokeWidth={2} />
              </button>
            )}
            <button onClick={stop} className="w-10 h-10 rounded-full border border-border hover:border-primary/30 flex items-center justify-center">
              <Square size={14} strokeWidth={2} />
            </button>
            <div className="flex gap-1 ml-auto">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  className={`text-[11px] px-2.5 py-1.5 rounded-lg border ${speed === s ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:text-foreground"}`}
                >
                  {s}×
                </button>
              ))}
            </div>
          </div>

          {/* Animated waveform when playing */}
          <div className="flex items-end justify-center gap-1 h-8">
            {Array.from({ length: 24 }).map((_, i) => (
              <motion.div
                key={i}
                className="w-1 bg-primary/60 rounded-full"
                animate={playing ? { height: ["20%", "100%", "30%"] } : { height: "20%" }}
                transition={{ duration: 0.8, repeat: playing ? Infinity : 0, delay: i * 0.05, ease: "easeInOut" }}
              />
            ))}
          </div>

          {/* Script */}
          <div className="max-h-72 overflow-y-auto text-[14px] leading-[1.7] text-foreground/90 border-t border-border pt-4">
            {script.split(/\n+/).map((p, i) => (
              <p key={i} className="mb-3">
                {p}
              </p>
            ))}
          </div>

          <p className="text-[11px] text-muted-foreground">Browser TTS — works offline across all demo documents.</p>
        </motion.div>
      )}
    </ToolWorkspace>
  );
}
