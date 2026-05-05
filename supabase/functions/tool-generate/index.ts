import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const PROMPTS: Record<string, string> = {
  summary: `You are PrepBlitz Summary. Create a clear, structured study summary using ### section headings, short paragraphs, and bullet points. Highlight key terms in **bold**. Be concise but comprehensive.`,
  flashcards: `You are PrepBlitz Flashcards. Generate 8-12 flashcards from the content. Output ONLY this format, one card per pair:\nQ: <question>\nA: <answer>\n\n(blank line between cards). Keep questions specific and answers concise.`,
  quiz: `You are PrepBlitz Quiz. Generate 5 multiple-choice questions. Output strict JSON only (no markdown, no prose), shape: {"questions":[{"q":"...","options":["A","B","C","D"],"correctIndex":0,"explanation":"..."}]}.`,
  cheatsheet: `You are PrepBlitz Cheatsheet. Produce a dense, well-organized markdown cheatsheet using ## headings, bullet lists, **bold** key terms, and \`code\` for formulas. Max 600 words.`,
  script: `You are PrepBlitz Audiobook narrator. Convert the source into a clean, conversational spoken script. NO markdown, NO headings, NO bullets, NO special characters. Use natural transitions and short sentences suitable for text-to-speech. Aim for 300-500 words.`,
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { tool, content, topic } = await req.json();
    const systemPrompt = PROMPTS[tool];
    if (!systemPrompt) {
      return new Response(JSON.stringify({ error: "Unknown tool" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const userMsg = content
      ? `Source material:\n\n${String(content).slice(0, 12000)}`
      : `Topic: ${topic}`;

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMsg },
        ],
      }),
    });

    if (resp.status === 429) {
      return new Response(JSON.stringify({ error: "Rate limit. Try again in a moment." }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (resp.status === 402) {
      return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
        status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!resp.ok) {
      const t = await resp.text();
      console.error("AI gateway error", resp.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await resp.json();
    const output = data.choices?.[0]?.message?.content || "";
    return new Response(JSON.stringify({ output }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("tool-generate error", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
