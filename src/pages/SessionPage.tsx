import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, MicOff, Youtube, Upload, ArrowLeft, Sparkles, Paperclip, StopCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import BlitzButton from "@/components/BlitzButton";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  type?: "text" | "video-suggestion";
}

export default function SessionPage() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Hey! I'm your study assistant. Upload a document, type a topic, or ask me anything. I can generate summaries, flashcards, quizzes, and more.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    // Simulated assistant response
    setTimeout(() => {
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `Here's what I found about "${trimmed}". I can generate flashcards, a quiz, or a cheatsheet for this topic. What would you like?`,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    }, 1000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: `📎 Uploaded: ${file.name}`,
    };
    setMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `I've received "${file.name}". I'm analyzing the content now. Would you like me to generate a summary, flashcards, or a quiz from this?`,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    }, 1200);
  };

  const toggleVoice = () => {
    if (isListening) {
      setIsListening(false);
    } else {
      setIsListening(true);
      // Simulate voice recognition
      setTimeout(() => {
        setInput("What are the key concepts of photosynthesis?");
        setIsListening(false);
      }, 2000);
    }
  };

  const handleVideoSuggestions = () => {
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: "Show me video suggestions for this topic",
    };
    setMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Here are some recommended videos:\n\n🎬 **Crash Course: Photosynthesis** — 12 min\n🎬 **Khan Academy: Light Reactions** — 18 min\n🎬 **Organic Chemistry Tutor: Calvin Cycle** — 15 min\n\nWould you like me to find more specific videos?",
        type: "video-suggestion",
      };
      setMessages((prev) => [...prev, assistantMsg]);
    }, 1000);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] md:h-screen max-w-4xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 px-4 md:px-8 py-4 border-b border-border"
      >
        <button
          onClick={() => navigate(-1)}
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Go back"
        >
          <ArrowLeft size={20} strokeWidth={1.5} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Sparkles size={16} strokeWidth={1.5} className="text-primary" />
          </div>
          <div>
            <h1 className="text-body font-semibold text-foreground">Study Session</h1>
            <p className="text-micro text-muted-foreground">AI-powered assistant</p>
          </div>
        </div>
      </motion.div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-4">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] md:max-w-[70%] rounded-2xl px-4 py-3 ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground rounded-br-md"
                    : "bg-card border border-border text-foreground rounded-bl-md"
                }`}
              >
                <p className="text-small whitespace-pre-wrap">{msg.content}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      <div className="px-4 md:px-8 pb-2">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleVideoSuggestions}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border border-border text-small text-muted-foreground hover:text-foreground hover:border-primary/20 transition-colors whitespace-nowrap"
          >
            <Youtube size={14} strokeWidth={1.5} /> Video Suggestions
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setInput("Generate flashcards for this topic");
              handleSend();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border border-border text-small text-muted-foreground hover:text-foreground hover:border-primary/20 transition-colors whitespace-nowrap"
          >
            <Sparkles size={14} strokeWidth={1.5} /> Flashcards
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setInput("Quiz me on this topic");
              handleSend();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border border-border text-small text-muted-foreground hover:text-foreground hover:border-primary/20 transition-colors whitespace-nowrap"
          >
            <Sparkles size={14} strokeWidth={1.5} /> Quiz Me
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setInput("Generate a cheatsheet");
              handleSend();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border border-border text-small text-muted-foreground hover:text-foreground hover:border-primary/20 transition-colors whitespace-nowrap"
          >
            <Sparkles size={14} strokeWidth={1.5} /> Cheatsheet
          </motion.button>
        </div>
      </div>

      {/* Input Bar */}
      <div className="px-4 md:px-8 pb-4 md:pb-6">
        <div className="flex items-end gap-2 bg-card border border-border rounded-2xl px-4 py-3 focus-within:ring-2 focus-within:ring-ring transition-shadow">
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".pdf,.docx,.txt,.png,.jpg,.jpeg" />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="text-muted-foreground hover:text-foreground transition-colors p-1"
            aria-label="Attach file"
          >
            <Paperclip size={20} strokeWidth={1.5} />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder="Ask anything, type a topic, or upload a file..."
            className="flex-1 bg-transparent text-body text-foreground placeholder:text-muted-foreground focus:outline-none min-h-[24px]"
          />
          <button
            onClick={toggleVoice}
            className={`p-1 transition-colors ${isListening ? "text-destructive" : "text-muted-foreground hover:text-foreground"}`}
            aria-label={isListening ? "Stop listening" : "Voice input"}
          >
            {isListening ? (
              <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }}>
                <StopCircle size={20} strokeWidth={1.5} />
              </motion.div>
            ) : (
              <Mic size={20} strokeWidth={1.5} />
            )}
          </button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleSend}
            disabled={!input.trim()}
            className={`p-1.5 rounded-lg transition-colors ${input.trim() ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            aria-label="Send message"
          >
            <Send size={18} strokeWidth={1.5} />
          </motion.button>
        </div>
        <p className="text-center text-micro text-muted-foreground mt-2">
          AI can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
}
