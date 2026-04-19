import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";

let initialized = false;

export default function MermaidDiagram({ chart }: { chart: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!initialized) {
      mermaid.initialize({
        startOnLoad: false,
        theme: "dark",
        themeVariables: {
          background: "transparent",
          primaryColor: "#F5A623",
          primaryTextColor: "#F5F5F5",
          primaryBorderColor: "#F5A623",
          lineColor: "#888",
          secondaryColor: "#1F1F1F",
          tertiaryColor: "#0D0D0D",
        },
        fontFamily: "Inter, sans-serif",
      });
      initialized = true;
    }
    let cancelled = false;
    const id = `m${Math.random().toString(36).slice(2, 9)}`;
    mermaid
      .render(id, chart)
      .then(({ svg }) => {
        if (!cancelled) {
          setSvg(svg);
          setError(null);
        }
      })
      .catch((e) => {
        if (!cancelled) setError(e.message || "Diagram error");
      });
    return () => {
      cancelled = true;
    };
  }, [chart]);

  if (error) {
    return (
      <div className="my-4 p-3 rounded-lg bg-secondary border border-border text-xs text-muted-foreground font-mono">
        Diagram could not render. Try regenerating.
      </div>
    );
  }
  return (
    <div
      ref={ref}
      className="my-4 p-4 rounded-lg bg-secondary/50 border border-border overflow-x-auto flex justify-center"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
