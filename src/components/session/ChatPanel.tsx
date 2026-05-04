import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, Paperclip, Share2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import VoiceOverlay from "./VoiceOverlay";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  showFollowUps?: boolean;
}

interface ChatPanelProps {
  messages: ChatMessage[];
  isLoading: boolean;
  mode?: "fast" | "deep";
  onModeChange?: (m: "fast" | "deep") => void;
  onSend: (text: string) => void;
  onAttach: (files: FileList) => void;
  onShare: () => void;
  onFollowUp: (kind: "detail" | "simplify") => void;
}



export default function ChatPanel({
  messages, isLoading, onSend, onAttach, onShare, onFollowUp,
}: ChatPanelProps) {
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const submit = () => {
    const t = input.trim();
    if (!t || isLoading) return;
    onSend(t);
    setInput("");
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
        <AnimatePresence initial={false}>
          {messages.map((msg) => {

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "user" ? (
                  <div className="max-w-[85%] rounded-2xl px-4 py-2.5 bg-primary text-primary-foreground text-small">
                    {msg.content}
                  </div>
                ) : (
                  <div className="max-w-[92%] w-full">
                    <div className="ai-bubble chat-prose">
                      <ReactMarkdown
                        components={{
                          table: ({ node, ref, ...props }: any) => (
                            <div className="overflow-x-auto my-2 rounded-lg border border-primary/15">
                              <table className="w-full text-small border-collapse" {...props} />
                            </div>
                          ),
                          thead: ({ node, ref, ...props }: any) => (
                            <thead className="bg-primary text-primary-foreground" {...props} />
                          ),
                          th: ({ node, ref, ...props }: any) => (
                            <th className="px-3 py-2 text-left font-semibold text-[12px]" {...props} />
                          ),
                          td: ({ node, ref, ...props }: any) => (
                            <td className="px-3 py-2 border-t border-primary/10 text-[12px]" {...props} />
                          ),
                          tr: ({ node, ref, ...props }: any) => (
                            <tr className="even:bg-primary/[0.03]" {...props} />
                          ),
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                    {/* Follow-up suggestions removed */}
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
        {isLoading && (
          <div className="flex justify-start">
            <div className="ai-bubble">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-pulse" />
                <div className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-pulse" style={{ animationDelay: "0.2s" }} />
                <div className="w-1.5 h-1.5 rounded-full bg-primary/20 animate-pulse" style={{ animationDelay: "0.4s" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input bar */}
      <div className="px-3 pb-3 pt-2 border-t border-border bg-card/40">
        <div className="flex flex-col gap-2 border border-border rounded-2xl px-3 py-2 bg-card focus-within:ring-1 focus-within:ring-ring transition-shadow">
          {/* Row 1: textarea-style input */}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && submit()}
            placeholder="Ask anything about your document..."
            className="w-full bg-transparent text-small text-foreground placeholder:text-muted-foreground focus:outline-none py-1"
          />

          {/* Row 2: actions left + send right */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <input
                ref={fileInput}
                type="file"
                multiple
                className="hidden"
                accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg"
                onChange={(e) => e.target.files && onAttach(e.target.files)}
              />
              <button
                onClick={() => fileInput.current?.click()}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                aria-label="Attach file"
              >
                <Paperclip size={16} strokeWidth={1.5} />
              </button>
              <button
                onClick={() => setListening(true)}
                className={`p-1.5 rounded-lg transition-colors ${listening ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground hover:bg-secondary"}`}
                aria-label="Voice input"
              >
                <Mic size={16} strokeWidth={1.5} />
              </button>
              <button
                onClick={onShare}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                aria-label="Share session"
              >
                <Share2 size={16} strokeWidth={1.5} />
              </button>
            </div>
            <button
              onClick={submit}
              disabled={!input.trim() || isLoading}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors ${input.trim() && !isLoading ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-secondary text-muted-foreground"}`}
              aria-label="Send"
            >
              <Send size={13} strokeWidth={1.5} /> Send
            </button>
          </div>
        </div>
      </div>
      <VoiceOverlay
        open={listening}
        onClose={() => setListening(false)}
        onSubmit={(text) => onSend(text)}
      />
    </div>
  );
}
