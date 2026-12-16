import fs from "fs"
import path from "path"
import { HONEST_UI_EXAMPLES } from "@/lib/examples"
import { source } from "@/lib/source"
import { absoluteUrl } from "@/lib/utils"
import {
  getComponentInstallCommand,
  installMethods,
} from "@/lib/install-commands"

const showcaseItems = [
  {
    name: "Components",
    description: "Copy React component source into your project and adapt it to your interface.",
    url: "/docs/component-guide",
  },
  {
    name: "Charts",
    description: "Build composable data visualizations for product interfaces.",
    url: "/docs/charts",
  },
  {
    name: "Icons",
    description: "Use a consistent, themeable icon set across your interface.",
    url: "/docs/icons",
  },
  {
    name: "Animated",
    description: "Copy motion components, then verify reduced-motion and static fallback behavior.",
    url: "/docs/animated",
  },
]

const packageInstallCommands = {
  npm: "npm install",
  yarn: "yarn add",
  bun: "bun add",
  pnpm: "pnpm add",
}

function getComponentsList() {
  const components = source.pageTree.children.find(
    (page) => page.$id === "components"
  )

  if (components?.type !== "folder") {
    return ""
  }

  const list = components.children.filter(
    (component) => component.type === "page"
  )

  return list
    .map((component) => `- [${component.name}](${component.url})`)
    .join("\n")
}

function parseCommands(commands: string) {
  return [...commands.matchAll(/["']([^"']+)["']/g)].map((match) => match[1])
}

function getAttribute(tag: string, name: string) {
  return tag.match(new RegExp(`${name}="([^"]+)"`))?.[1]
}

function renderPackageCommands(
  commands: string,
  commandMap: Record<string, string>,
) {
  const packages = parseCommands(commands)
    .map((command) => command.replace(/^@honestui\//, ""))
    .join(" ")

  return Object.entries(commandMap)
    .map(([manager, command]) => `### ${manager}\n\n\`\`\`bash\n${command} ${packages}\n\`\`\``)
    .join("\n\n")
}

function stripMdxComponentTags(content: string) {
  return content
    .replace(/<CodeTabs(?:\s[^>]*)?>/g, "")
    .replace(/<\/CodeTabs>/g, "")
    .replace(/<TabsList(?:\s[^>]*)?>[\s\S]*?<\/TabsList>/g, "")
    .replace(/<TabsPanel(?:\s[^>]*)?>/g, "")
    .replace(/<\/TabsPanel>/g, "")
    .replace(/<Alert(?:\s[^>]*)?>/g, "> ")
    .replace(/<\/Alert>/g, "")
    .replace(/<AlertContent(?:\s[^>]*)?>/g, "")
    .replace(/<\/AlertContent>/g, "")
    .replace(/<Steps[^>]*>/g, "")
    .replace(/<\/Steps>/g, "")
    .replace(/<Step(?:\s[^>]*)?>/g, "")
    .replace(/<\/Step>/g, "")
    .replace(/<StepContent(?:\s[^>]*)?>/g, "")
    .replace(/<\/StepContent>/g, "")
    .replace(/<StepTitle(?:\s[^>]*)?>([\s\S]*?)<\/StepTitle>/g, "### $1")
    .replace(/<StepDescription(?:\s[^>]*)?>([\s\S]*?)<\/StepDescription>/g, "$1")
    .replace(/<ApiTable[^>]*>/g, "")
    .replace(/<\/ApiTable>/g, "")
    .replace(
      /<ApiRow\s+((?:"[^"]*"|'[^']*'|[^>"'])*)>([\s\S]*?)<\/ApiRow>/g,
      (_match, attrs: string, description: string) => {
        const name = attrs.match(/name="([^"]*)"/)?.[1] ?? "";
        const typeMatch = attrs.match(/type=(?:"([^"]*)"|'([^']*)')/);
        const type = typeMatch ? (typeMatch[1] ?? typeMatch[2] ?? "") : "";
        const defaultMatch = attrs.match(/default=(?:"([^"]*)"|'([^']*)')/);
        const defaultValue = defaultMatch ? (defaultMatch[1] ?? defaultMatch[2] ?? "") : "";
        const required = /(?:^|\s)required(?:\s|$)/.test(attrs);
        const meta = [type && `type: \`${type}\``, defaultValue && `default: \`${defaultValue}\``]
          .filter(Boolean)
          .join(" · ");
        return `### \`${name}\`${required ? " (required)" : ""}\n\n${meta}\n\n${description.trim()}`;
      },
    )
    .replace(/<Link\s+href="([^"]+)"[^>]*>([\s\S]*?)<\/Link>/g, "[$2]($1)")
    .replace(/<ShowcaseGrid\s*\/>/g, getShowcaseList())
    .replace(/<ExamplesGrid\s*\/>/g, () =>
      HONEST_UI_EXAMPLES
        .map(({ name, previewHref, description }) => `- [${name}](${absoluteUrl(previewHref)}) - ${description}`)
        .join("\n")
    )
}

/** Keeps the blocks written for React or for the other frameworks. */
export function selectAudience(content: string, audience: "react" | "html") {
  if (audience === "react") {
    return content
      .replace(/<ForHtml\b[^>]*>[\s\S]*?<\/ForHtml>\s*/g, "")
      .replace(/^```\w+[^\n]*\bportable\b[^\n]*\n[\s\S]*?^```[ \t]*\n?/gm, "")
      .replace(/<\/?(?:ForReact|FrameworkSection)\b[^>]*>\n?/g, "")
      .replace(/<Framework(?:Name|Setup|Example)\s*\/>/g, "")
  }
  return content
    .replace(/<ForReact>[\s\S]*?<\/ForReact>\s*/g, "")
    .replace(/<FrameworkSection section="react-code">[\s\S]*?<\/FrameworkSection>\s*/g, "")
    .replace(/^(```\w+)[ \t]+portable\b/gm, "$1")
    .replace(/^```(?:tsx|jsx)[^\n]*\n[\s\S]*?^```[ \t]*\n?/gm, "")
    .replace(/<ForHtml>\n?|<\/FrameworkSection>\n?|<FrameworkSection\b[^>]*>\n?/g, "")
}

function getShowcaseList() {
  return showcaseItems
    .map((item) => `- [${item.name}](${item.url}) - ${item.description}`)
    .join("\n")
}

function renderRegistrySource(
  name: string,
  title: string | undefined,
  kind: "component" | "example",
) {
  if (!/^[a-z0-9-]+$/.test(name)) {
    return undefined
  }

  const directories =
    kind === "component"
      ? ["registry/default/ui", "registry/default/animated"]
      : [
          "registry/default/examples",
          "registry/default/examples/charts",
          "registry/default/examples/animated",
        ]
  // Honest AI items live in their own registry folder and include plain
  // modules and stylesheets as well as components.
  const aiCandidates =
    kind === "component"
      ? [`ai/${name}.tsx`, `lib/${name}.ts`, `lib/${name}.tsx`, `styles/${name}.css`]
      : [`examples/${name}.tsx`]
  const absolutePath = [
    ...directories.map((directory) => path.join(process.cwd(), directory, `${name}.tsx`)),
    ...aiCandidates.map((candidate) => path.join(process.cwd(), "registry/honest-ai", candidate)),
  ].find((candidate) => fs.existsSync(candidate))

  if (!absolutePath) {
    return undefined
  }

  let src = fs.readFileSync(absolutePath, "utf8")

  // Rewrite internal registry paths to user-facing paths.
  src = src.replaceAll("@/registry/default/ui/", "@/components/honest-ui/ui/")
  src = src.replaceAll("@/registry/default/examples/", "@/components/")
  src = src.replaceAll("@/registry/ui/", "@/components/honest-ui/ui/")
  src = src.replace(
    /(["'])@\/registry\/(?:default\/)?charts\/[^"']+\1/g,
    '"honestui/charts"',
  )
  src = src.replaceAll("@/registry/examples/", "@/components/")
  src = src.replaceAll("@/registry/blocks/", "@/components/honest-ui/blocks/")
  src = src.replaceAll("@/registry/honest-ai/ai/", "@/components/ai/")
  src = src.replaceAll("@/registry/honest-ai/lib/", "@/lib/")
  src = src.replaceAll("@/registry/honest-ai/generative/", "@/lib/generative/")
  src = src.replaceAll("export default", "export")

  const heading = title ? `### ${title}\n\n` : ""

  return `${heading}\`\`\`${path.extname(absolutePath).slice(1)}
${src}
\`\`\``
}

export function processMdxForLLMs(content: string, audience: "react" | "html" = "react") {
  content = stripMdxComponentTags(selectAudience(content, audience))

  // Replace <ComponentsList /> with a markdown list of components.
  const componentsListRegex = /<ComponentsList\s*\/>/g
  content = content.replace(componentsListRegex, getComponentsList())

  content = content.replace(
    /<CommandBlock\s+commands=\{\[([\s\S]*?)\]\}\s*\/>/g,
    (_match, commands) => renderPackageCommands(commands, packageInstallCommands),
  )

  content = content.replace(
    /<CliBlock\s+commands=\{\[([\s\S]*?)\]\}\s*\/>/g,
    (_match, commands) => {
      const items = parseCommands(commands)
      return installMethods
        .map(
          (method) =>
            `### ${method}\n\n\`\`\`bash\n${getComponentInstallCommand(method, items)}\n\`\`\``,
        )
        .join("\n\n")
    },
  )

  content = content.replace(
    /<ComponentSource[\s\S]*?\/>/g,
    (match) => {
      const name = getAttribute(match, "name")
      const title = getAttribute(match, "title")

      return name ? renderRegistrySource(name, title, "component") ?? match : match
    },
  )

  // Replace <ComponentPreview ... name="xxx" ... /> with actual source code.
  return content.replace(/<ComponentPreview[\s\S]*?\/>/g, (match) => {
    const name = getAttribute(match, "name")
    const title = getAttribute(match, "title")

    if (!name) {
      return match
    }

    try {
      return renderRegistrySource(name, title, "example") ?? match
    } catch (error) {
      console.error(`Error processing ComponentPreview ${name}:`, error)
      return match
    }
  })
}
