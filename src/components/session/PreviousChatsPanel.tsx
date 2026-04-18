import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, MessageSquare, Plus, Trash2, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow } from "date-fns";

interface PreviousChat {
  id: string;
  title: string;
  preview: string | null;
  updated_at: string;
}

interface PreviousChatsPanelProps {
  collapsed: boolean;
  onToggle: () => void;
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
}

export default function PreviousChatsPanel({
  collapsed,
  onToggle,
  activeChatId,
  onSelectChat,
  onNewChat,
}: PreviousChatsPanelProps) {
  const navigate = useNavigate();
  const [chats, setChats] = useState<PreviousChat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }
      const { data } = await supabase
        .from("previous_chats")
        .select("id, title, preview, updated_at")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
        .limit(50);
      if (mounted) {
        setChats(data || []);
        setLoading(false);
      }
    };
    load();

    // Realtime subscription
    const channel = supabase
      .channel("previous_chats_changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "previous_chats" }, () => {
        load();
      })
      .subscribe();

    return () => { mounted = false; supabase.removeChannel(channel); };
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await supabase.from("previous_chats").delete().eq("id", id);
    setChats(prev => prev.filter(c => c.id !== id));
  };

  return (
    <motion.aside
      animate={{ width: collapsed ? 48 : 260 }}
      transition={{ type: "spring", stiffness: 400, damping: 32 }}
      className="flex flex-col bg-card border-r border-border h-full overflow-hidden shrink-0"
    >
      {/* Header */}
      <div className="flex items-center justify-between h-14 px-2 border-b border-border shrink-0">
        {!collapsed && (
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 px-2 py-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors text-small"
            aria-label="Back to home"
          >
            <Home size={16} strokeWidth={1.5} />
            <span className="font-medium">Home</span>
          </button>
        )}
        <button
          onClick={onToggle}
          className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          aria-label={collapsed ? "Expand panel" : "Collapse panel"}
        >
          {collapsed ? <ChevronRight size={16} strokeWidth={1.5} /> : <ChevronLeft size={16} strokeWidth={1.5} />}
        </button>
      </div>

      {/* New chat */}
      <div className="p-2 border-b border-border">
        <button
          onClick={onNewChat}
          className={`w-full flex items-center gap-2 ${collapsed ? "justify-center px-0" : "px-3"} py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors`}
          aria-label="New chat"
        >
          <Plus size={16} strokeWidth={1.5} />
          {!collapsed && <span className="text-small font-medium">New chat</span>}
        </button>
      </div>

      {/* Chat list */}
      {!collapsed && (
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {loading && (
            <div className="text-[11px] text-muted-foreground px-2 py-3">Loading...</div>
          )}
          {!loading && chats.length === 0 && (
            <div className="text-[11px] text-muted-foreground px-2 py-3">No previous chats yet</div>
          )}
          {chats.map((chat) => {
            const active = chat.id === activeChatId;
            return (
              <div
                key={chat.id}
                onClick={() => onSelectChat(chat.id)}
                className={`group relative rounded-lg px-2.5 py-2 cursor-pointer transition-colors ${active ? "bg-primary/10" : "hover:bg-secondary"}`}
              >
                <div className="flex items-start gap-2">
                  <MessageSquare size={13} strokeWidth={1.5} className={`mt-0.5 shrink-0 ${active ? "text-primary" : "text-muted-foreground"}`} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-small font-medium truncate ${active ? "text-primary" : "text-foreground"}`}>
                      {chat.title}
                    </p>
                    {chat.preview && (
                      <p className="text-[10px] text-muted-foreground truncate mt-0.5">{chat.preview}</p>
                    )}
                    <p className="text-[9px] text-muted-foreground mt-0.5">
                      {formatDistanceToNow(new Date(chat.updated_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>
                <button
                  onClick={(e) => handleDelete(chat.id, e)}
                  className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 p-1 rounded text-muted-foreground hover:text-destructive transition-all"
                  aria-label="Delete chat"
                >
                  <Trash2 size={11} strokeWidth={1.5} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </motion.aside>
  );
}
