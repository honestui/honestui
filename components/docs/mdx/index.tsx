import { ForHtml, ForReact, FrameworkBinding, FrameworkExample, FrameworkName, FrameworkSection, FrameworkSetup } from "@/components/docs/layout/framework-docs";
// Some of mdx components are taken from @shadcn official repo

import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionPanel,
} from "@/components/ui/accordion";
import { ApiTable, ApiRow, ApiHeading } from "./components/api-reference";
import { Anatomy, AnatomyItem } from "./components/anatomy";
import { Step, Steps, StepTitle, StepContent, StepDescription } from "./components/steps";
import { CodeCollapsibleWrapper } from "../component/code-collapsible-wrapper";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { ComponentPreview } from "../component/component-preview";
import { H1, H2, H3, H4, H5, H6 } from "./components/headings";
import { ComponentSource } from "../component/component-source";
import { stripCodeAnnotations } from "@/lib/highlight-code";
import { Description, P, Strong } from "./components/text";
import { ShowcaseGrid } from "./components/showcase-grid";
import { GenerativeSample } from "../ai/generative-gallery/generative-sample";
import { BlockGallery } from "../marketing/block-gallery";
import { BlockPreview } from "../marketing/block-preview";
import { ExamplesGrid } from "../examples/examples-grid";
import { CommandBlock } from "./components/command-block";
import { Alert, AlertContent } from "./components/alert";
import { Table, Tr, Th, Td } from "./components/table";
import { LinkedCard } from "./components/linked-card";
import { Blockquote } from "./components/blockquote";
import { Img, MDXImage } from "./components/image";
import CopyButton from "./components/copy-button";
import { CliBlock } from "./components/cli-block";
import { Ul, Ol, Li } from "./components/lists";
import { CodeTabs } from "../component/code-tabs";
import { A, MDXLink } from "./components/link";
import type { MDXComponents } from "mdx/types";
import { CodeBlock } from "./components/code";
import { Kbd } from "./components/kbd";
import { Hr } from "./components/hr";
import { TokenTable } from "./components/token-table";
import { cn } from "@/lib/utils";

// A flat, borderless chip. No horizontal margin: it sits in the
// sentence like a word, so punctuation after it stays attached.
export const inlineCodeClass =
  "relative rounded-[var(--hui-radius-1)] bg-[var(--hui-color-background-neutral-primary)] px-[0.35em] py-[0.15em] font-mono text-[0.85em] font-normal text-[var(--hui-color-foreground-base-primary)] outline-none [box-decoration-break:clone] sm:whitespace-nowrap";

export const mdxComponents: MDXComponents = {
  ForHtml,
  ForReact,
  FrameworkBinding,
  FrameworkExample,
  FrameworkName,
  FrameworkSection,
  FrameworkSetup,
  Tab: ({ className, ...props }: React.ComponentProps<"div">) => (
    <div className={cn(className)} {...props} />
  ),
  Tabs: ({ className, ...props }: React.ComponentProps<typeof Tabs>) => {
    return <Tabs className={cn(className)} {...props} />;
  },
  TabsList: ({ className, ...props }: React.ComponentProps<typeof TabsList>) => (
    <TabsList className={className} {...props} />
  ),
  TabsPanel: ({ className, ...props }: React.ComponentProps<typeof TabsPanel>) => (
    <TabsPanel
      className={cn(
        "relative [&_h3]:text-base [&_h3]:font-medium *:[figure]:first:mt-0 [&>.steps]:mt-6",
        className,
      )}
      {...props}
    />
  ),
  TabsTab: ({ className, ...props }: React.ComponentProps<typeof TabsTab>) => (
    <TabsTab className={className} {...props} />
  ),
  pre: ({ className, children, ...props }: React.ComponentProps<"pre">) => {
    return (
      <div className="group relative mt-6 rounded-[var(--hui-radius-code-block,14px)] bg-[var(--hui-color-background-neutral-primary)] p-1">
        <pre
          className={cn(
            "no-scrollbar bg-background min-w-0 overflow-x-auto rounded-[var(--hui-radius-code-block-inner,10px)] border-[0.5px] border-[var(--hui-color-border-base-primary)] py-3.5 text-[.8125rem] outline-none has-data-highlighted-line:px-0 has-data-line-numbers:px-0 has-data-[slot=tabs]:p-0 [&>code]:px-0!",
            className,
          )}
          {...props}
        >
          {children}
        </pre>
      </div>
    );
  },
  code: ({
    className,
    __raw__,
    ...props
  }: React.ComponentProps<"code"> & {
    __raw__?: string;
    __src__?: string;
    __npm__?: string;
    __yarn__?: string;
    __pnpm__?: string;
    __bun__?: string;
  }) => {
    // Inline Code.
    if (typeof props.children === "string") {
      return (
        <code
          className={cn(
            inlineCodeClass,
            className,
          )}
          {...props}
        />
      );
    }

    // Default codeblock.
    const cleanedCode = __raw__ ? stripCodeAnnotations(__raw__) : "";
    const isSingleLine = cleanedCode ? cleanedCode.split("\n").length === 1 : false;

    return (
      <>
        {cleanedCode && (
          <CopyButton
            withBlurBg
            className={cn(
              "absolute top-2 right-2 z-10 opacity-0 transition-opacity group-hover:opacity-100",
              isSingleLine && "top-4",
            )}
            code={cleanedCode}
          />
        )}
        <code {...props} />
      </>
    );
  },
  h1: H1,
  h2: H2,
  h3: H3,
  h4: H4,
  h5: H5,
  h6: H6,
  a: A,
  p: P,
  strong: Strong,
  ul: Ul,
  ol: Ol,
  li: Li,
  blockquote: Blockquote,
  img: Img,
  hr: Hr,
  table: Table,
  tr: Tr,
  th: Th,
  td: Td,
  Step: (props: React.ComponentProps<typeof Step>) => <Step {...props} data-step />,
  Steps,
  StepTitle,
  StepContent,
  StepDescription,
  Image: MDXImage,
  Link: MDXLink,
  LinkedCard,
  Kbd,
  CliBlock,
  CommandBlock,
  CodeBlock,
  Description,
  CodeCollapsibleWrapper,
  CodeTabs,
  ComponentPreview,
  ComponentSource,
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  Alert,
  AlertContent,
  ApiTable,
  ApiRow,
  ApiHeading,
  Anatomy,
  AnatomyItem,
  ShowcaseGrid,
  GenerativeSample,
  ExamplesGrid,
  BlockGallery,
  BlockPreview,
  TokenTable,
};
