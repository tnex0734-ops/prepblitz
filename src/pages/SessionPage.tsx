import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, Youtube, ArrowLeft, Sparkles, Paperclip, StopCircle, Download, Save, ChevronDown, ExternalLink, Zap, Brain } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { supabase } from "@/integrations/supabase/client";
import BlitzButton from "@/components/BlitzButton";
import FlashCard from "@/components/FlashCard";
import SessionTimer from "@/components/SessionTimer";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  type?: "text" | "flashcards" | "quiz" | "video-suggestion" | "summary" | "cheatsheet";
  data?: any;
}

interface FlashcardData { question: string; answer: string; }
interface VideoData { title: string; channel: string; views: string; duration: string; }

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;

export default function SessionPage() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([
    { id: "welcome", role: "assistant", content: "Hey! Upload a document, type a topic, or ask me anything. I can generate summaries, flashcards, quizzes, and more." },
  ]);
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTopic, setCurrentTopic] = useState("");
  const [showMoreVideos, setShowMoreVideos] = useState(false);
  const [mode, setMode] = useState<"fast" | "deep">("fast");
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const streamChat = useCallback(async (allMessages: { role: string; content: string }[], model?: string) => {
    setIsLoading(true);
    let assistantSoFar = "";

    const upsert = (chunk: string) => {
      assistantSoFar += chunk;
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant" && last.id === "streaming") {
          return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: assistantSoFar } : m);
        }
        return [...prev, { id: "streaming", role: "assistant", content: assistantSoFar }];
      });
    };

    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: allMessages, mode, model }),
      });

      if (!resp.ok || !resp.body) {
        const errText = await resp.text();
        upsert("Sorry, I couldn't process that request. Please try again.");
        setIsLoading(false);
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) upsert(content);
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }

      // Finalize
      setMessages(prev => prev.map(m => m.id === "streaming" ? { ...m, id: Date.now().toString() } : m));
    } catch (e) {
      upsert("An error occurred. Please try again.");
    }
    setIsLoading(false);
  }, [mode]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: trimmed };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    if (!currentTopic) setCurrentTopic(trimmed);

    const allMsgs = [...messages, userMsg]
      .filter(m => m.role === "user" || m.role === "assistant")
      .map(m => ({ role: m.role, content: m.content }));

    await streamChat(allMsgs);
  };

  const handleStepByStep = async () => {
    if (!currentTopic || isLoading) return;
    const content = `Explain step-by-step: ${currentTopic}. Format the response as a numbered vertical timeline. Each step must start with "### Step N: <Title>" on its own line, followed by 1-3 short sentences. Leave a blank line between steps.`;
    const userMsg: Message = { id: Date.now().toString(), role: "user", content: `Explain step-by-step: ${currentTopic}` };
    setMessages(prev => [...prev, userMsg]);

    const allMsgs = [...messages, { role: "user", content }].map(m => ({ role: m.role, content: m.content }));
    await streamChat(allMsgs, "openai/gpt-5");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const userMsg: Message = { id: Date.now().toString(), role: "user", content: `📎 Uploaded: ${file.name}` };
    setMessages(prev => [...prev, userMsg]);
    setCurrentTopic(file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " "));

    // Upload to storage and ingest
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const path = `${user.id}/${Date.now()}_${file.name}`;
      await supabase.storage.from("uploads").upload(path, file);

      // Call ingest function
      try {
        await supabase.functions.invoke("ingest", {
          body: { filePath: path, fileName: file.name },
        });
      } catch (err) {
        console.error("Ingest error:", err);
      }
    }

    setMessages(prev => [...prev, {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: `I've received "${file.name}" and I'm processing it. What would you like me to do?\n\n• Generate a **Summary**\n• Create **Flashcards**\n• Build a **Quiz**\n• Make a **Cheatsheet**\n• Find related **Videos**`,
    }]);
  };

  const toggleVoice = () => {
    if (isListening) {
      setIsListening(false);
    } else {
      setIsListening(true);
      setTimeout(() => {
        setInput(`Explain the key concepts of ${currentTopic || "this topic"}`);
        setIsListening(false);
      }, 2000);
    }
  };

  const renderMessage = (msg: Message) => {
    if (msg.type === "flashcards" && msg.data) {
      return (
        <div className="space-y-3">
          <p className="text-small mb-3">{msg.content}</p>
          {(msg.data as FlashcardData[]).map((card, i) => (
            <FlashCard key={i} question={card.question} answer={card.answer} compact />
          ))}
        </div>
      );
    }

    if (msg.type === "video-suggestion" && msg.data) {
      const videos = msg.data as VideoData[];
      const visible = showMoreVideos ? videos : videos.slice(0, 3);
      return (
        <div className="space-y-3">
          <p className="text-small mb-2">{msg.content}</p>
          {visible.map((v, i) => (
            <div key={i} className="flex gap-3 p-3 border border-border rounded-lg hover:border-primary/30 transition-colors cursor-pointer">
              <div className="w-20 h-14 rounded bg-secondary flex items-center justify-center shrink-0">
                <Youtube size={20} strokeWidth={1.5} className="text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-small font-semibold text-foreground truncate">{v.title}</p>
                <p className="text-[11px] text-muted-foreground">{v.channel} · {v.views}</p>
                <p className="text-[11px] text-muted-foreground">{v.duration}</p>
              </div>
              <ExternalLink size={14} strokeWidth={1.5} className="text-muted-foreground shrink-0 mt-1" />
            </div>
          ))}
          {videos.length > 3 && !showMoreVideos && (
            <button onClick={() => setShowMoreVideos(true)} className="flex items-center gap-1 text-small text-primary hover:underline">
              <ChevronDown size={14} strokeWidth={1.5} /> Show {videos.length - 3} more
            </button>
          )}
        </div>
      );
    }

    if (msg.type === "cheatsheet" || msg.type === "summary") {
      return (
        <div>
          <div className="chat-prose">
            <ReactMarkdown>{msg.content}</ReactMarkdown>
          </div>
          <div className="flex gap-2 mt-3">
            <button className="flex items-center gap-1 px-3 py-1.5 rounded border border-border text-small text-foreground hover:border-primary/30 transition-colors">
              <Download size={14} strokeWidth={1.5} /> Download
            </button>
            <button className="flex items-center gap-1 px-3 py-1.5 rounded border border-border text-small text-foreground hover:border-primary/30 transition-colors">
              <Save size={14} strokeWidth={1.5} /> Save
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="chat-prose">
        <ReactMarkdown>{msg.content}</ReactMarkdown>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] md:h-screen max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-border">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Go back">
            <ArrowLeft size={20} strokeWidth={1.5} />
          </button>
          <div>
            <h1 className="text-body font-semibold text-foreground font-display tracking-tight">{currentTopic || "Study Session"}</h1>
          </div>
        </div>
        <SessionTimer onTimeUpdate={setSessionSeconds} />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 space-y-5">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className={`${msg.role === "user" ? "max-w-[85%] rounded-lg px-4 py-3 bg-primary text-primary-foreground" : "w-full text-foreground"}`}>
                {renderMessage(msg)}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <div className="flex justify-start">
            <div className="border border-border rounded-lg px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-primary/60 animate-pulse" />
                <div className="w-2 h-2 rounded-full bg-primary/40 animate-pulse" style={{ animationDelay: "0.2s" }} />
                <div className="w-2 h-2 rounded-full bg-primary/20 animate-pulse" style={{ animationDelay: "0.4s" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      <div className="px-4 md:px-8 pb-2">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <button onClick={handleStepByStep} disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-primary/40 text-small text-primary hover:bg-primary/10 transition-colors whitespace-nowrap disabled:opacity-50">
            <Brain size={14} strokeWidth={1.5} /> Step-by-Step
          </button>
          <button onClick={() => !isLoading && setInput("Generate flashcards for " + (currentTopic || "this topic"))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-border text-small text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors whitespace-nowrap">
            <Sparkles size={14} strokeWidth={1.5} /> Flashcards
          </button>
          <button onClick={() => !isLoading && setInput("Quiz me on " + (currentTopic || "this topic"))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-border text-small text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors whitespace-nowrap">
            <Sparkles size={14} strokeWidth={1.5} /> Quiz Me
          </button>
          <button onClick={() => !isLoading && setInput("Summarize " + (currentTopic || "this topic"))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-border text-small text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors whitespace-nowrap">
            <Sparkles size={14} strokeWidth={1.5} /> Summary
          </button>
        </div>
      </div>

      {/* Input Bar */}
      <div className="px-4 md:px-8 pb-4 md:pb-6">
        <div className="flex items-end gap-2 border border-border rounded-lg px-4 py-3 focus-within:ring-1 focus-within:ring-ring transition-shadow bg-card">
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".pdf,.docx,.txt,.png,.jpg,.jpeg" />
          <button onClick={() => fileInputRef.current?.click()} className="text-muted-foreground hover:text-foreground transition-colors p-1" aria-label="Attach file">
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
          {/* Mode toggle */}
          <div className="flex items-center rounded border border-border text-[11px] font-medium overflow-hidden shrink-0">
            <button onClick={() => setMode("fast")} className={`px-2 py-1 flex items-center gap-1 transition-colors ${mode === "fast" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              <Zap size={10} /> Fast
            </button>
            <button onClick={() => setMode("deep")} className={`px-2 py-1 flex items-center gap-1 transition-colors ${mode === "deep" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              <Brain size={10} /> Deep
            </button>
          </div>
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
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className={`p-1.5 rounded transition-colors ${input.trim() && !isLoading ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            aria-label="Send message"
          >
            <Send size={18} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
