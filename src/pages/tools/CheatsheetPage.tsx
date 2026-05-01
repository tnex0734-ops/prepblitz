import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { ClipboardList, ArrowLeft, Sparkles, Download, RefreshCcw, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import ActiveSessionBanner from "@/components/ActiveSessionBanner";
import BlitzButton from "@/components/BlitzButton";
import BlitzCard from "@/components/BlitzCard";
import CheatsheetMarkdown from "@/components/CheatsheetMarkdown";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const CHEATSHEET_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/cheatsheet`;

export default function CheatsheetPage() {
  const [topic, setTopic] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);

  const generate = async () => {
    if (!topic.trim() || loading) return;
    setLoading(true);
    setContent("");
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const resp = await fetch(CHEATSHEET_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ topic: topic.trim() }),
      });
      if (!resp.ok || !resp.body) {
        toast({ title: "Generation failed", description: "Please try again.", variant: "destructive" });
        setLoading(false);
        return;
      }
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let acc = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf("\n")) !== -1) {
          let line = buf.slice(0, nl);
          buf = buf.slice(nl + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const j = line.slice(6).trim();
          if (j === "[DONE]") break;
          try {
            const p = JSON.parse(j);
            const c = p.choices?.[0]?.delta?.content;
            if (c) {
              acc += c;
              setContent(acc);
            }
          } catch {
            buf = line + "\n" + buf;
            break;
          }
        }
      }
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
    setLoading(false);
  };

  const downloadPDF = async () => {
    if (!sheetRef.current || downloading) return;
    setDownloading(true);
    try {
      // Wait a tick for any pending renders
      await new Promise((r) => setTimeout(r, 200));
      const canvas = await html2canvas(sheetRef.current, {
        backgroundColor: "#0D0D0D",
        scale: 2,
        useCORS: true,
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "px", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const imgW = pageW - 40;
      const imgH = (canvas.height * imgW) / canvas.width;
      let heightLeft = imgH;
      let position = 20;
      pdf.addImage(imgData, "PNG", 20, position, imgW, imgH);
      heightLeft -= pageH - 40;
      while (heightLeft > 0) {
        pdf.addPage();
        position = 20 - (imgH - heightLeft);
        pdf.addImage(imgData, "PNG", 20, position, imgW, imgH);
        heightLeft -= pageH - 40;
      }
      pdf.save(`${topic.slice(0, 40) || "cheatsheet"}.pdf`);
    } catch (e: any) {
      toast({ title: "PDF failed", description: e.message, variant: "destructive" });
    }
    setDownloading(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <ActiveSessionBanner toolName="Cheatsheet" />
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Link to="/tools" className="inline-flex items-center gap-1.5 text-small text-muted-foreground hover:text-foreground transition-colors mb-4">
          <ArrowLeft size={16} strokeWidth={1.5} /> Back to Tools
        </Link>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <ClipboardList size={20} strokeWidth={1.5} className="text-primary" />
          </div>
          <h1 className="text-display-m text-foreground">Cheatsheet Generator</h1>
        </div>
        <p className="text-body text-muted-foreground">Dense, exam-ready cheatsheets with diagrams. Streams live.</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <BlitzCard>
          <h3 className="text-heading font-semibold text-foreground mb-4">Choose a Topic</h3>
          <p className="text-small text-muted-foreground mb-4">Pick a specific chapter or topic for best results.</p>
          <div className="flex gap-3">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && generate()}
              placeholder="e.g. Alkenes Reactions, Integration Formulas..."
              className="flex-1 bg-secondary border border-border rounded-lg px-4 py-3 text-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
              disabled={loading}
            />
            <BlitzButton onClick={generate} disabled={loading || !topic.trim()}>
              {loading ? <Loader2 size={16} strokeWidth={1.5} className="animate-spin" /> : <Sparkles size={16} strokeWidth={1.5} />}
              {loading ? "Generating..." : "Generate"}
            </BlitzButton>
          </div>
        </BlitzCard>
      </motion.div>

      {(content || loading) && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <BlitzCard hoverable={false}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-heading font-semibold text-foreground">Preview</h3>
              <div className="flex gap-2">
                <BlitzButton size="sm" variant="ghost" onClick={generate} disabled={loading}>
                  <RefreshCcw size={14} strokeWidth={1.5} /> Regenerate
                </BlitzButton>
                <BlitzButton size="sm" onClick={downloadPDF} disabled={loading || downloading || !content}>
                  {downloading ? <Loader2 size={14} strokeWidth={1.5} className="animate-spin" /> : <Download size={14} strokeWidth={1.5} />}
                  PDF
                </BlitzButton>
              </div>
            </div>
            <div ref={sheetRef} className="bg-card p-6 rounded-lg border border-border min-h-[200px]">
              {content ? (
                <CheatsheetMarkdown content={content} />
              ) : (
                <div className="flex items-center justify-center py-12 text-muted-foreground text-small">
                  <Loader2 size={18} strokeWidth={1.5} className="animate-spin mr-2" /> Thinking...
                </div>
              )}
            </div>
          </BlitzCard>
        </motion.div>
      )}
    </div>
  );
}
