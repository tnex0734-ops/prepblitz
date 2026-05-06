import { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Copy, Check, X, GitFork, Eye } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import SessionTimer from "@/components/SessionTimer";
import PreviousChatsPanel from "@/components/session/PreviousChatsPanel";
import DocumentViewer, { DocTab } from "@/components/session/DocumentViewer";
import ChatPanel, { ChatMessage } from "@/components/session/ChatPanel";
import { toast } from "@/hooks/use-toast";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { useActiveSession } from "@/contexts/SessionContext";
import { consumePendingUploads, hasPendingUploads } from "@/lib/pendingUploads";
import { SMART_PDF_ENABLED, buildPageIndex, extractKeywords, findBestPage, type PageEntry } from "@/lib/smartPdfNav";

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;
const OCR_MAX_BYTES = 25 * 1024 * 1024;

const WELCOME: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content: "Hey! Upload a document or ask me anything. I can summarize, build flashcards, quiz you, or compare topics.",
};

function detectType(name: string): DocTab["type"] {
  const ext = name.split(".").pop()?.toLowerCase() || "";
  if (ext === "pdf") return "pdf";
  if (ext === "docx") return "docx";
  if (["png", "jpg", "jpeg", "gif", "webp"].includes(ext)) return "image";
  return "text";
}

function genShareToken() {
  return crypto.randomUUID().replace(/-/g, "");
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

  /* ------------------------------ Init session ------------------------------ */
  useEffect(() => {
    let cancelled = false;
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Case A: viewing a specific session by URL
      if (routeSessionId) {
        const { data: s, error } = await supabase
          .from("sessions")
          .select("id, user_id, mode, share_token, shared_with, subject_id, subjects(name), profiles:user_id(name)")
          .eq("id", routeSessionId)
          .maybeSingle();
        if (cancelled) return;
        if (error || !s) {
          setSharedError("This link has expired or is invalid.");
          return;
        }
        const owner = s.user_id === user.id;
        const tokenOk = shareTokenParam && s.share_token === shareTokenParam;
        const invited = (s.shared_with as string[] | null)?.includes(user.id);
        if (!owner && !tokenOk && !invited) {
          setSharedError("This link has expired or is invalid.");
          return;
        }
        setSessionId(s.id);
        setIsOwner(owner);
        setMode(((s.mode as "fast" | "deep") || "fast"));
        if (!owner) {
          setSharedMeta({
            ownerName: ((s as any).profiles?.name) || "Someone",
            subjectName: ((s as any).subjects?.name) || "a session",
          });
        }
        setActive({
          sessionId: s.id,
          subjectId: s.subject_id,
          subjectName: ((s as any).subjects?.name) || null,
          mode: ((s.mode as "fast" | "deep") || "fast"),
        });
        return;
      }

      // Case B: new session — create owner row immediately so uploads/messages can attach
      const { data: created } = await supabase
        .from("sessions")
        .insert({ user_id: user.id, mode: "fast" })
        .select("id, mode, subject_id")
        .single();
      if (cancelled || !created) return;
      setSessionId(created.id);
      setIsOwner(true);
      setActive({
        sessionId: created.id,
        subjectId: created.subject_id,
        subjectName: null,
        mode: "fast",
      });
    }
    init();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeSessionId, shareTokenParam]);

  /* --------------------------- Hydrate uploads tabs ------------------------- */
  useEffect(() => {
    if (!sessionId) return;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    async function loadAndSubscribe() {
      const { data: rows } = await supabase
        .from("uploads")
        .select("id, file_name, file_type, file_url, extracted_text")
        .eq("session_id", sessionId)
        .order("created_at", { ascending: true });
      const mapped: DocTab[] = (rows || []).map((r) => ({
        id: r.id,
        name: r.file_name,
        type: (r.file_type as DocTab["type"]) || "text",
        url: r.file_url,
        content: r.extracted_text || undefined,
        loading: false,
      }));
      setTabs(mapped);

      // Restore active tab from sessionStorage
      const stored = sessionStorage.getItem(`activeTab_${sessionId}`);
      if (stored && mapped.some((t) => t.id === stored)) {
        setActiveTabId(stored);
      } else if (mapped[0]) {
        setActiveTabId(mapped[0].id);
      }

      channel = supabase
        .channel(`uploads:${sessionId}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "uploads", filter: `session_id=eq.${sessionId}` },
          (payload) => {
            if (payload.eventType === "INSERT") {
              const r = payload.new as any;
              setTabs((prev) => prev.some((t) => t.id === r.id) ? prev : [...prev, {
                id: r.id, name: r.file_name, type: r.file_type, url: r.file_url, content: r.extracted_text || undefined,
              }]);
            } else if (payload.eventType === "UPDATE") {
              const r = payload.new as any;
              setTabs((prev) => prev.map((t) => t.id === r.id ? {
                ...t, name: r.file_name, type: r.file_type, url: r.file_url, content: r.extracted_text || t.content, loading: false,
              } : t));
            } else if (payload.eventType === "DELETE") {
              const r = payload.old as any;
              setTabs((prev) => prev.filter((t) => t.id !== r.id));
            }
          }
        )
        .subscribe();
    }
    loadAndSubscribe();
    return () => { if (channel) supabase.removeChannel(channel); };
  }, [sessionId]);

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
    files.forEach(f => dt.items.add(f));
    handleUpload(dt.files);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, isOwner]);

  /* -------------------------- Persist chat to history ----------------------- */
  useEffect(() => {
    if (!isOwner) return;
    if (messages.length <= 1) return;
    if (persistTimeout.current) window.clearTimeout(persistTimeout.current);
    persistTimeout.current = window.setTimeout(async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const firstUser = messages.find(m => m.role === "user");
      const lastAi = [...messages].reverse().find(m => m.role === "assistant" && m.id !== "welcome");
      const title = (firstUser?.content || "New chat").slice(0, 60);
      const preview = (lastAi?.content || "").replace(/[#*`>]/g, "").slice(0, 100);
      const payload = {
        user_id: user.id,
        session_id: sessionId,
        title,
        preview,
        messages: messages as any,
      };
      if (activeChatId) {
        await supabase.from("previous_chats").update(payload).eq("id", activeChatId);
      } else {
        const { data } = await supabase.from("previous_chats").insert(payload).select("id").single();
        if (data?.id) setActiveChatId(data.id);
      }
    }, 1200);
    return () => { if (persistTimeout.current) window.clearTimeout(persistTimeout.current); };
  }, [messages, activeChatId, sessionId, isOwner]);

  const streamChat = useCallback(async (allMessages: { role: string; content: string }[], modelOverride?: string) => {
    setIsLoading(true);
    let soFar = "";
    const upsert = (chunk: string) => {
      soFar += chunk;
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant" && last.id === "streaming") {
          return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: soFar } : m);
        }
        return [...prev, { id: "streaming", role: "assistant", content: soFar }];
      });
    };
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: allMessages, mode, model: modelOverride }),
      });
      if (!resp.ok || !resp.body) {
        upsert("Sorry, I couldn't process that. Please try again.");
        setIsLoading(false);
        return;
      }
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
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
            if (c) upsert(c);
          } catch {
            buf = line + "\n" + buf;
            break;
          }
        }
      }
      setMessages(prev => prev.map(m => m.id === "streaming" ? { ...m, id: Date.now().toString() } : m));
    } catch {
      upsert("An error occurred. Please try again.");
    }
    setIsLoading(false);
  }, [mode]);

  const buildContextPrefix = () => {
    const docCtx = tabs
      .filter(t => t.content && t.content.length > 0)
      .map(t => `--- Document: ${t.name} ---\n${t.content!.slice(0, 4000)}`)
      .join("\n\n");
    return docCtx ? `Context from uploaded documents:\n${docCtx}\n\n---\n\n` : "";
  };


  // Build PDF page index when an eligible PDF tab activates
  const isPdfTab = useCallback((tab: DocTab | undefined) => {
    if (!SMART_PDF_ENABLED || !tab) return false;
    return tab.type === "pdf";
  }, []);

  useEffect(() => {
    if (!SMART_PDF_ENABLED) return;
    const tab = tabs.find(t => t.id === activeTabId);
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
      .then(idx => {
        if (cancelled || indexedTabIdRef.current !== tab.id) return;
        pageIndexRef.current = idx;
        const totalChars = idx.reduce((n, p) => n + p.text.length, 0);
        console.log(`[smart-pdf] indexed ${idx.length} pages, ${totalChars} chars`);
      })
      .catch(e => console.warn("[smart-pdf] index failed", e));
    return () => { cancelled = true; };
  }, [activeTabId, tabs, isPdfTab]);

  const handleSend = async (text: string) => {
    if (!isOwner) return;
    if (!topic) setTopic(text.slice(0, 40));
    const userMsg: ChatMessage = { id: Date.now().toString(), role: "user", content: text };
    setMessages(prev => [...prev, userMsg]);
    const ctx = buildContextPrefix();
    const all = [...messages, userMsg]
      .filter(m => m.id !== "welcome")
      .map(m => ({ role: m.role, content: m.content }));
    if (ctx && all.length > 0) {
      all[all.length - 1] = { role: "user", content: ctx + text };
    }

    // Smart PDF nav — fire-and-forget, never blocks chat
    if (SMART_PDF_ENABLED) {
      const tab = tabs.find(t => t.id === activeTabId);
      if (isPdfTab(tab)) {
        const keywords = extractKeywords(text);
        console.log("[smart-pdf] keywords:", keywords, "indexed pages:", pageIndexRef.current.length);
        setTimeout(() => {
          if (pageIndexRef.current.length === 0) {
            console.log("[smart-pdf] index not ready yet, skipping jump");
            return;
          }
          const best = findBestPage(pageIndexRef.current, keywords);
          console.log("[smart-pdf] best match:", best);
          if (best) {
            setPdfTargetPage(best.page);
            setPdfJumpToast({ page: best.page, keyword: best.keyword, nonce: Date.now() });
          }
        }, 400);
      }
    }

    await streamChat(all);
  };


  const handleFollowUp = async (kind: "detail" | "simplify") => {
    const lastUser = [...messages].reverse().find(m => m.role === "user");
    if (!lastUser) return;
    const prompt = kind === "detail"
      ? `Explain in much more detail with examples: ${lastUser.content}`
      : `Simplify your previous answer like I'm 12 years old. Use plain words and short sentences.`;
    await handleSend(prompt);
  };

  // Upload + extract — persists to uploads table so docs survive refresh
  const handleUpload = async (files: FileList) => {
    if (!isOwner || !sessionId) {
      toast({ title: "Read-only session", description: "Fork to upload your own files.", variant: "destructive" });
      return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast({ title: "Please sign in to upload", variant: "destructive" });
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
      setTabs(prev => [...prev, { id: tempId, name: file.name, type, url: localUrl, loading: true }]);
      setActiveTabId(tempId);

      try {
        const path = `${user.id}/${sessionId}/${Date.now()}_${file.name}`;
        const { error: upErr } = await supabase.storage.from("uploads").upload(path, file);
        if (upErr) throw upErr;
        const { data: signed } = await supabase.storage.from("uploads").createSignedUrl(path, 60 * 60 * 24 * 7);
        const fileUrl = signed?.signedUrl || localUrl;

        const { data: uploadRow } = await supabase.from("uploads").insert({
          user_id: user.id,
          session_id: sessionId,
          file_name: file.name,
          file_type: type,
          file_url: fileUrl,
        }).select("id").single();

        let extracted = "";
        if (type === "text") {
          extracted = await file.text();
        } else if (type === "docx") {
          try {
            const mammoth = await import("mammoth");
            const buf = await file.arrayBuffer();
            const r = await mammoth.extractRawText({ arrayBuffer: buf });
            extracted = r.value;
          } catch (e) { console.error("docx parse", e); }
        } else if (type === "pdf" || type === "image") {
          try {
            const { error: ingestError } = await supabase.functions.invoke("ingest", {
              body: { filePath: path, fileName: file.name, fileSize: file.size },
            });
            if (ingestError) throw ingestError;
            if (file.size > OCR_MAX_BYTES) {
              toast({ title: "File uploaded", description: "OCR is limited to files under 25MB." });
            }
          } catch (e) { console.error("ingest", e); }
        }

        if (uploadRow?.id) {
          if (extracted) {
            await supabase.from("uploads").update({ extracted_text: extracted }).eq("id", uploadRow.id);
          }
          // Replace temp tab with real row id; keep local blob URL for in-session preview
          // (signed URLs sometimes fail to render PDFs inline due to Content-Disposition)
          const previewUrl = (type === "pdf" || type === "image") ? localUrl : fileUrl;
          setTabs(prev => prev.map(t => t.id === tempId ? {
            id: uploadRow.id, name: file.name, type, url: previewUrl, content: extracted, loading: false,
          } : t));
          setActiveTabId(uploadRow.id);
        }
      } catch (e: any) {
        console.error("upload error", e);
        toast({ title: "Upload failed", description: e.message, variant: "destructive" });
        setTabs(prev => prev.map(t => t.id === tempId ? { ...t, loading: false } : t));
      }
    }
  };

  const handleCloseTab = async (id: string) => {
    setTabs(prev => {
      const filtered = prev.filter(t => t.id !== id);
      if (activeTabId === id) setActiveTabId(filtered[0]?.id || null);
      return filtered;
    });
    if (isOwner && !id.startsWith("tmp-")) {
      await supabase.from("uploads").delete().eq("id", id);
    }
  };

  const handleSelectChat = async (id: string) => {
    const { data } = await supabase.from("previous_chats").select("messages").eq("id", id).single();
    if (data?.messages) {
      setMessages(data.messages as any);
      setActiveChatId(id);
    }
  };

  const handleNewChat = () => {
    setMessages([WELCOME]);
    setActiveChatId(null);
    setTopic("");
  };

  const handleShare = async () => {
    if (!sessionId || !isOwner) return;
    // Ensure share token exists
    const { data: existing } = await supabase
      .from("sessions")
      .select("share_token")
      .eq("id", sessionId)
      .single();
    let token = existing?.share_token;
    if (!token) {
      token = genShareToken();
      await supabase.from("sessions").update({ share_token: token }).eq("id", sessionId);
    }
    setShareLink(`${window.location.origin}/session/${sessionId}?token=${token}`);
    setShareOpen(true);
  };

  const copyShare = async () => {
    await navigator.clipboard.writeText(shareLink);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 1800);
  };

  const handleFork = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !sessionId) return;
    // Clone the session
    const { data: src } = await supabase.from("sessions").select("mode, subject_id").eq("id", sessionId).single();
    const { data: forked } = await supabase
      .from("sessions")
      .insert({ user_id: user.id, mode: src?.mode || "fast", subject_id: src?.subject_id })
      .select("id")
      .single();
    if (!forked) {
      toast({ title: "Could not fork session", variant: "destructive" });
      return;
    }
    // Copy uploads metadata (file URLs are signed, viewers already have read)
    const { data: srcUploads } = await supabase
      .from("uploads")
      .select("file_name, file_type, file_url, extracted_text")
      .eq("session_id", sessionId);
    if (srcUploads?.length) {
      await supabase.from("uploads").insert(srcUploads.map((u) => ({
        ...u, user_id: user.id, session_id: forked.id,
      })));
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
          <button onClick={() => navigate("/")} className="text-primary hover:underline text-small">Go home</button>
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
            onToggle={() => setPanelCollapsed(p => !p)}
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
              <ResizablePanel
                defaultSize={50}
                minSize={20}
                maxSize={80}
                className="hidden md:flex md:flex-col"
              >
                <DocumentViewer
                  tabs={tabs}
                  activeTabId={activeTabId}
                  onSelectTab={setActiveTabId}
                  onCloseTab={handleCloseTab}
                  onUpload={handleUpload}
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
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setShareOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card border border-border rounded-2xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-foreground">Share session</h3>
                <button onClick={() => setShareOpen(false)} className="text-muted-foreground hover:text-foreground">
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>
              <p className="text-small text-muted-foreground mb-3">Anyone signed in with this link can view your session and fork their own copy.</p>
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
