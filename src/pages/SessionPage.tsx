import { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Copy, Check, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import SessionTimer from "@/components/SessionTimer";
import PreviousChatsPanel from "@/components/session/PreviousChatsPanel";
import DocumentViewer, { DocTab } from "@/components/session/DocumentViewer";
import ChatPanel, { ChatMessage } from "@/components/session/ChatPanel";
import { toast } from "@/hooks/use-toast";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;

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

export default function SessionPage() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<"fast" | "deep">("fast");
  const [topic, setTopic] = useState("");
  const [, setSessionSeconds] = useState(0);

  // Doc viewer
  const [tabs, setTabs] = useState<DocTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);

  // Previous chats
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  // Share modal
  const [shareOpen, setShareOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const persistTimeout = useRef<number | null>(null);

  // Persist chat to previous_chats (debounced)
  useEffect(() => {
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
  }, [messages, activeChatId]);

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

  const handleSend = async (text: string) => {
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

  // Upload + extract
  const handleUpload = async (files: FileList) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast({ title: "Please sign in to upload", variant: "destructive" });
      return;
    }

    for (const file of Array.from(files).slice(0, 8)) {
      const id = `${Date.now()}-${file.name}`;
      const type = detectType(file.name);
      const localUrl = URL.createObjectURL(file);

      // Add tab in loading state
      setTabs(prev => [...prev, { id, name: file.name, type, url: localUrl, loading: true }]);
      setActiveTabId(id);

      try {
        const path = `${user.id}/${Date.now()}_${file.name}`;
        const { error: upErr } = await supabase.storage.from("uploads").upload(path, file);
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from("uploads").createSignedUrl
          ? await supabase.storage.from("uploads").createSignedUrl(path, 60 * 60)
          : { data: { signedUrl: localUrl } } as any;
        const fileUrl = pub?.signedUrl || localUrl;

        // Insert upload row
        const { data: uploadRow } = await supabase.from("uploads").insert({
          user_id: user.id,
          file_name: file.name,
          file_type: type,
          file_url: fileUrl,
        }).select("id").single();

        // Extract text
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
          // Use ingest function (Gemini Vision)
          try {
            const { data } = await supabase.functions.invoke("ingest", {
              body: { filePath: path, fileName: file.name },
            });
            // Ingest stores chunks; fetch the latest combined text via document_chunks
            const { data: chunks } = await supabase
              .from("document_chunks")
              .select("content")
              .eq("user_id", user.id)
              .order("created_at", { ascending: false })
              .limit(20);
            extracted = (chunks || []).map((c: any) => c.content).join("\n\n").slice(0, 8000);
          } catch (e) { console.error("ingest", e); }
        }

        if (uploadRow?.id && extracted) {
          await supabase.from("uploads").update({ extracted_text: extracted }).eq("id", uploadRow.id);
        }

        setTabs(prev => prev.map(t => t.id === id ? { ...t, url: fileUrl, content: extracted, loading: false } : t));
      } catch (e: any) {
        console.error("upload error", e);
        toast({ title: "Upload failed", description: e.message, variant: "destructive" });
        setTabs(prev => prev.map(t => t.id === id ? { ...t, loading: false } : t));
      }
    }
  };

  const handleCloseTab = (id: string) => {
    setTabs(prev => {
      const filtered = prev.filter(t => t.id !== id);
      if (activeTabId === id) setActiveTabId(filtered[0]?.id || null);
      return filtered;
    });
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
    setTabs([]);
    setActiveTabId(null);
  };

  const handleShare = () => setShareOpen(true);
  const shareLink = `${window.location.origin}/session?chat=${activeChatId || ""}`;
  const copyShare = async () => {
    await navigator.clipboard.writeText(shareLink);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 1800);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <PreviousChatsPanel
        collapsed={panelCollapsed}
        onToggle={() => setPanelCollapsed(p => !p)}
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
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
              {topic || "Study Session"}
            </h1>
          </div>
          <SessionTimer onTimeUpdate={setSessionSeconds} />
        </header>

        {/* 2-column body: Document viewer | Chat (resizable) */}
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
              <p className="text-small text-muted-foreground mb-3">Anyone with this link can view your session.</p>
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
