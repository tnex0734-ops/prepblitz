import { useEffect, useRef, useState } from "react";
import { Document, Page } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { Loader2, AlertCircle, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface PDFViewerProps {
  fileUrl: string;
  fileName?: string;
  targetPage?: number | null;
  jumpToast?: { page: number; keyword: string; nonce: number } | null;
}

export default function PDFViewer({ fileUrl, fileName, targetPage, jumpToast }: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const [width, setWidth] = useState<number>(800);
  const containerRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const [toastVisible, setToastVisible] = useState(false);

  useEffect(() => {
    setError(false);
    setNumPages(null);
    pageRefs.current = {};
  }, [fileUrl]);

  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w) setWidth(Math.max(320, Math.floor(w - 32)));
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  // Scroll to target page when requested (re-trigger via toast nonce)
  useEffect(() => {
    if (!targetPage || !numPages) return;
    const tryScroll = (attempt = 0) => {
      const el = pageRefs.current[targetPage];
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (attempt < 10) {
        setTimeout(() => tryScroll(attempt + 1), 150);
      }
    };
    tryScroll();
  }, [targetPage, numPages, jumpToast?.nonce]);

  // Toast lifecycle
  useEffect(() => {
    if (!jumpToast) return;
    setToastVisible(true);
    const t = setTimeout(() => setToastVisible(false), 2500);
    return () => clearTimeout(t);
  }, [jumpToast?.nonce]);

  if (!fileUrl) {
    return (
      <div className="flex items-center justify-center h-full text-small text-muted-foreground">
        No file to display
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative h-full overflow-y-auto bg-neutral-900 px-4 py-4">
      <AnimatePresence>
        {toastVisible && jumpToast && (
          <motion.div
            key={jumpToast.nonce}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute top-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px]"
            style={{
              background: "rgba(225,29,72,0.12)",
              border: "1px solid rgba(225,29,72,0.2)",
              color: "rgba(255,255,255,0.85)",
            }}
          >
            <ArrowUpRight size={12} strokeWidth={1.5} />
            Jumped to page {jumpToast.page} · {jumpToast.keyword}
          </motion.div>
        )}
      </AnimatePresence>

      {error ? (
        <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground">
          <AlertCircle size={28} strokeWidth={1.5} className="text-primary" />
          <p className="text-small">Could not load PDF preview.</p>
          <div className="flex gap-2">
            <button
              onClick={() => setError(false)}
              className="text-[11px] px-3 py-1.5 rounded-md bg-secondary hover:bg-secondary/80 text-foreground"
            >
              Retry
            </button>
            <a
              href={fileUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[11px] px-3 py-1.5 rounded-md bg-primary text-primary-foreground"
            >
              Open in new tab
            </a>
          </div>
        </div>
      ) : (
        <Document
          file={fileUrl}
          onLoadSuccess={({ numPages }) => setNumPages(numPages)}
          onLoadError={(e) => { console.error("PDF load error", e); setError(true); }}
          loading={
            <div className="flex items-center justify-center h-64 gap-2 text-muted-foreground">
              <Loader2 size={20} strokeWidth={1.5} className="animate-spin" />
              <span className="text-small">Loading {fileName || "PDF"}…</span>
            </div>
          }
          className="flex flex-col items-center gap-4"
        >
          {numPages &&
            Array.from({ length: numPages }, (_, i) => {
              const pageNum = i + 1;
              return (
                <div
                  key={pageNum}
                  ref={(el) => { pageRefs.current[pageNum] = el; }}
                  className="shadow-lg rounded overflow-hidden bg-white"
                >
                  <Page
                    pageNumber={pageNum}
                    width={width}
                    renderTextLayer
                    renderAnnotationLayer={false}
                  />
                </div>
              );
            })}
        </Document>
      )}
    </div>
  );
}
