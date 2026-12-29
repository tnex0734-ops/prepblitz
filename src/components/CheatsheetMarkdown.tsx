import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import MermaidDiagram from "./MermaidDiagram";

export default function CheatsheetMarkdown({ content }: { content: string }) {
  return (
    <div className="cheatsheet-md prose prose-invert max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => <h1 className="text-2xl font-display font-bold text-primary mb-4">{children}</h1>,
          h2: ({ children }) => <h2 className="text-xl font-display font-semibold text-foreground mt-6 mb-3 border-b border-border pb-2">{children}</h2>,
          h3: ({ children }) => <h3 className="text-lg font-semibold text-foreground mt-4 mb-2">{children}</h3>,
          p: ({ children }) => <p className="text-body text-foreground/90 my-2 leading-relaxed">{children}</p>,
          ul: ({ children }) => <ul className="list-disc pl-5 my-2 space-y-1 text-foreground/90">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal pl-5 my-2 space-y-1 text-foreground/90">{children}</ol>,
          li: ({ children }) => <li className="text-small leading-relaxed">{children}</li>,
          strong: ({ children }) => <strong className="text-primary font-semibold">{children}</strong>,
          table: ({ children }) => (
            <div className="my-4 overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-small">{children}</table>
            </div>
          ),
          thead: ({ children }) => <thead className="bg-secondary">{children}</thead>,
          th: ({ children }) => <th className="px-3 py-2 text-left font-semibold text-foreground border-b border-border">{children}</th>,
          td: ({ children }) => <td className="px-3 py-2 border-b border-border/50 text-foreground/90">{children}</td>,
          code: ({ className, children, ...props }: any) => {
            const text = String(children).replace(/\n$/, "");
            const lang = /language-(\w+)/.exec(className || "")?.[1];
            const isBlock = Boolean(lang) || String(children).includes("\n");
            if (isBlock && lang === "mermaid") {
              return <MermaidDiagram chart={text} />;
            }
            if (!isBlock) {
              return (
                <code className="px-1.5 py-0.5 rounded bg-secondary text-primary font-mono text-xs" {...props}>
                  {children}
                </code>
              );
            }
            return (
              <pre className="my-3 p-3 rounded-lg bg-secondary border border-border overflow-x-auto">
                <code className="font-mono text-xs text-foreground/90">{children}</code>
              </pre>
            );
          },
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-primary pl-3 my-3 text-muted-foreground italic">{children}</blockquote>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
