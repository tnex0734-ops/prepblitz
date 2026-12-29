import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, FileText, Image as ImageIcon, FileType, Upload, Loader2, Sparkles } from "lucide-react";
import PDFViewer from "./PDFViewer";
import { DEMO_DOCS, type DemoDocMeta } from "@/lib/demoData";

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
  onLoadDemoDoc?: (doc: DemoDocMeta) => void;
  pdfTargetPage?: number | null;
  pdfJumpToast?: { page: number; keyword: string; nonce: number } | null;
}

const ICON_MAP = {
  pdf: FileType,
  docx: FileText,
  image: ImageIcon,
  text: FileText,
};

export default function DocumentViewer({
  tabs,
  activeTabId,
  onSelectTab,
  onCloseTab,
  onUpload,
  onLoadDemoDoc,
  pdfTargetPage,
  pdfJumpToast,
}: DocumentViewerProps) {
  const [dragOver, setDragOver] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const active = tabs.find((t) => t.id === activeTabId);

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
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInput.current?.click()}
          className={`flex-1 m-4 flex flex-col items-center justify-center gap-3 border-2 border-dashed rounded-2xl cursor-pointer transition-colors px-4 ${dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
        >
          <Upload size={32} strokeWidth={1.5} className="text-muted-foreground" />
          <div className="text-center">
            <p className="text-small font-medium text-foreground">Drop files here or click to upload</p>
            <p className="text-[11px] text-muted-foreground mt-1">PDF, DOCX, TXT, PNG, JPG</p>
          </div>
          {onLoadDemoDoc && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-2 flex flex-wrap items-center justify-center gap-2 max-w-md"
            >
              <span className="w-full text-center text-[10px] uppercase tracking-wider text-muted-foreground">
                Or open a demo PDF
              </span>
              {DEMO_DOCS.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onLoadDemoDoc(doc)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary/25 bg-primary/10 text-primary text-[11px] font-medium hover:bg-primary/20 transition-colors"
                >
                  <Sparkles size={11} strokeWidth={1.5} />
                  {doc.shortLabel}
                </button>
              ))}
            </div>
          )}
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

  const remainingDemoDocs = onLoadDemoDoc
    ? DEMO_DOCS.filter((d) => !tabs.some((t) => t.name === d.name))
    : [];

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
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseTab(tab.id);
                  }}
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
        {remainingDemoDocs.length > 0 && onLoadDemoDoc && (
          <div className="flex items-center gap-1 ml-auto pr-2 my-1 shrink-0">
            {remainingDemoDocs.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => onLoadDemoDoc(doc)}
                className="px-2 py-1 rounded text-[10px] font-medium text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors whitespace-nowrap"
                title={`Open ${doc.name}`}
              >
                + {doc.shortLabel}
              </button>
            ))}
          </div>
        )}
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
        {active && <DocContent tab={active} pdfTargetPage={pdfTargetPage} pdfJumpToast={pdfJumpToast} />}
      </div>
    </div>
  );
}

function DocContent({
  tab,
  pdfTargetPage,
  pdfJumpToast,
}: {
  tab: DocTab;
  pdfTargetPage?: number | null;
  pdfJumpToast?: { page: number; keyword: string; nonce: number } | null;
}) {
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
    return (
      <div className="h-full flex flex-col">
        <div className="flex-1 min-h-0">
          <PDFViewer fileUrl={tab.url} fileName={tab.name} targetPage={pdfTargetPage} jumpToast={pdfJumpToast} />
        </div>
        {tab.content && (
          <details className="border-t border-border bg-card max-h-40 overflow-auto shrink-0">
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
