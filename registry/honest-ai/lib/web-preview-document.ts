"use client"

import * as React from "react"

/**
 * Build a srcDoc for a local HTML fragment using the host page's typeface.
 * Supply trusted markup. This helper interpolates the fragment verbatim.
 */
export function useWebPreviewDocument(content: string) {
  const [font, setFont] = React.useState("")

  React.useEffect(() => {
    let current = true
    const family = getComputedStyle(document.body).fontFamily
    void pageFont().then((face) => {
      if (current) setFont(`${face} body { font-family: ${family}, system-ui, sans-serif; }`)
    })
    return () => { current = false }
  }, [])

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
* { box-sizing: border-box; }
body { margin: 0; font: 14px/1.5 system-ui, sans-serif; letter-spacing: -.012em; color: #191b20; background: #fff; }
button, input { font: inherit; }
h1, p { margin: 0; }
${font}
</style>
</head>
<body>${content}</body>
</html>`
}

const unquote = (name: string) => name.trim().replace(/^["']|["']$/g, "");

let pageFontCss: Promise<string> | null = null;
/**
 * The page's own typeface, as @font-face rules with the files inlined, so a
 * visual's text matches the reply around it. The sandbox can't fetch fonts,
 * but it can use data: ones. One regular and one bold face of the body's
 * font, read once and shared by every visual; "" if none can be read.
 */
export function pageFont(): Promise<string> {
  pageFontCss ??= (async () => {
    const family = unquote(getComputedStyle(document.body).fontFamily.split(",")[0] ?? "");
    const faces: Array<{ weight: string; min: number; max: number; url: string; base: string }> = [];
    for (const sheet of document.styleSheets) {
      let rules: CSSRuleList;
      try {
        rules = sheet.cssRules;
      } catch {
        continue; // Another origin's stylesheet can't be read.
      }
      for (const rule of rules) {
        if (!(rule instanceof CSSFontFaceRule)) continue;
        if (unquote(rule.style.getPropertyValue("font-family")) !== family) continue;
        if ((rule.style.getPropertyValue("font-style") || "normal") !== "normal") continue;
        // A font split by alphabet has one file per range. Take the Latin one.
        const range = rule.style.getPropertyValue("unicode-range");
        if (range && !/U\+0+(?:-|\?|,|$)/i.test(range)) continue;
        const url = rule.style.getPropertyValue("src").match(/url\(["']?([^"')]+)["']?\)/)?.[1];
        if (!url) continue;
        // A variable font lists a range of weights, such as "100 900".
        const weight = rule.style.getPropertyValue("font-weight") || "400";
        const [min, max = min] = weight.replace("normal", "400").replace("bold", "700").split(" ").map(Number);
        faces.push({ weight, min, max, url, base: sheet.href ?? location.href });
      }
    }
    const at = (weight: number) => faces.find((face) => face.min <= weight && weight <= face.max);
    const regular = at(400);
    const bold = at(600) ?? at(700);
    const chosen = [
      ...(regular ? [[regular.min < regular.max ? regular.weight : "400", regular] as const] : []),
      ...(bold && bold !== regular ? [[bold.min < bold.max ? bold.weight : "600", bold] as const] : []),
    ];
    const rules = await Promise.all(
      chosen.map(async ([weight, face]) => {
        const blob = await (await fetch(new URL(face.url, face.base))).blob();
        const data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(blob);
        });
        return `@font-face { font-family: ${JSON.stringify(family)}; src: url(${JSON.stringify(data)}); font-weight: ${weight}; }`;
      }),
    );
    return rules.join("\n");
  })().catch(() => "");
  return pageFontCss;
}
