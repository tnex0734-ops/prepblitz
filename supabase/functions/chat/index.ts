import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages, mode, model: requestedModel } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Model routing
    let model: string;
    if (requestedModel) {
      model = requestedModel;
    } else if (mode === "deep") {
      model = "openai/gpt-5";
    } else {
      model = "google/gemini-3-flash-preview";
    }

    // Try to get user context from RAG
    let ragContext = "";
    const authHeader = req.headers.get("authorization");
    if (authHeader) {
      try {
        const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
        const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
        const supabase = createClient(supabaseUrl, supabaseKey);

        // Get user from token
        const token = authHeader.replace("Bearer ", "");
        const { data: { user } } = await supabase.auth.getUser(token);

        if (user) {
          // Get the last user message for semantic search context
          const lastUserMsg = messages.filter((m: any) => m.role === "user").pop()?.content || "";

          // Simple keyword search on chunks (full vector search requires embedding the query)
          const { data: chunks } = await supabase
            .from("document_chunks")
            .select("content")
            .eq("user_id", user.id)
            .textSearch("content", lastUserMsg.split(" ").slice(0, 5).join(" & "), { type: "plain" })
            .limit(5);

          if (chunks && chunks.length > 0) {
            ragContext = "\n\n---\nRelevant context from the user's uploaded documents:\n" +
              chunks.map((c: any) => c.content).join("\n\n") +
              "\n---\n";
          }
        }
      } catch (e) {
        console.error("RAG context error:", e);
      }
    }

    const systemPrompt = `You are PrepBlitz, an expert AI study assistant for Gen Z students.

FORMATTING RULES (strict):
- Never write more than 3 sentences without a paragraph break.
- Use ### headings for sections (rendered in bold italic crimson).
- Use bullet lists with one idea per bullet. Keep bullets short.
- Use **bold** for key terms. Use \`code\` for formulas, variables, file names.
- Leave a blank line between paragraphs, headings, and lists.
- Be encouraging, clear, and focused on understanding & retention.

TASK BEHAVIOR:
- Flashcards: format as Q: / A: pairs.
- Quiz: multiple choice, mark the correct answer.
- Summary: comprehensive but concise, sectioned with ### headings.
- Step-by-step: numbered timeline using "### Step N: <Title>" then 1-3 sentences.${ragContext}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
