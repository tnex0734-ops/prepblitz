import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { ClipboardList, Download, Copy, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import ToolWorkspace from "@/components/tools/ToolWorkspace";
import ToolInput from "@/components/tools/ToolInput";
import CheatsheetMarkdown from "@/components/CheatsheetMarkdown";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { generateToolWithFallback } from "@/lib/demoAi";
import { demoStore } from "@/lib/demoStore";

export default function CheatsheetPage() {
  const [source, setSource] = useState<{ text: string; name: string }>({ text: "", name: "" });
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);

  const generate = async () => {
    if (!source.text) return;
    setLoading(true);
    setContent("");
    try {
      const isTopic = source.name === "topic";
      const out = await generateToolWithFallback("cheatsheet", {
        content: isTopic ? "" : source.text,
        topic: isTopic ? source.text : undefined,
      });
      setContent(out);
      demoStore.awardXp(20, 0, 2);
    } catch (e: unknown) {
      toast({ title: "Generation failed", description: e instanceof Error ? e.message : "Try again", variant: "destructive" });
    }
    setLoading(false);
  };

  const downloadPDF = async () => {
    if (!sheetRef.current || downloading) return;
    setDownloading(true);
    try {
      const isDark = document.documentElement.classList.contains("dark");
      const canvas = await html2canvas(sheetRef.current, {
        backgroundColor: isDark ? "#0F0A0C" : "#FAF8F6",
        scale: 2,
        useCORS: true,
      });
      const pdf = new jsPDF({ orientation: "portrait", unit: "px", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const imgW = pageW - 40;
      const imgH = (canvas.height * imgW) / canvas.width;
      let heightLeft = imgH;
      let position = 20;
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", 20, position, imgW, imgH);
      heightLeft -= pageH - 40;
      while (heightLeft > 0) {
        pdf.addPage();
        position = 20 - (imgH - heightLeft);
        pdf.addImage(canvas.toDataURL("image/png"), "PNG", 20, position, imgW, imgH);
        heightLeft -= pageH - 40;
      }
      pdf.save("cheatsheet.pdf");
    } catch (e: unknown) {
      toast({ title: "PDF failed", description: e instanceof Error ? e.message : "Could not export PDF", variant: "destructive" });
    }
    setDownloading(false);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(content);
    toast({ title: "Copied" });
  };

  const status = loading ? "generating" : content ? "complete" : "idle";

  return (
    <ToolWorkspace icon={ClipboardList} name="Cheatsheet" description="Dense, scannable markdown reference." status={status}>
      <ToolInput
        onReady={(text, name) => setSource({ text, name })}
        onGenerate={generate}
        isGenerating={loading}
        hasOutput={!!content}
        generateLabel="Generate Cheatsheet"
      />

      {(loading || content) && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-primary/10 bg-card p-6 md:p-7"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] uppercase tracking-[0.12em] font-bold text-primary">Cheatsheet</span>
            {content && !loading && (
              <div className="flex gap-1.5">
                <button
                  onClick={copy}
                  className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1.5 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 transition-colors"
                >
                  <Copy size={12} strokeWidth={1.5} /> Copy
                </button>
                <button
                  onClick={downloadPDF}
                  disabled={downloading}
                  className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1.5 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 transition-colors"
                >
                  {downloading ? <Loader2 size={12} className="animate-spin" /> : <Download size={12} strokeWidth={1.5} />} PDF
                </button>
              </div>
            )}
          </div>
          {loading && !content ? (
            <div className="space-y-3">
              {[100, 70, 95, 60, 85, 90].map((w, i) => (
                <div key={i} className="h-3 bg-muted rounded animate-pulse" style={{ width: `${w}%` }} />
              ))}
            </div>
          ) : (
            <div ref={sheetRef}>
              <CheatsheetMarkdown content={content} />
            </div>
          )}
        </motion.div>
      )}
    </ToolWorkspace>
  );
}
