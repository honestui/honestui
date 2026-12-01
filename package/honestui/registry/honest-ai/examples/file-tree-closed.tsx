import { FileTree, type FileTreeNode } from "@/registry/honest-ai/ai/file-tree"

const nodes: FileTreeNode[] = [
  { name: "app", children: [{ name: "page.tsx", change: "modified" }] },
  { name: "lib", children: [{ name: "export.ts", change: "added" }] },
  { name: "public", children: [{ name: "logo.svg" }] },
  { name: "drafts", children: [] },
  { name: "README.md" },
]

export default function FileTreeClosed() {
  return (
    <div className="w-full max-w-xs min-w-0">
      <FileTree nodes={nodes} labels={{ tree: "Project files" }} />
    </div>
  )
}
