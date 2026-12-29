import { useState } from "react";
import { motion } from "framer-motion";
import { Layers, Save } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import ToolWorkspace from "@/components/tools/ToolWorkspace";
import ToolInput from "@/components/tools/ToolInput";
import FlashCard from "@/components/FlashCard";
import { generateToolWithFallback } from "@/lib/demoAi";
import { demoStore, useDemoStore } from "@/lib/demoStore";

interface Card {
  question: string;
  answer: string;
}

function parseFlashcards(raw: string): Card[] {
  const jsonMatch = raw.match(/\[[\s\S]*\]/);
  if (jsonMatch) {
    try {
      const arr = JSON.parse(jsonMatch[0]);
      if (Array.isArray(arr) && arr.length) {
        return arr
          .map((item: unknown) => {
            const c = item as Record<string, unknown>;
            const q = String(c.front ?? c.question ?? c.q ?? "");
            const a = String(c.back ?? c.answer ?? c.a ?? "");
            return { question: q, answer: a };
          })
          .filter((c) => c.question && c.answer);
      }
    } catch {
      // Fallback to Q:/A: parser below
    }
  }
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
  const { flashcards: savedCards } = useDemoStore();
  const [source, setSource] = useState<{ text: string; name: string }>({ text: "", name: "" });
  const [cards, setCards] = useState<Card[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const generate = async () => {
    if (!source.text) return;
    setIsGenerating(true);
    setCards([]);
    try {
      const isTopic = source.name === "topic";
      const out = await generateToolWithFallback("flashcards", {
        content: isTopic ? "" : source.text,
        topic: isTopic ? source.text : undefined,
      });
      const parsed = parseFlashcards(out);
      if (!parsed.length) throw new Error("Couldn't parse cards — try again");
      setCards(parsed);
    } catch (e: unknown) {
      toast({ title: "Generation failed", description: e instanceof Error ? e.message : "Try again", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  const saveAll = () => {
    demoStore.saveFlashcards(cards, source.name || "Demo Deck");
    toast({ title: `Saved ${cards.length} flashcards`, description: "Added to your local demo deck (+XP)." });
  };

  const status = isGenerating ? "generating" : cards.length ? "complete" : "idle";

  return (
    <ToolWorkspace icon={Layers} name="Flashcards" description="Generate flippable Q&A cards from your content." status={status}>
      <ToolInput
        onReady={(text, name) => setSource({ text, name })}
        onGenerate={generate}
        isGenerating={isGenerating}
        hasOutput={!!cards.length}
        generateLabel="Generate Cards"
      />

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
          <button
            onClick={saveAll}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-small hover:brightness-110 transition-all"
          >
            <Save size={15} strokeWidth={1.5} /> Save all {cards.length} cards
          </button>
        </>
      )}

      {!isGenerating && cards.length === 0 && savedCards.length > 0 && (
        <div className="space-y-3 pt-2">
          <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-muted-foreground">
            Saved Demo Deck ({savedCards.length}) · Tap any card to flip
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {savedCards.slice(0, 4).map((c) => (
              <FlashCard key={c.id} question={c.question} answer={c.answer} compact />
            ))}
          </div>
        </div>
      )}
    </ToolWorkspace>
  );
}
