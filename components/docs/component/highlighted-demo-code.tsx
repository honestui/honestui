"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function HighlightedDemoCode({
  code,
  language,
  className,
}: {
  code: string;
  language: string;
  className?: string;
}) {
  const [highlighted, setHighlighted] = useState<{ code: string; language: string; html: string }>();
  const grammar = language === "django" ? "jinja" : language;

  useEffect(() => {
    let cancelled = false;
    import("@/lib/highlight-code")
      .then(({ highlightCode }) => highlightCode(code, grammar, { showLineNumbers: false }))
      .then((html) => {
        if (!cancelled) setHighlighted({ code, language, html });
      })
      .catch(() => {
        // The plain source remains readable if the highlighter cannot load.
      });
    return () => { cancelled = true; };
  }, [code, grammar, language]);

  const html = highlighted?.code === code && highlighted.language === language ? highlighted.html : undefined;
  return (
    <div
      className={cn("font-mono text-[.8125rem] leading-6", className)}
      data-language={language}
      data-rehype-pretty-code-figure=""
      tabIndex={0}
    >
      {html ? <div dangerouslySetInnerHTML={{ __html: html }} /> : (
        <pre className="no-scrollbar min-w-0 overflow-x-auto px-4 py-3.5">
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
}
