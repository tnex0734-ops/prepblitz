import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, MessageSquare, Plus, Trash2, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { demoStore, useDemoStore } from "@/lib/demoStore";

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
  const { chats } = useDemoStore();

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    demoStore.deleteChat(id);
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
          {chats.length === 0 && (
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
