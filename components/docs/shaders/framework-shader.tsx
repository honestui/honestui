"use client";

import { Children, cloneElement, createElement, isValidElement, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useConfig } from "@/hooks/use-config";
import { getDocsFramework, getFrameworkExample } from "@/lib/docs-frameworks";
import type { HuiShader } from "@/package/honestui/src/embeds/shader";

const embedPath = "/_hui-docs/embeds/shaders.js";

function kebab(value: string) {
  return value.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

function shaderName(exportName: string) {
  return exportName === "DitherShader" ? "dither" : kebab(exportName);
}

function htmlAttribute(value: unknown) {
  return (typeof value === "string" ? value : JSON.stringify(value) ?? "")
    .replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;")
    .replaceAll("{", "&#123;").replaceAll("}", "&#125;");
}

function shaderContentMarkup(nodes: ReactNode): string {
  return Children.toArray(nodes).map(child => {
    if (typeof child === "string" || typeof child === "number") return htmlAttribute(String(child));
    if (!isValidElement<{ className?: string; children?: ReactNode }>(child)) return "";
    const content = shaderContentMarkup(child.props.children);
    if (typeof child.type !== "string") return content;
    const classes = child.props.className ? ` class="${htmlAttribute(child.props.className)}"` : "";
    return `<${child.type}${classes}>${content}</${child.type}>`;
  }).join("");
}

function ShaderEmbed({ name, props }: { name: string; props: Record<string, unknown> }) {
  const node = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = node.current?.querySelector<HuiShader>("hui-shader");
    if (!element) return;
    element.options = props;
  }, [props]);
  return (
    <div ref={node} className="contents">
      {createElement("hui-shader", { name, height: "", "data-layout": "contents" })}
    </div>
  );
}

export function useFrameworkShader(code: string, preview: ReactNode) {
  const framework = useConfig((state) => getDocsFramework(state.docsFramework).id);
  const [registry, setRegistry] = useState<typeof import("@/lib/honestui-shaders")>();
  const exportName = /\bimport\s*{\s*(\w+)\s*}\s*from\s*["']honestui\/shaders["']/.exec(code)?.[1];
  const active = framework !== "react" && Boolean(exportName);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    Promise.all([
      import("@/lib/honestui-shaders"),
      import(/* webpackIgnore: true */ /* turbopackIgnore: true */ embedPath),
    ]).then(([components]) => {
      if (!cancelled) setRegistry(components);
    }).catch((error) => console.error("Unable to load the shader preview", error));
    return () => { cancelled = true; };
  }, [active]);

  return useMemo(() => {
    if (framework === "react" || !active || !registry || !exportName) return { code, language: "tsx", preview };
    const Component = registry[exportName as keyof typeof registry];
    const name = shaderName(exportName);
    let example: Record<string, unknown> | undefined;

    function replace(nodes: ReactNode): ReactNode {
      return Children.map(nodes, (child) => {
        if (!isValidElement<Record<string, unknown>>(child)) return child;
        if (child.type === Component) {
          example ??= child.props;
          return <ShaderEmbed name={name} props={child.props} />;
        }
        const children = child.props.children as ReactNode;
        return children ? cloneElement(child, undefined, replace(children)) : child;
      });
    }

    const selectedPreview = replace(preview);
    if (!example) return { code, language: "tsx", preview };

    const attributes = Object.entries(example).flatMap(([key, value]) => {
      if (value === undefined || value === null || typeof value === "function" || isValidElement(value) || key === "children") return [];
      return [` ${key === "height" ? "shader-height" : kebab(key)}="${htmlAttribute(value)}"`];
    }).join("");
    const content = shaderContentMarkup(example.children as ReactNode);
    const markup = `<hui-shader name="${name}" height="384"${attributes}>${content}</hui-shader>`;
    return {
      ...getFrameworkExample(framework, markup, { embed: "shaders" }),
      preview: (
        <>
          {/* eslint-disable-next-line @next/next/no-css-tags -- Shared scoped CSS for the generated demo assets. */}
          <link rel="stylesheet" href="/_hui-docs/preview.css" precedence="docs-preview" />
          <div className="contents" data-framework-preview={framework}>{selectedPreview}</div>
        </>
      ),
    };
  }, [active, code, exportName, framework, preview, registry]);
}
