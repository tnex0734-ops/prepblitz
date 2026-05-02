import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { encode as encodeBase64 } from "https://deno.land/std@0.168.0/encoding/base64.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Hard ceiling to protect the worker. Files under this go through inline base64.
// Files larger than INLINE_MAX but under HARD_MAX are sent to the AI gateway via signed URL.
const INLINE_MAX_BYTES = 3 * 1024 * 1024;   // 3MB - safe for in-memory base64
const HARD_MAX_BYTES = 25 * 1024 * 1024;    // 25MB - absolute upper bound

function chunkText(text: string, chunkSize = 500, overlap = 50): string[] {
  const chunks: string[] = [];
  let start = 0;
  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push(text.slice(start, end));
    start = end - overlap;
    if (start >= text.length) break;
  }
  return chunks;
}

async function processFile(opts: {
  supabase: ReturnType<typeof createClient>;
  userId: string;
  filePath: string;
  fileName: string;
  fileSize?: number;
  lovableKey: string;
}) {
  const { supabase, userId, filePath, fileName, fileSize, lovableKey } = opts;
  try {
    const fileType = fileName.split(".").pop()?.toLowerCase();

    if (fileType !== "txt" && fileType !== "md" && fileType !== "pdf" && fileType !== "png" && fileType !== "jpg" && fileType !== "jpeg") {
      console.log("Skipping unsupported ingest file type:", fileType);
      return;
    }

    let textContent = "";

    if (fileType === "txt" || fileType === "md") {
      const { data: fileData, error } = await supabase.storage.from("uploads").download(filePath);
      if (error || !fileData) {
        console.error("Download failed", error);
        return;
      }
      textContent = await fileData.text();
    } else {
      const mimeType = fileType === "pdf" ? "application/pdf" : `image/${fileType === "jpg" ? "jpeg" : fileType}`;
      const useSignedUrl = typeof fileSize === "number" && fileSize > INLINE_MAX_BYTES;

      let imageUrl: string;
      if (useSignedUrl) {
        // Avoid loading the file into worker memory - hand the AI gateway a signed URL.
        const { data: signed, error: signErr } = await supabase.storage
          .from("uploads")
          .createSignedUrl(filePath, 60 * 10);
        if (signErr || !signed?.signedUrl) {
          console.error("Signed URL failed", signErr);
          return;
        }
        imageUrl = signed.signedUrl;
      } else {
        const { data: fileData, error } = await supabase.storage.from("uploads").download(filePath);
        if (error || !fileData) {
          console.error("Download failed", error);
          return;
        }
        const buf = new Uint8Array(await fileData.arrayBuffer());
        const base64 = encodeBase64(buf);
        imageUrl = `data:${mimeType};base64,${base64}`;
      }

      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${lovableKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [{
            role: "user",
            content: [
              { type: "text", text: "Extract ALL text content from this document. Include all text, headings, formulas, dates, names, and key terms. Return the raw text content only, no commentary." },
              { type: "image_url", image_url: { url: imageUrl } },
            ],
          }],
        }),
      });

      if (!response.ok) {
        console.error("AI gateway error:", response.status, await response.text());
        return;
      }
      const result = await response.json();
      textContent = result.choices?.[0]?.message?.content || "";
    }

    if (!textContent) return;

    const chunks = chunkText(textContent);
    const inserts = chunks.map((content) => ({
      user_id: userId,
      content,
      metadata: { source: fileName, type: fileType },
    }));
    const { error: insertError } = await supabase.from("document_chunks").insert(inserts);
    if (insertError) console.error("Insert error:", insertError);
    else console.log(`Ingested ${chunks.length} chunks from ${fileName}`);
  } catch (e) {
    console.error("Background ingest error:", e);
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;

    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace("Bearer ", "");
    const { data: { user } } = await supabase.auth.getUser(token);
    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { filePath, fileName, fileSize } = await req.json();
    if (!filePath || !fileName) {
      return new Response(JSON.stringify({ error: "filePath and fileName required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const fileType = fileName.split(".").pop()?.toLowerCase();
    if ((fileType === "pdf" || fileType === "png" || fileType === "jpg" || fileType === "jpeg") && typeof fileSize === "number" && fileSize > HARD_MAX_BYTES) {
      return new Response(JSON.stringify({ error: "File exceeds 25MB limit" }), {
        status: 413, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // @ts-ignore EdgeRuntime is provided by Supabase Edge Runtime
    EdgeRuntime.waitUntil(processFile({
      supabase, userId: user.id, filePath, fileName, fileSize, lovableKey: LOVABLE_API_KEY,
    }));

    return new Response(JSON.stringify({ success: true, status: "processing" }), {
      status: 202, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ingest error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
