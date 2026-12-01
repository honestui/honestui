// Preserve the authored guide and mark the slots whose implementation changes
// with the framework. Headings remain first-level MDX nodes for the ToC.
const sectionNames = new Map([
  ["installation", "installation"],
  ["usage", "usage"],
  ["api reference", "reference"],
  ["before you start", "start-requirements"],
  ["1. initialize honest ui", "installation"],
  ["2. add your first component", "start-add"],
  ["3. use the component", "start-use"],
  ["add more components", "start-more"],
  ["install without the cli", "start-manual"],
  ["change one component", "styling-component"],
  ["change one instance", "styling-instance"],
]);

const reactLanguages = /^(?:tsx|jsx)$/;

// A tsx block outside the sections above is React only, and the block fenced
// as ```html portable after it is the version for every other framework.
function codeAudience(node) {
  if (node.type !== "code") return node;
  if (/\bportable\b/.test(node.meta ?? "")) {
    const meta = node.meta.replace(/\s*\bportable\b/, "").trim();
    return audience("ForHtml", { ...node, meta: meta || null });
  }
  return reactLanguages.test(node.lang ?? "") ? audience("ForReact", node) : node;
}

function audience(name, node) {
  return { type: "mdxJsxFlowElement", name, attributes: [], children: [node] };
}

function wrapper(section, children) {
  return {
    type: "mdxJsxFlowElement",
    name: "FrameworkSection",
    attributes: [{ type: "mdxJsxAttribute", name: "section", value: section }],
    children,
  };
}

function sectionType(node) {
  if (node.type !== "heading" || node.depth !== 2) return undefined;
  return sectionNames.get(node.children.map((child) => child.value ?? "").join("").trim().toLowerCase());
}

export default function frameworkSections() {
  return (tree, file) => {
    if (file.path && !/(^|[/\\])docs[/\\]/.test(file.path)) return;
    const output = [];
    const introEnd = tree.children.findIndex(node => sectionType(node) === "start-requirements");
    if (introEnd > 0) {
      for (let index = 0; index < introEnd; index++) {
        if (tree.children[index].type === "paragraph") {
          tree.children[index] = wrapper("start-intro", [tree.children[index]]);
          break;
        }
      }
    }
    for (let index = 0; index < tree.children.length; index++) {
      const heading = tree.children[index];
      const kind = sectionType(heading);
      output.push(kind ? heading : codeAudience(heading));
      if (!kind) continue;
      let end = index + 1;
      while (end < tree.children.length && !(tree.children[end].type === "heading" && tree.children[end].depth <= 2)) end++;
      const nodes = tree.children.slice(index + 1, end);
      if (kind === "start-use") {
        output.push(wrapper(kind, nodes.filter(node => node.name === "ComponentPreview")));
        output.push(wrapper("start-use-react", nodes));
      } else if (kind === "usage") {
        let found = false;
        for (const node of nodes) {
          if (node.type === "code" && /^(tsx|jsx|typescript|ts|js|javascript)$/.test(node.lang ?? "")) {
            output.push(wrapper(found ? "react-code" : "usage", [node]));
            found = true;
          } else output.push(codeAudience(node));
        }
        if (!found) output.splice(output.length - nodes.length, 0, wrapper("usage", []));
      } else {
        output.push(wrapper(kind, nodes));
      }
      index = end - 1;
    }
    tree.children = output;
  };
}
