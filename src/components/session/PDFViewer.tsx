import { useEffect, useRef, useState } from "react";
import { Document, Page } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { Loader2, AlertCircle } from "lucide-react";

interface PDFViewerProps {
  fileUrl: string;
  fileName?: string;
}

export default function PDFViewer({ fileUrl, fileName }: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const [width, setWidth] = useState<number>(800);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setError(false);
    setNumPages(null);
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

  if (!fileUrl) {
    return (
      <div className="flex items-center justify-center h-full text-small text-muted-foreground">
        No file to display
      </div>
    );
  }

  return (
    <div ref={containerRef} className="h-full overflow-y-auto bg-neutral-900 px-4 py-4">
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
            Array.from({ length: numPages }, (_, i) => (
              <div key={i + 1} className="shadow-lg rounded overflow-hidden bg-white">
                <Page
                  pageNumber={i + 1}
                  width={width}
                  renderTextLayer
                  renderAnnotationLayer={false}
                />
              </div>
            ))}
        </Document>
      )}
    </div>
  );
}
