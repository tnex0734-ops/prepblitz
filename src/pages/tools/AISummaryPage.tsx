import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, ArrowLeft, Sparkles, Loader2, Copy, Volume2, Square } from "lucide-react";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import ActiveSessionBanner from "@/components/ActiveSessionBanner";
import BlitzButton from "@/components/BlitzButton";
import BlitzCard from "@/components/BlitzCard";
import UploadZone from "@/components/UploadZone";

async function extractText(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext === "txt" || ext === "md") return file.text();
  if (ext === "docx") {
    const mammoth = await import("mammoth");
    const buf = await file.arrayBuffer();
    const r = await mammoth.extractRawText({ arrayBuffer: buf });
    return r.value;
  }
  if (ext === "pdf") {
    const { pdfjs } = await import("react-pdf");
    const buf = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: buf }).promise;
    let text = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const tc = await page.getTextContent();
      text += tc.items.map((it: any) => it.str).join(" ") + "\n\n";
    }
    return text;
  }
  return "";
}

export default function AISummaryPage() {
  const [file, setFile] = useState<File | null>(null);
  const [topic, setTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [output, setOutput] = useState<string>("");
  const [speaking, setSpeaking] = useState(false);

  const generate = async () => {
    if (!file && !topic.trim()) {
      toast({ title: "Add a file or topic first", variant: "destructive" });
      return;
    }
    setIsGenerating(true);
    setOutput("");
    try {
      let content = "";
      if (file) {
        content = await extractText(file);
        if (!content) {
          toast({ title: "Couldn't read this file", description: "Try a PDF, DOCX, or TXT.", variant: "destructive" });
          setIsGenerating(false);
          return;
        }
      }
      const { data, error } = await supabase.functions.invoke("tool-generate", {
        body: { tool: "summary", content, topic: topic.trim() || undefined },
      });
      if (error) throw error;
      setOutput((data as any)?.output || "");
    } catch (e: any) {
      toast({ title: "Generation failed", description: e.message, variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(output);
    toast({ title: "Copied to clipboard" });
  };

  const toggleSpeak = () => {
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

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <ActiveSessionBanner toolName="AI Summary" />
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Link to="/tools" className="inline-flex items-center gap-1.5 text-small text-muted-foreground hover:text-foreground transition-colors mb-4">
          <ArrowLeft size={16} strokeWidth={1.5} /> Back to Tools
        </Link>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <FileText size={20} strokeWidth={1.5} className="text-primary" />
          </div>
          <h1 className="text-display-m text-foreground">AI Summary</h1>
        </div>
        <p className="text-body text-muted-foreground">Upload a document or enter a topic to generate a concise summary right here.</p>
      </motion.div>

      <BlitzCard>
        <h3 className="text-heading font-semibold text-foreground mb-4">Upload Content</h3>
        {file ? (
          <div className="flex items-center justify-between bg-secondary rounded-lg px-4 py-3">
            <span className="text-small text-foreground truncate">{file.name}</span>
            <button onClick={() => setFile(null)} className="text-small text-muted-foreground hover:text-foreground">Remove</button>
          </div>
        ) : (
          <UploadZone onFileSelect={(f) => setFile(f)} onFilesSelect={(fs) => setFile(fs[0])} />
        )}
      </BlitzCard>

      <BlitzCard>
        <h3 className="text-heading font-semibold text-foreground mb-4">Or Enter a Topic</h3>
        <div className="flex gap-3">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Photosynthesis, Wave Optics, Thermodynamics..."
            className="flex-1 bg-secondary border border-border rounded-lg px-4 py-3 text-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
          />
          <BlitzButton onClick={generate} disabled={isGenerating}>
            {isGenerating ? <Loader2 size={16} strokeWidth={1.5} className="animate-spin" /> : <Sparkles size={16} strokeWidth={1.5} />}
            {isGenerating ? "Generating…" : "Generate Summary"}
          </BlitzButton>
        </div>
      </BlitzCard>

      {(output || isGenerating) && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <BlitzCard>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-heading font-semibold text-foreground">Summary</h3>
              {output && !isGenerating && (
                <div className="flex gap-2">
                  <button onClick={copy} className="inline-flex items-center gap-1.5 text-[12px] px-3 py-1.5 rounded-md bg-secondary hover:bg-secondary/80 text-foreground">
                    <Copy size={14} strokeWidth={1.5} /> Copy
                  </button>
                  <button onClick={toggleSpeak} className="inline-flex items-center gap-1.5 text-[12px] px-3 py-1.5 rounded-md bg-secondary hover:bg-secondary/80 text-foreground">
                    {speaking ? <Square size={14} strokeWidth={1.5} /> : <Volume2 size={14} strokeWidth={1.5} />}
                    {speaking ? "Stop" : "Listen"}
                  </button>
                </div>
              )}
            </div>
            {isGenerating ? (
              <div className="flex items-center gap-2 text-muted-foreground py-8 justify-center">
                <Loader2 size={18} strokeWidth={1.5} className="animate-spin" />
                <span className="text-small">Generating your summary…</span>
              </div>
            ) : (
              <div className="prose prose-invert max-w-none text-body text-foreground">
                <ReactMarkdown>{output}</ReactMarkdown>
              </div>
            )}
          </BlitzCard>
        </motion.div>
      )}
    </div>
  );
}
