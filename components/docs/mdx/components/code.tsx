import { highlightCode, stripCodeAnnotations } from "@/lib/highlight-code";
import { getIconForLanguageExtension } from "@/assets/language/icons";
import CopyButton from "./copy-button";
import styles from "@/components/docs/mdx/docs-page.module.css";
import { cn } from "@/lib/utils";

export async function CodeBlock({
  code,
  language,
  title,
  className,
  copyButton = true,
  showLineNumbers = true,
  withWrapper = false,
  wrapperClassName,
}: {
  code: string;
  language: string;
  title?: string | undefined;
  className?: string;
  copyButton?: boolean;
  showLineNumbers?: boolean;
  withWrapper?: boolean;
  wrapperClassName?: string;
}) {
  const cleanedCode = stripCodeAnnotations(code);
  const highlightedCode = await highlightCode(code, language, {
    showLineNumbers,
  });

  if (withWrapper) {
    return (
      <figure className={cn(styles.code, wrapperClassName)} data-rehype-pretty-code-figure="">
        <figcaption className={styles.codeHead} data-language={language} data-rehype-pretty-code-title="">
          {getIconForLanguageExtension(language)}
          <span>{title}</span>
        </figcaption>
        {copyButton && (
          <span className={styles.copy}>
            <CopyButton code={cleanedCode} />
          </span>
        )}
        <div className={className} dangerouslySetInnerHTML={{ __html: highlightedCode }} />
      </figure>
    );
  }

  return (
    <figure className="relative" data-rehype-pretty-code-figure="">
      {title && (
        <figcaption
          className="text-muted-foreground/50 flex items-center gap-1.5 text-xs [&_svg]:size-3.5"
          data-language={language}
          data-rehype-pretty-code-title=""
        >
          {getIconForLanguageExtension(language)}
          <span className="font-mono">{title}</span>
        </figcaption>
      )}
      {copyButton && (
        <div className="sticky top-0 z-10 flex h-0 justify-end">
          <CopyButton withBlurBg code={cleanedCode} className="mt-2 mr-2" />
        </div>
      )}
      <div className={cn("", className)} dangerouslySetInnerHTML={{ __html: highlightedCode }} />
    </figure>
  );
}
