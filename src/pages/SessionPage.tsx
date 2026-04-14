import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, Youtube, ArrowLeft, Sparkles, Paperclip, StopCircle, Download, Save, ChevronDown, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import BlitzButton from "@/components/BlitzButton";
import FlashCard from "@/components/FlashCard";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  type?: "text" | "flashcards" | "quiz" | "video-suggestion" | "summary" | "cheatsheet";
  data?: any;
}

interface FlashcardData {
  question: string;
  answer: string;
}

interface VideoData {
  title: string;
  channel: string;
  views: string;
  duration: string;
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
  const [currentTopic, setCurrentTopic] = useState("");
  const [showMoreVideos, setShowMoreVideos] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const addAssistantMessage = (content: string, type?: Message["type"], data?: any) => {
    const msg: Message = {
      id: (Date.now() + Math.random()).toString(),
      role: "assistant",
      content,
      type,
      data,
    };
    setMessages((prev) => [...prev, msg]);
  };

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    if (!currentTopic) setCurrentTopic(trimmed);

    const lower = trimmed.toLowerCase();

    // Route to flashcards page
    if (lower.includes("flashcard")) {
      setTimeout(() => {
        const cards: FlashcardData[] = [
          { question: `What is the main concept of ${currentTopic || trimmed}?`, answer: `The fundamental principle underlying ${currentTopic || trimmed} involves key mechanisms and processes.` },
          { question: `Name the key components involved in ${currentTopic || trimmed}.`, answer: `The main components include primary elements, secondary structures, and supporting mechanisms.` },
          { question: `How does ${currentTopic || trimmed} relate to practical applications?`, answer: `It is applied in various fields including research, industry, and everyday problem-solving.` },
        ];
        addAssistantMessage(`Here are flashcards for "${currentTopic || trimmed}". Tap to flip!`, "flashcards", cards);
      }, 800);
      return;
    }

    // Route to quiz
    if (lower.includes("quiz")) {
      setTimeout(() => {
        navigate("/quiz");
      }, 500);
      return;
    }

    // Cheatsheet
    if (lower.includes("cheatsheet")) {
      setTimeout(() => {
        addAssistantMessage(
          `📋 **Cheatsheet: ${currentTopic || trimmed}**\n\n**Key Concepts:**\n• Core principle and definition\n• Main components and their roles\n• Important formulas and equations\n\n**Quick Tips:**\n• Focus on understanding relationships\n• Practice with real examples\n• Review edge cases\n\n**Common Mistakes:**\n• Confusing similar terms\n• Ignoring boundary conditions\n• Skipping fundamental steps`,
          "cheatsheet"
        );
      }, 800);
      return;
    }

    // Summary
    if (lower.includes("summar")) {
      setTimeout(() => {
        addAssistantMessage(
          `📝 **Summary: ${currentTopic || trimmed}**\n\n${currentTopic || trimmed} is a fundamental topic that covers key principles and mechanisms. The core concepts involve understanding relationships between components, applying formulas, and recognizing patterns.\n\nKey takeaways:\n• Understanding the foundational theory\n• Practical applications in problem-solving\n• Connections to related topics`,
          "summary"
        );
      }, 800);
      return;
    }

    // Default response
    setTimeout(() => {
      setCurrentTopic(trimmed);
      addAssistantMessage(`Here's what I found about "${trimmed}". What would you like me to do?\n\n• Generate **Flashcards** for interactive review\n• Create a **Quiz** to test your knowledge\n• Make a **Cheatsheet** for quick reference\n• Write a **Summary** of key concepts\n• Find **Video** lectures on this topic`);
    }, 800);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const userMsg: Message = { id: Date.now().toString(), role: "user", content: `📎 Uploaded: ${file.name}` };
    setMessages((prev) => [...prev, userMsg]);
    setCurrentTopic(file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " "));

    setTimeout(() => {
      addAssistantMessage(`I've received "${file.name}". What would you like me to do with it?\n\n• Generate a **Summary**\n• Create **Flashcards**\n• Build a **Quiz**\n• Make a **Cheatsheet**\n• Find related **Videos**`);
    }, 1000);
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

  const handleVideoSuggestions = () => {
    const topic = currentTopic || "study topic";
    const userMsg: Message = { id: Date.now().toString(), role: "user", content: `Show me video suggestions for ${topic}` };
    setMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      const videos: VideoData[] = [
        { title: `${topic} — Complete Explanation`, channel: "Khan Academy", views: "2.4M views", duration: "18 min" },
        { title: `${topic} Made Simple`, channel: "Crash Course", views: "1.8M views", duration: "12 min" },
        { title: `${topic} — Quick Revision`, channel: "Organic Chemistry Tutor", views: "950K views", duration: "15 min" },
        { title: `Advanced ${topic} Concepts`, channel: "Professor Dave", views: "720K views", duration: "22 min" },
        { title: `${topic} for Beginners`, channel: "3Blue1Brown", views: "3.1M views", duration: "20 min" },
      ];
      addAssistantMessage("Here are the top recommended videos:", "video-suggestion", videos);
    }, 800);
  };

  const handleQuickAction = (action: string) => {
    setInput(action);
    setTimeout(() => {
      const fakeEvent = { trim: () => action } as any;
      setInput("");
      const userMsg: Message = { id: Date.now().toString(), role: "user", content: action };
      setMessages((prev) => [...prev, userMsg]);

      const lower = action.toLowerCase();
      if (lower.includes("flashcard")) {
        setTimeout(() => {
          const cards: FlashcardData[] = [
            { question: `What is ${currentTopic}?`, answer: `${currentTopic} is a key concept involving fundamental principles and mechanisms.` },
            { question: `Why is ${currentTopic} important?`, answer: `It forms the foundation for understanding related topics and real-world applications.` },
            { question: `What are the key formulas for ${currentTopic}?`, answer: `The primary formulas involve relationships between core variables and constants.` },
          ];
          addAssistantMessage(`Here are flashcards for "${currentTopic}". Tap to flip!`, "flashcards", cards);
        }, 800);
      } else if (lower.includes("quiz")) {
        setTimeout(() => navigate("/quiz"), 500);
      } else if (lower.includes("cheatsheet")) {
        setTimeout(() => {
          addAssistantMessage(`📋 **Cheatsheet: ${currentTopic}**\n\n**Key Concepts:**\n• Core definitions\n• Important formulas\n• Step-by-step processes\n\n**Tips:**\n• Focus on fundamentals\n• Practice regularly`, "cheatsheet");
        }, 800);
      } else {
        setTimeout(() => {
          addAssistantMessage(`Here's information about "${action}" for ${currentTopic}.`);
        }, 800);
      }
    }, 100);
  };

  const renderMessage = (msg: Message) => {
    // Flashcards
    if (msg.type === "flashcards" && msg.data) {
      return (
        <div className="space-y-3">
          <p className="text-small mb-3">{msg.content}</p>
          <div className="space-y-3">
            {(msg.data as FlashcardData[]).map((card, i) => (
              <FlashCard key={i} question={card.question} answer={card.answer} compact />
            ))}
          </div>
        </div>
      );
    }

    // Video suggestions
    if (msg.type === "video-suggestion" && msg.data) {
      const videos = msg.data as VideoData[];
      const visibleVideos = showMoreVideos ? videos : videos.slice(0, 3);
      return (
        <div className="space-y-3">
          <p className="text-small mb-2">{msg.content}</p>
          {visibleVideos.map((video, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex gap-3 p-3 bg-secondary/50 rounded-xl hover:bg-secondary transition-colors cursor-pointer"
            >
              <div className="w-20 h-14 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Youtube size={20} strokeWidth={1.5} className="text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-small font-semibold text-foreground truncate">{video.title}</p>
                <p className="text-micro text-muted-foreground">{video.channel} · {video.views}</p>
                <p className="text-micro text-muted-foreground">{video.duration}</p>
              </div>
              <ExternalLink size={14} strokeWidth={1.5} className="text-muted-foreground shrink-0 mt-1" />
            </motion.div>
          ))}
          {videos.length > 3 && !showMoreVideos && (
            <button
              onClick={() => setShowMoreVideos(true)}
              className="flex items-center gap-1 text-small text-primary hover:underline"
            >
              <ChevronDown size={14} strokeWidth={1.5} /> Show {videos.length - 3} more
            </button>
          )}
        </div>
      );
    }

    // Cheatsheet / Summary with download
    if (msg.type === "cheatsheet" || msg.type === "summary") {
      return (
        <div>
          <p className="text-small whitespace-pre-wrap">{msg.content}</p>
          <div className="flex gap-2 mt-3">
            <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-secondary text-small text-foreground hover:bg-secondary/80 transition-colors">
              <Download size={14} strokeWidth={1.5} /> Download
            </button>
            <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-secondary text-small text-foreground hover:bg-secondary/80 transition-colors">
              <Save size={14} strokeWidth={1.5} /> Save
            </button>
          </div>
        </div>
      );
    }

    return <p className="text-small whitespace-pre-wrap">{msg.content}</p>;
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] md:h-screen max-w-4xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 px-4 md:px-8 py-4 border-b border-border"
      >
        <button onClick={() => navigate(-1)} className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Go back">
          <ArrowLeft size={20} strokeWidth={1.5} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Sparkles size={16} strokeWidth={1.5} className="text-primary" />
          </div>
          <div>
            <h1 className="text-body font-semibold text-foreground">Study Session</h1>
            <p className="text-micro text-muted-foreground">{currentTopic ? currentTopic : "AI-powered assistant"}</p>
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
                className={`max-w-[85%] md:max-w-[75%] rounded-2xl px-4 py-3 ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground rounded-br-md"
                    : "bg-card border border-border text-foreground rounded-bl-md"
                }`}
              >
                {renderMessage(msg)}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      <div className="px-4 md:px-8 pb-2">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <motion.button whileTap={{ scale: 0.95 }} onClick={handleVideoSuggestions}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border border-border text-small text-muted-foreground hover:text-foreground hover:border-primary/20 transition-colors whitespace-nowrap">
            <Youtube size={14} strokeWidth={1.5} /> Videos
          </motion.button>
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleQuickAction("Generate flashcards for " + (currentTopic || "this topic"))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border border-border text-small text-muted-foreground hover:text-foreground hover:border-primary/20 transition-colors whitespace-nowrap">
            <Sparkles size={14} strokeWidth={1.5} /> Flashcards
          </motion.button>
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleQuickAction("Quiz me on " + (currentTopic || "this topic"))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border border-border text-small text-muted-foreground hover:text-foreground hover:border-primary/20 transition-colors whitespace-nowrap">
            <Sparkles size={14} strokeWidth={1.5} /> Quiz Me
          </motion.button>
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleQuickAction("Generate a cheatsheet for " + (currentTopic || "this topic"))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border border-border text-small text-muted-foreground hover:text-foreground hover:border-primary/20 transition-colors whitespace-nowrap">
            <Sparkles size={14} strokeWidth={1.5} /> Cheatsheet
          </motion.button>
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleQuickAction("Summarize " + (currentTopic || "this topic"))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border border-border text-small text-muted-foreground hover:text-foreground hover:border-primary/20 transition-colors whitespace-nowrap">
            <Sparkles size={14} strokeWidth={1.5} /> Summary
          </motion.button>
        </div>
      </div>

      {/* Input Bar */}
      <div className="px-4 md:px-8 pb-4 md:pb-6">
        <div className="flex items-end gap-2 bg-card border border-border rounded-2xl px-4 py-3 focus-within:ring-2 focus-within:ring-ring transition-shadow">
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
