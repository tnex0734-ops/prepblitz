import { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Copy, Check, X, GitFork, Eye } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import SessionTimer from "@/components/SessionTimer";
import PreviousChatsPanel from "@/components/session/PreviousChatsPanel";
import DocumentViewer, { DocTab } from "@/components/session/DocumentViewer";
import ChatPanel, { ChatMessage } from "@/components/session/ChatPanel";
import { toast } from "@/hooks/use-toast";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { useActiveSession } from "@/contexts/SessionContext";
import { consumePendingUploads, hasPendingUploads } from "@/lib/pendingUploads";
import { SMART_PDF_ENABLED, buildPageIndex, extractKeywords, findBestPage, type PageEntry } from "@/lib/smartPdfNav";
import { demoStore } from "@/lib/demoStore";
import { extractText } from "@/lib/extractText";
import { streamChatWithFallback } from "@/lib/demoAi";
import type { DemoDocMeta } from "@/lib/demoData";

const WELCOME: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hey! Your demo PDF is loaded on the left. Ask about **quantum tunneling**, **Schrodinger equation**, or drop your own PDF, DOCX, TXT, or image anytime.",
};

function detectType(name: string): DocTab["type"] {
  const ext = name.split(".").pop()?.toLowerCase() || "";
  if (ext === "pdf") return "pdf";
  if (ext === "docx") return "docx";
  if (["png", "jpg", "jpeg", "gif", "webp"].includes(ext)) return "image";
  return "text";
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : URL.createObjectURL(file));
    reader.onerror = () => resolve(URL.createObjectURL(file));
    reader.readAsDataURL(file);
  });
}

export default function SessionPage() {
  const navigate = useNavigate();
  const { sessionId: routeSessionId } = useParams();
  const [params] = useSearchParams();
  const shareTokenParam = params.get("token");
  const { setActive } = useActiveSession();

  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<"fast" | "deep">("fast");
  const [topic, setTopic] = useState("");
  const [, setSessionSeconds] = useState(0);

  // Doc viewer
  const [tabs, setTabs] = useState<DocTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);

  // Smart PDF nav (feature-flagged)
  const pageIndexRef = useRef<PageEntry[]>([]);
  const indexedTabIdRef = useRef<string | null>(null);
  const [pdfTargetPage, setPdfTargetPage] = useState<number | null>(null);
  const [pdfJumpToast, setPdfJumpToast] = useState<{ page: number; keyword: string; nonce: number } | null>(null);

  // Previous chats panel
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  // Session
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(true);
  const [sharedMeta, setSharedMeta] = useState<{ ownerName: string; subjectName: string } | null>(null);
  const [sharedError, setSharedError] = useState<string | null>(null);

  // Share modal
  const [shareOpen, setShareOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [shareLink, setShareLink] = useState("");

  const persistTimeout = useRef<number | null>(null);

  const hydrateSessionView = useCallback((sid: string) => {
    const st = demoStore.getState();
    const s = st.sessions.find((item) => item.id === sid);
    if (!s) return;

    const uploads = st.uploads.filter((u) => u.session_id === sid);
    const mapped: DocTab[] = uploads.map((u) => ({
      id: u.id,
      name: u.file_name,
      type: u.file_type,
      url: u.file_url,
      content: u.extracted_text || undefined,
      loading: false,
    }));
    setTabs(mapped);

    const stored = sessionStorage.getItem(`activeTab_${sid}`);
    if (stored && mapped.some((t) => t.id === stored)) {
      setActiveTabId(stored);
    } else {
      setActiveTabId(mapped[0]?.id || null);
    }

    const matchingChat = st.chats.find((c) => c.session_id === sid);
    if (matchingChat && matchingChat.messages.length > 0) {
      setMessages(matchingChat.messages);
      setActiveChatId(matchingChat.id);
      setTopic(s.subject_name || matchingChat.title);
    } else {
      setMessages([WELCOME]);
      setActiveChatId(null);
      setTopic(s.subject_name || "");
    }
  }, []);

  /* ------------------------------ Init session ------------------------------ */
  useEffect(() => {
    setSharedError(null);
    const st = demoStore.getState();

    // Case A: viewing a specific session by URL
    if (routeSessionId) {
      const s = st.sessions.find((item) => item.id === routeSessionId);
      if (!s) {
        setSharedError("This link has expired or is invalid.");
        return;
      }
      const previewShared = !!s.is_shared_preview || (!!shareTokenParam && params.get("preview") === "shared");
      if (shareTokenParam && s.share_token && s.share_token !== shareTokenParam) {
        setSharedError("This link has expired or is invalid.");
        return;
      }

      setSessionId(s.id);
      setIsOwner(!previewShared);
      setMode(s.mode || "fast");
      if (previewShared) {
        setSharedMeta({
          ownerName: s.shared_owner_name || "Maya Lin",
          subjectName: s.subject_name || "Quantum Mechanics",
        });
      } else {
        setSharedMeta(null);
      }
      setActive({
        sessionId: s.id,
        subjectId: s.subject_id,
        subjectName: s.subject_name,
        mode: s.mode || "fast",
      });
      hydrateSessionView(s.id);
      return;
    }

    // Case B: new session pre-loaded with demo PDF so preview works right away
    const created = demoStore.createSession({
      subjectId: "subj-physics",
      subjectName: "Quantum Mechanics",
      mode: "fast",
      withDefaultPdf: true,
    });
    setSessionId(created.id);
    setIsOwner(true);
    setSharedMeta(null);
    setMode("fast");
    setActive({
      sessionId: created.id,
      subjectId: created.subject_id,
      subjectName: created.subject_name,
      mode: "fast",
    });
    hydrateSessionView(created.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeSessionId, shareTokenParam]);

  // Persist active tab id
  useEffect(() => {
    if (sessionId && activeTabId) {
      sessionStorage.setItem(`activeTab_${sessionId}`, activeTabId);
    }
  }, [sessionId, activeTabId]);

  // Consume any files queued by a Tools page
  useEffect(() => {
    if (!sessionId || !isOwner) return;
    if (!hasPendingUploads()) return;
    const files = consumePendingUploads();
    if (!files.length) return;
    const dt = new DataTransfer();
    files.forEach((f) => dt.items.add(f));
    handleUpload(dt.files);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, isOwner]);

  /* -------------------------- Persist chat to history ----------------------- */
  useEffect(() => {
    if (!isOwner || !sessionId) return;
    if (messages.length <= 1) return;
    if (persistTimeout.current) window.clearTimeout(persistTimeout.current);
    persistTimeout.current = window.setTimeout(() => {
      const savedId = demoStore.saveChat({
        chatId: activeChatId,
        sessionId,
        messages,
      });
      if (!activeChatId) setActiveChatId(savedId);
    }, 600);
    return () => {
      if (persistTimeout.current) window.clearTimeout(persistTimeout.current);
    };
  }, [messages, activeChatId, sessionId, isOwner]);

  const buildContextPrefix = useCallback(() => {
    const docCtx = tabs
      .filter((t) => t.content && t.content.length > 0)
      .map((t) => `--- Document: ${t.name} ---\n${t.content!.slice(0, 4000)}`)
      .join("\n\n");
    return docCtx ? `Context from uploaded documents:\n${docCtx}\n\n---\n\n` : "";
  }, [tabs]);

  const streamChat = useCallback(
    async (allMessages: { role: string; content: string }[]) => {
      setIsLoading(true);
      let soFar = "";
      const upsert = (chunk: string) => {
        soFar += chunk;
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.role === "assistant" && last.id === "streaming") {
            return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: soFar } : m));
          }
          return [...prev, { id: "streaming", role: "assistant", content: soFar }];
        });
      };

      const docText = tabs
        .filter((t) => t.content)
        .map((t) => t.content)
        .join("\n\n");

      await streamChatWithFallback(allMessages, mode, upsert, docText);
      setMessages((prev) => prev.map((m) => (m.id === "streaming" ? { ...m, id: Date.now().toString() } : m)));
      demoStore.awardXp(15, 1, 1);
      setIsLoading(false);
    },
    [mode, tabs]
  );

  // Build PDF page index when an eligible PDF tab activates
  const isPdfTab = useCallback((tab: DocTab | undefined) => {
    if (!SMART_PDF_ENABLED || !tab) return false;
    return tab.type === "pdf";
  }, []);

  useEffect(() => {
    if (!SMART_PDF_ENABLED) return;
    const tab = tabs.find((t) => t.id === activeTabId);
    if (!isPdfTab(tab) || !tab) {
      pageIndexRef.current = [];
      indexedTabIdRef.current = null;
      return;
    }
    if (indexedTabIdRef.current === tab.id) return;
    let cancelled = false;
    indexedTabIdRef.current = tab.id;
    pageIndexRef.current = [];
    buildPageIndex(tab.url)
      .then((idx) => {
        if (cancelled || indexedTabIdRef.current !== tab.id) return;
        pageIndexRef.current = idx;
      })
      .catch((e) => console.warn("[smart-pdf] index failed", e));
    return () => {
      cancelled = true;
    };
  }, [activeTabId, tabs, isPdfTab]);

  const handleSend = async (text: string) => {
    if (!isOwner) return;
    if (!topic) setTopic(text.slice(0, 40));
    const userMsg: ChatMessage = { id: Date.now().toString(), role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    const ctx = buildContextPrefix();
    const all = [...messages, userMsg]
      .filter((m) => m.id !== "welcome")
      .map((m) => ({ role: m.role, content: m.content }));
    if (ctx && all.length > 0) {
      all[all.length - 1] = { role: "user", content: ctx + text };
    }

    // Smart PDF nav — fire-and-forget, never blocks chat
    if (SMART_PDF_ENABLED) {
      const tab = tabs.find((t) => t.id === activeTabId);
      if (isPdfTab(tab)) {
        const keywords = extractKeywords(text);
        setTimeout(() => {
          if (pageIndexRef.current.length === 0) return;
          const best = findBestPage(pageIndexRef.current, keywords);
          if (best) {
            setPdfTargetPage(best.page);
            setPdfJumpToast({ page: best.page, keyword: best.keyword, nonce: Date.now() });
          }
        }, 350);
      }
    }

    await streamChat(all);
  };

  const handleFollowUp = async (kind: "detail" | "simplify") => {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUser) return;
    const prompt =
      kind === "detail"
        ? `Explain in much more detail with examples: ${lastUser.content}`
        : `Simplify your previous answer like I'm 12 years old. Use plain words and short sentences.`;
    await handleSend(prompt);
  };

  const handleUpload = async (files: FileList) => {
    if (!isOwner || !sessionId) {
      toast({ title: "Read-only session", description: "Fork to upload your own files.", variant: "destructive" });
      return;
    }

    const incoming = Array.from(files);
    const slotsLeft = Math.max(0, 8 - tabs.length);
    if (incoming.length > slotsLeft) {
      toast({ title: "Maximum 8 files open", description: "Close a tab to add more." });
    }

    for (const file of incoming.slice(0, slotsLeft)) {
      const tempId = `tmp-${Date.now()}-${file.name}`;
      const type = detectType(file.name);
      const localUrl = URL.createObjectURL(file);
      setTabs((prev) => [...prev, { id: tempId, name: file.name, type, url: localUrl, loading: true }]);
      setActiveTabId(tempId);

      try {
        const extracted = await extractText(file);
        const previewUrl = file.size < 450_000 ? await readAsDataUrl(file) : localUrl;
        const saved = demoStore.addUpload({
          session_id: sessionId,
          file_name: file.name,
          file_type: type,
          file_url: previewUrl,
          extracted_text: extracted || undefined,
        });

        setTabs((prev) =>
          prev.map((t) =>
            t.id === tempId
              ? {
                  id: saved.id,
                  name: file.name,
                  type,
                  url: previewUrl,
                  content: extracted || undefined,
                  loading: false,
                }
              : t
          )
        );
        setActiveTabId(saved.id);
        toast({ title: `Added ${file.name}` });
      } catch (e: unknown) {
        console.error("upload error", e);
        const msg = e instanceof Error ? e.message : "Could not read file";
        toast({ title: "Upload failed", description: msg, variant: "destructive" });
        setTabs((prev) => prev.map((t) => (t.id === tempId ? { ...t, loading: false } : t)));
      }
    }
  };

  const handleLoadDemoDoc = (doc: DemoDocMeta) => {
    if (!sessionId) return;
    const existing = tabs.find((t) => t.name === doc.name);
    if (existing) {
      setActiveTabId(existing.id);
      return;
    }
    const saved = demoStore.addUpload({
      session_id: sessionId,
      file_name: doc.name,
      file_type: "pdf",
      file_url: doc.url,
      extracted_text: doc.extractedText,
    });
    setTabs((prev) => [
      ...prev,
      {
        id: saved.id,
        name: saved.file_name,
        type: "pdf",
        url: saved.file_url,
        content: saved.extracted_text,
        loading: false,
      },
    ]);
    setActiveTabId(saved.id);
    setActive({
      sessionId,
      subjectId: doc.subjectId,
      subjectName: doc.subjectName,
      mode,
    });
    if (!topic) setTopic(doc.subjectName);
  };

  const handleCloseTab = (id: string) => {
    setTabs((prev) => {
      const filtered = prev.filter((t) => t.id !== id);
      if (activeTabId === id) setActiveTabId(filtered[0]?.id || null);
      return filtered;
    });
    if (isOwner && !id.startsWith("tmp-")) {
      demoStore.removeUpload(id);
    }
  };

  const handleSelectChat = (id: string) => {
    const chat = demoStore.getState().chats.find((c) => c.id === id);
    if (!chat) return;
    setMessages(chat.messages);
    setActiveChatId(id);
    setTopic(chat.title);
    if (chat.session_id && chat.session_id !== sessionId) {
      navigate(`/session/${chat.session_id}`);
    }
  };

  const handleNewChat = () => {
    setMessages([WELCOME]);
    setActiveChatId(null);
    setTopic("");
  };

  const handleShare = () => {
    if (!sessionId || !isOwner) return;
    const token = demoStore.ensureShareToken(sessionId);
    setShareLink(`${window.location.origin}/session/${sessionId}?token=${token}&preview=shared`);
    setShareOpen(true);
  };

  const copyShare = async () => {
    await navigator.clipboard.writeText(shareLink);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 1800);
  };

  const handleFork = () => {
    if (!sessionId) return;
    const forked = demoStore.forkSession(sessionId);
    if (!forked) {
      toast({ title: "Could not fork session", variant: "destructive" });
      return;
    }
    toast({ title: "Forked! Loading your copy…" });
    navigate(`/session/${forked.id}`, { replace: true });
  };

  /* --------------------------------- Render --------------------------------- */
  if (sharedError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md text-center space-y-3">
          <h1 className="text-display-m text-foreground">Link unavailable</h1>
          <p className="text-body text-muted-foreground">{sharedError}</p>
          <button onClick={() => navigate("/")} className="text-primary hover:underline text-small">
            Go home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden bg-background">
      {/* Shared banner */}
      {!isOwner && sharedMeta && (
        <div className="shrink-0 w-full px-4 py-2 flex items-center justify-between border-b border-primary/20 bg-primary/10">
          <div className="flex items-center gap-2 text-small text-foreground min-w-0">
            <Eye size={14} strokeWidth={1.5} className="text-primary shrink-0" />
            <span className="truncate">
              Shared by <strong>{sharedMeta.ownerName}</strong> · {sharedMeta.subjectName}
            </span>
          </div>
          <button
            onClick={handleFork}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-small font-semibold hover:bg-primary/90 transition-colors"
          >
            <GitFork size={14} strokeWidth={1.5} /> Fork Session
          </button>
        </div>
      )}

      <div className="flex flex-1 min-h-0 w-full">
        {isOwner && (
          <PreviousChatsPanel
            collapsed={panelCollapsed}
            onToggle={() => setPanelCollapsed((p) => !p)}
            activeChatId={activeChatId}
            onSelectChat={handleSelectChat}
            onNewChat={handleNewChat}
          />
        )}

        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center justify-between px-4 border-b border-border shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => navigate("/")}
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Back"
              >
                <ArrowLeft size={18} strokeWidth={1.5} />
              </button>
              <h1 className="font-display font-semibold text-body text-foreground truncate">
                {topic || (isOwner ? "Study Session" : "Shared Session")}
              </h1>
            </div>
            <SessionTimer onTimeUpdate={setSessionSeconds} />
          </header>

          <div className="flex-1 min-h-0">
            <ResizablePanelGroup direction="horizontal" className="h-full w-full">
              <ResizablePanel defaultSize={50} minSize={20} maxSize={80} className="hidden md:flex md:flex-col">
                <DocumentViewer
                  tabs={tabs}
                  activeTabId={activeTabId}
                  onSelectTab={setActiveTabId}
                  onCloseTab={handleCloseTab}
                  onUpload={handleUpload}
                  onLoadDemoDoc={isOwner ? handleLoadDemoDoc : undefined}
                  pdfTargetPage={pdfTargetPage}
                  pdfJumpToast={pdfJumpToast}
                />
              </ResizablePanel>
              <ResizableHandle withHandle className="hidden md:flex hover:bg-primary/40 transition-colors" />
              <ResizablePanel defaultSize={50} minSize={20} className="flex flex-col min-w-0">
                <ChatPanel
                  messages={messages}
                  isLoading={isLoading}
                  mode={mode}
                  onModeChange={setMode}
                  onSend={handleSend}
                  onAttach={handleUpload}
                  onShare={handleShare}
                  onFollowUp={handleFollowUp}
                />
              </ResizablePanel>
            </ResizablePanelGroup>
          </div>
        </div>
      </div>

      {/* Share modal */}
      <AnimatePresence>
        {shareOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setShareOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card border border-border rounded-2xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-foreground">Share session</h3>
                <button onClick={() => setShareOpen(false)} className="text-muted-foreground hover:text-foreground">
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>
              <p className="text-small text-muted-foreground mb-3">
                Anyone with this link can preview this demo session and fork their own copy.
              </p>
              <div className="flex gap-2">
                <input
                  readOnly
                  value={shareLink}
                  className="flex-1 px-3 py-2 rounded-lg bg-secondary text-small text-foreground outline-none"
                />
                <button
                  onClick={copyShare}
                  className="px-3 py-2 rounded-lg bg-primary text-primary-foreground text-small font-medium flex items-center gap-1.5 hover:bg-primary/90 transition-colors"
                >
                  {shareCopied ? <Check size={14} strokeWidth={1.5} /> : <Copy size={14} strokeWidth={1.5} />}
                  {shareCopied ? "Copied" : "Copy"}
                </button>
              </div>
              <button
                onClick={() => {
                  setShareOpen(false);
                  navigate("/session/sess-shared-demo?token=demo-share");
                }}
                className="mt-3 text-small text-primary hover:underline"
              >
                Preview shared session view →
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
