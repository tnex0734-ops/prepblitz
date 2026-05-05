import { useState } from "react";
import { motion } from "framer-motion";
import { Layers, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import ToolWorkspace from "@/components/tools/ToolWorkspace";
import ToolInput from "@/components/tools/ToolInput";
import FlashCard from "@/components/FlashCard";

interface Card { question: string; answer: string; }

function parseFlashcards(raw: string): Card[] {
  // Try JSON first
  const jsonMatch = raw.match(/\[[\s\S]*\]/);
  if (jsonMatch) {
    try {
      const arr = JSON.parse(jsonMatch[0]);
      if (Array.isArray(arr) && arr.length) {
        return arr.map((c: any) => ({
          question: c.front || c.question || c.q || "",
          answer: c.back || c.answer || c.a || "",
        })).filter(c => c.question && c.answer);
      }
    } catch {}
  }
  // Q:/A: format fallback
  const cards: Card[] = [];
  const blocks = raw.split(/\n\s*\n/);
  for (const b of blocks) {
    const q = b.match(/Q:\s*(.+)/i)?.[1]?.trim();
    const a = b.match(/A:\s*([\s\S]+)/i)?.[1]?.trim();
    if (q && a) cards.push({ question: q, answer: a });
  }
  return cards;
}

export default function FlashcardsPage() {
  const [source, setSource] = useState<{ text: string; name: string }>({ text: "", name: "" });
  const [cards, setCards] = useState<Card[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const generate = async () => {
    if (!source.text) return;
    setIsGenerating(true); setCards([]);
    try {
      const isTopic = source.name === "topic";
      const { data, error } = await supabase.functions.invoke("tool-generate", {
        body: { tool: "flashcards", content: isTopic ? "" : source.text, topic: isTopic ? source.text : undefined },
      });
      if (error) throw error;
      const parsed = parseFlashcards((data as any)?.output || "");
      if (!parsed.length) throw new Error("Couldn't parse cards — try again");
      setCards(parsed);
    } catch (e: any) {
      toast({ title: "Generation failed", description: e.message, variant: "destructive" });
    } finally { setIsGenerating(false); }
  };

  const saveAll = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast({ title: "Sign in to save", variant: "destructive" }); return; }
    const rows = cards.map(c => ({ user_id: user.id, question: c.question, answer: c.answer }));
    const { error } = await supabase.from("flashcards").insert(rows);
    if (error) toast({ title: "Save failed", description: error.message, variant: "destructive" });
    else toast({ title: `Saved ${cards.length} flashcards` });
  };

  const status = isGenerating ? "generating" : cards.length ? "complete" : "idle";

  return (
    <ToolWorkspace icon={Layers} name="Flashcards" description="Generate flippable Q&A cards from your content." status={status}>
      <ToolInput onReady={(text, name) => setSource({ text, name })} onGenerate={generate} isGenerating={isGenerating} hasOutput={!!cards.length} generateLabel="Generate Cards" />

      {isGenerating && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-40 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      )}

      {!isGenerating && cards.length > 0 && (
        <>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {cards.map((c, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <FlashCard question={c.question} answer={c.answer} compact />
              </motion.div>
            ))}
          </motion.div>
          <button onClick={saveAll} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-small hover:brightness-110 transition-all">
            <Save size={15} strokeWidth={1.5} /> Save all {cards.length} cards
          </button>
        </>
      )}
    </ToolWorkspace>
  );
}
