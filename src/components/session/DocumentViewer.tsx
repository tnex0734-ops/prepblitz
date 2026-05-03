import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, FileText, Image as ImageIcon, FileType, Upload, Loader2 } from "lucide-react";
import PDFViewer from "./PDFViewer";

export interface DocTab {
  id: string;
  name: string;
  type: "pdf" | "docx" | "image" | "text";
  url: string;
  content?: string; // extracted text or raw text body
  loading?: boolean;
}

interface DocumentViewerProps {
  tabs: DocTab[];
  activeTabId: string | null;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  onUpload: (files: FileList) => void;
}

const ICON_MAP = {
  pdf: FileType,
  docx: FileText,
  image: ImageIcon,
  text: FileText,
};

export default function DocumentViewer({ tabs, activeTabId, onSelectTab, onCloseTab, onUpload }: DocumentViewerProps) {
  const [dragOver, setDragOver] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const active = tabs.find(t => t.id === activeTabId);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) onUpload(e.dataTransfer.files);
  };

  if (tabs.length === 0) {
    return (
      <div className="flex flex-col h-full bg-background">
        <div className="h-10 border-b border-border flex items-center px-3 text-[11px] text-muted-foreground uppercase tracking-wider">
          Documents
        </div>
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInput.current?.click()}
          className={`flex-1 m-4 flex flex-col items-center justify-center gap-3 border-2 border-dashed rounded-2xl cursor-pointer transition-colors ${dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
        >
          <Upload size={32} strokeWidth={1.5} className="text-muted-foreground" />
          <div className="text-center">
            <p className="text-small font-medium text-foreground">Drop files here or click to upload</p>
            <p className="text-[11px] text-muted-foreground mt-1">PDF, DOCX, TXT, PNG, JPG</p>
          </div>
          <input
            ref={fileInput}
            type="file"
            multiple
            accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg"
            className="hidden"
            onChange={(e) => e.target.files && onUpload(e.target.files)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Tab bar */}
      <div className="flex items-end h-10 border-b border-border bg-card overflow-x-auto scrollbar-hide shrink-0">
        <AnimatePresence initial={false}>
          {tabs.map((tab) => {
            const Icon = ICON_MAP[tab.type];
            const isActive = tab.id === activeTabId;
            const truncated = tab.name.length > 14 ? tab.name.slice(0, 12) + "…" : tab.name;
            return (
              <motion.div
                key={tab.id}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                onClick={() => onSelectTab(tab.id)}
                className={`group relative flex items-center gap-2 px-3 h-9 mt-1 rounded-t-lg cursor-pointer min-w-[120px] max-w-[180px] border-t border-l border-r transition-colors ${
                  isActive
                    ? "bg-background border-border text-foreground"
                    : "bg-transparent border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`}
              >
                {tab.loading ? (
                  <Loader2 size={12} strokeWidth={1.5} className="animate-spin shrink-0" />
                ) : (
                  <Icon size={12} strokeWidth={1.5} className="shrink-0" />
                )}
                <span className="text-[11px] font-medium truncate flex-1">{truncated}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); onCloseTab(tab.id); }}
                  className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-secondary transition-all shrink-0"
                  aria-label="Close tab"
                >
                  <X size={11} strokeWidth={1.5} />
                </button>
                {isActive && (
                  <motion.div
                    layoutId="active-tab-underline"
                    className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-primary"
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
        <button
          onClick={() => fileInput.current?.click()}
          className="ml-2 mt-1 mb-1 p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors shrink-0"
          aria-label="Add file"
        >
          <Plus size={14} strokeWidth={1.5} />
        </button>
        <input
          ref={fileInput}
          type="file"
          multiple
          accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg"
          className="hidden"
          onChange={(e) => e.target.files && onUpload(e.target.files)}
        />
      </div>

      {/* Active tab content */}
      <div className="flex-1 overflow-auto">
        {active && <DocContent tab={active} />}
      </div>
    </div>
  );
}

function DocContent({ tab }: { tab: DocTab }) {
  if (tab.loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-2 text-muted-foreground">
        <Loader2 size={24} strokeWidth={1.5} className="animate-spin" />
        <p className="text-small">Extracting text…</p>
      </div>
    );
  }

  if (tab.type === "image") {
    return (
      <div className="p-4 flex items-center justify-center">
        <img src={tab.url} alt={tab.name} className="max-w-full max-h-full rounded-lg shadow-lg" />
      </div>
    );
  }

  if (tab.type === "pdf") {
    // Use #toolbar=1&view=FitH to encourage inline rendering across browsers
    const pdfSrc = `${tab.url}${tab.url.includes("#") ? "&" : "#"}toolbar=1&view=FitH`;
    return (
      <div className="h-full flex flex-col bg-neutral-900">
        <object data={pdfSrc} type="application/pdf" className="flex-1 w-full">
          <embed src={pdfSrc} type="application/pdf" className="w-full h-full" />
          <div className="p-6 text-center text-small text-muted-foreground">
            Can't preview this PDF inline.{" "}
            <a href={tab.url} target="_blank" rel="noreferrer" className="text-primary underline">
              Open in new tab
            </a>
          </div>
        </object>
        {tab.content && (
          <details className="border-t border-border bg-card max-h-40 overflow-auto">
            <summary className="px-3 py-2 text-[11px] uppercase tracking-wider text-muted-foreground cursor-pointer">
              Extracted text
            </summary>
            <pre className="px-3 pb-3 text-[11px] text-foreground whitespace-pre-wrap font-mono">{tab.content}</pre>
          </details>
        )}
      </div>
    );
  }

  // docx + text
  return (
    <div className="p-5 max-w-3xl mx-auto">
      <h2 className="text-body font-semibold text-foreground mb-3">{tab.name}</h2>
      <pre className="text-small text-foreground whitespace-pre-wrap font-sans leading-relaxed">
        {tab.content || "No content extracted yet."}
      </pre>
    </div>
  );
}
