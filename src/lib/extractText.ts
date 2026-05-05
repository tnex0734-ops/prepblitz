// Client-side text extraction for PDF / DOCX / TXT / MD
export async function extractText(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase();
  try {
    if (ext === "txt" || ext === "md") return await file.text();
    if (ext === "docx") {
      const mammoth = await import("mammoth");
      const buf = await file.arrayBuffer();
      const r = await mammoth.extractRawText({ arrayBuffer: buf });
      return (r.value || "").trim();
    }
    if (ext === "pdf") {
      const { pdfjs } = await import("react-pdf");
      const buf = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: buf }).promise;
      let text = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const tc = await page.getTextContent();
        text += tc.items.map((it: any) => it.str).join(" ") + "\n\n";
      }
      return text.trim();
    }
  } catch (e) {
    console.error("extractText failed", e);
  }
  return "";
}
