import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, X, Loader2, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { extractText } from "@/lib/extractText";
import { toast } from "@/hooks/use-toast";
import { useActiveSession } from "@/contexts/SessionContext";
import { cn } from "@/lib/utils";

interface ToolInputProps {
  onReady: (text: string, source: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  hasOutput: boolean;
  generateLabel?: string;
  topicPlaceholder?: string;
}

export default function ToolInput({
  onReady,
  onGenerate,
  isGenerating,
  hasOutput,
  generateLabel = "Generate",
  topicPlaceholder = "Or paste a topic / your own notes…",
}: ToolInputProps) {
  const { active } = useActiveSession();
  const [file, setFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extracted, setExtracted] = useState("");
  const [topic, setTopic] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-collapse when generating output
  useEffect(() => {
    if (hasOutput && !extracting && !isGenerating) setCollapsed(true);
  }, [hasOutput, extracting, isGenerating]);

  const handleFile = async (f: File) => {
    setFile(f);
    setExtracting(true);
    const text = await extractText(f);
    setExtracting(false);
    if (!text) {
      toast({ title: "Couldn't read this file", description: "Try a PDF, DOCX, or TXT.", variant: "destructive" });
      setFile(null);
      return;
    }
    setExtracted(text);
    onReady(text, f.name);
  };

  const handleTopicChange = (v: string) => {
    setTopic(v);
    onReady(v.trim(), v.trim() ? "topic" : "");
  };

  const sourceLabel = file ? file.name : topic ? `Topic: ${topic.slice(0, 50)}` : "No source yet";
  const ready = (file && extracted) || topic.trim().length > 0;

  return (
    <div className="rounded-2xl border border-border bg-card/50 backdrop-blur-sm overflow-hidden">
      {/* Collapsed bar */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-secondary/30 transition-colors"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <FileText size={15} strokeWidth={1.5} className="text-primary shrink-0" />
          <span className="text-[13px] text-foreground truncate font-medium">{sourceLabel}</span>
          {active?.subjectName && !file && !topic && (
            <button
              onClick={(e) => { e.stopPropagation(); handleTopicChange(active.subjectName!); }}
              className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors"
            >
              Use “{active.subjectName}”
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[11px] text-muted-foreground">{collapsed ? "Change source" : "Hide"}</span>
          {collapsed ? <ChevronDown size={14} strokeWidth={1.5} /> : <ChevronUp size={14} strokeWidth={1.5} />}
        </div>
      </button>

      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-5 pt-0 space-y-4 border-t border-border">
              {/* File drop */}
              {file ? (
                <div className="flex items-center justify-between bg-secondary rounded-xl px-4 py-3">
                  <div className="flex items-center gap-2 min-w-0">
                    {extracting ? (
                      <Loader2 size={16} strokeWidth={1.5} className="text-primary animate-spin shrink-0" />
                    ) : (
                      <FileText size={16} strokeWidth={1.5} className="text-primary shrink-0" />
                    )}
                    <span className="text-small text-foreground truncate">{file.name}</span>
                    {extracting && <span className="text-[11px] text-muted-foreground">Extracting…</span>}
                    {!extracting && extracted && (
                      <span className="text-[11px] text-emerald-500">{extracted.length.toLocaleString()} chars</span>
                    )}
                  </div>
                  <button
                    onClick={() => { setFile(null); setExtracted(""); onReady(topic.trim(), topic.trim() ? "topic" : ""); }}
                    className="text-muted-foreground hover:text-foreground p-1"
                  >
                    <X size={14} strokeWidth={1.5} />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => inputRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault(); setDragOver(false);
                    const f = e.dataTransfer.files?.[0]; if (f) handleFile(f);
                  }}
                  className={cn(
                    "border-2 border-dashed rounded-xl p-7 text-center cursor-pointer transition-colors",
                    dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/40 hover:bg-primary/[0.02]"
                  )}
                >
                  <input
                    ref={inputRef}
                    type="file"
                    accept=".pdf,.docx,.txt,.md"
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
                    className="hidden"
                  />
                  <Upload size={26} strokeWidth={1.5} className="text-primary mx-auto mb-2" />
                  <p className="text-small font-semibold text-foreground">Drop PDF, DOCX, or TXT</p>
                  <p className="text-[11px] text-muted-foreground mt-1">or click to browse</p>
                </div>
              )}

              {/* Topic */}
              <div className="relative">
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => handleTopicChange(e.target.value)}
                  placeholder={topicPlaceholder}
                  className="w-full bg-secondary/60 border border-border rounded-xl px-4 py-3 text-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Generate button row */}
      <div className="flex items-center justify-between gap-3 px-5 py-3 border-t border-border bg-background/40">
        <span className="text-[11px] text-muted-foreground uppercase tracking-wider">
          {ready ? "Ready" : "Add a source"}
        </span>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={onGenerate}
          disabled={!ready || isGenerating || extracting}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-small disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 transition-all"
        >
          {isGenerating ? <Loader2 size={15} strokeWidth={1.5} className="animate-spin" /> : <Sparkles size={15} strokeWidth={1.5} />}
          {isGenerating ? "Generating…" : generateLabel}
        </motion.button>
      </div>
    </div>
  );
}
