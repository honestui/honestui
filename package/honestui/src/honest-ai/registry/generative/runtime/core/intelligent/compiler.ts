import {
  Parser, type ArrowFunctionExpression, type FunctionExpression, type MemberExpression, type Node, type VariableDeclarator,
} from "acorn";
import jsx from "acorn-jsx";
import {
  MAX_CODE, MAX_DEPTH, MAX_IMAGES, MAX_NODES, MAX_SOURCE, actionName, primitives,
  type IntelligentProgram,
} from "./types";

const JSX = Parser.extend(jsx({ allowNamespaces: false }));
const options = { ecmaVersion: "latest" } as const;
// A model may use React component casing. Only resolve names already in the
// primitive vocabulary. In particular a capitalized name never calls host JS.
const tags = new Map(Array.from(primitives, name => [name.toLowerCase(), name]));
// Common presentation wrappers have equivalents in the vocabulary. They
// confer no browser behavior. In particular, forms never submit anywhere.
for (const [name, tag] of Object.entries({
  div: "box", section: "box", form: "card", span: "text", p: "text",
  h1: "heading", h2: "heading", h3: "heading", b: "strong", i: "em", col: "td",
})) tags.set(name, tag);

interface JSXAttribute extends Node {
  name: { name: string };
  value: (Node & { value?: string; expression?: Node }) | null;
}
interface JSXElement extends Node {
  openingElement?: { name: { name: string }; attributes: JSXAttribute[] };
  children: (Node & { value?: string; expression?: Node })[];
}

/**
 * Tokenize in JSX mode. Only a complete opening tag enters the tree. Until
 * the outer closing brace arrives a JS expression is indivisible, including
 * nested JSX, strings containing ">" and template literals.
 */
function completeMarkup(markup: string, streaming: boolean) {
  const stack: string[] = [];
  const source = "<>" + markup;
  let start = -1;
  let name = "";
  let closing = false;
  let braces = 0;
  let previous = "";
  let count = 0;
  try {
    // A sentinel < terminates trailing JSX text without becoming a tag.
    for (const token of JSX.tokenizer(source + "<", options)) {
      if (token.start >= source.length) break;
      const label = token.type.label;
      if (label === "{" || label === "${") {
        if (start === -1) start = token.start;
        braces++;
      } else if (braces) {
        if (label === "}" && --braces === 0 && !name) start = -1;
      } else if (label === "jsxTagStart") {
        start = token.start;
        name = "";
        closing = false;
      } else if (label === "jsxName" && !name) {
        name = source.slice(token.start, token.end);
      } else if (label === "/" && previous === "jsxTagStart") {
        closing = true;
      } else if (label === "jsxTagEnd") {
        if (closing) {
          if (stack.length <= 1 || stack.at(-1) !== name)
            throw new SyntaxError(`Unexpected closing tag </${name}>.`);
          stack.pop();
        } else {
          if (++count > MAX_NODES || stack.length >= MAX_DEPTH)
            throw new RangeError("This interface has too many elements or levels.");
          if (previous !== "/") stack.push(name);
        }
        start = -1;
        name = "";
      }
      previous = label;
    }
  } catch (error) {
    // Acorn may reach EOF while lexing the last attribute or expression.
    if (!streaming || start < 0 || error instanceof RangeError) throw error;
  }
  if (!streaming && start !== -1) throw new SyntaxError("Unfinished tag or expression.");
  const prefix = start === -1 ? source : source.slice(0, start);
  return prefix + stack.reverse().map((tag) => `</${tag}>`).join("");
}

// JSX's indentation rules preserve spaces around inline tags.
function cleanText(input: string) {
  const lines = input.replace(/\t/g, " ").split(/\r?\n/);
  return lines.map((line, i) => {
    if (i > 0) line = line.trimStart();
    if (i + 1 < lines.length) line = line.trimEnd();
    return line;
  }).filter(Boolean).join(" ");
}

function isNode(value: unknown): value is Node {
  return !!value && typeof value === "object" && "type" in value && "start" in value && "end" in value;
}

// Models sometimes write an inline React field handler. Recognize an actual
// access on its parameter, never a comment, a string, or someone else's target.
function readsChangeTarget(expression: Node) {
  if (expression.type !== "ArrowFunctionExpression" && expression.type !== "FunctionExpression") return false;
  const { params, body } = expression as ArrowFunctionExpression | FunctionExpression;
  const first = params[0];
  if (first?.type !== "Identifier") return false;
  const parameter = first.name;
  function reads(value: unknown): boolean {
    if (Array.isArray(value)) return value.some(reads);
    if (!isNode(value) || /Function/.test(value.type)) return false;
    if (value.type === "MemberExpression") {
      const { object, property, computed } = value as MemberExpression;
      if (object.type === "Identifier" && object.name === parameter && !computed &&
          property.type === "Identifier" && ["target", "currentTarget"].includes(property.name)) return true;
    }
    return Object.values(value).some(reads);
  }
  return reads(body);
}

/**
 * Find the first top-level JSX statement. A helper can itself return JSX.
 * Looking only for the first line beginning with "<" would cut a multiline
 * function, template literal or comment in half. Nothing after the boundary
 * has to be valid JavaScript yet.
 */
function markupOffset(source: string, streaming: boolean) {
  const boundary = /(?:^|(?<=;))[ \t]*(?:(?:return(?:[ \t]*\(\s*|[ \t]+))?<(?=[A-Za-z>])|---[ \t]*\r?$)/gm;
  let next = boundary.exec(source);
  if (!next || next.index === 0) return next?.index ?? -1;
  let depth = 0;
  let previous = "";
  let expectsExpression = false;
  try {
    for (const token of JSX.tokenizer(source, options)) {
      while (token.start >= next.index + next[0].length) {
        next = boundary.exec(source);
        if (!next) return -1;
      }
      if (token.start >= next.index && !depth && !expectsExpression) return next.index;
      const label = token.type.label;
      if (label === "jsxTagStart") depth += source[token.start + 1] === "/" ? -1 : 1;
      else if (label === "jsxTagEnd" && previous === "/") depth--;
      else if (["(", "[", "{", "${"].includes(label)) depth++;
      else if ([")", "]", "}"].includes(label)) depth--;
      previous = label;
      // Acorn exposes beforeExpr at runtime but omits it from TokenType's
      // public declarations. It covers multiline initializers and arrows.
      expectsExpression = label !== ";" && "beforeExpr" in token.type && token.type.beforeExpr === true;
    }
  } catch (error) {
    if (!streaming || !(error instanceof SyntaxError)) throw error;
  }
  return -1;
}

/**
 * Compile the body of a `genui` fence, never evaluate it. JS declarations
 * precede JSX or sit between two --- lines. Adjacent roots share state.
 * null means there isn't a complete element to display yet.
 */
export function compileIntelligentUI(
  source: string,
  { streaming = false }: { streaming?: boolean } = {},
): IntelligentProgram | null {
  if (source.length > MAX_SOURCE) throw new RangeError("This interface is too large.");
  const at = markupOffset(source, streaming);
  if (at < 0) {
    if (streaming || !source.trim()) return null;
    throw new SyntaxError("Start the JSX on its own line after any JavaScript declarations.");
  }
  // A pair of standalone --- lines can introduce more declarations beside
  // the controls they power. Hide the whole section until its closing line.
  // A truncated section never stalls earlier siblings, even within a card.
  let body = source.slice(at);
  // Accept the familiar React return wrapper as well as a bare JSX tree.
  // Remove only the outer delimiters, leaving returns inside helpers intact.
  const wrapper = /^[ \t]*return(?:[ \t]*(\()\s*|[ \t]+)(?=<[A-Za-z>])/.exec(body);
  if (wrapper) body = body.slice(wrapper[0].length);
  if (wrapper?.[1]) body = body.replace(/(>)\s*\)\s*;?\s*$/, "$1");
  else body = body.replace(/(>)\s*;\s*$/, "$1");
  if (streaming) body = body.replace(/^[ \t]*-{1,2}[ \t]*$/, "").replace(/\n[ \t]*-{1,2}[ \t]*$/, "");
  const sections = body.split(/^[ \t]*---[ \t]*\r?$/m);
  if (sections.length % 2 === 0) {
    if (!streaming) throw new SyntaxError("Close the JavaScript section with a line containing ---.");
    sections.pop();
  }
  const declarations = [source.slice(0, at)];
  const elements: string[] = [];
  sections.forEach((value, i) => (i % 2 ? declarations : elements).push(value));
  const markup = completeMarkup(elements.join("\n"), streaming);
  if (!markup.slice(2, -3).trim()) return null;
  const input = declarations.join("\n;\n") + "\n;" + markup;
  const ast = JSX.parse(input, options);
  const root = ast.body.pop();
  if (root?.type !== "ExpressionStatement" || (root.expression as Node).type !== "JSXFragment")
    throw new SyntaxError("Expected an interface after the declarations.");
  const queries = new Set<string>();
  const quote = JSON.stringify;
  let nextKey = 0;

  // Only JSX and state keys need lowering. Copy JS spans verbatim so operator
  // precedence, escaping, comments, and callback bodies retain their meaning.
  function transform(node: Node): string {
    if (node.type === "JSXElement" || node.type === "JSXFragment") return element(node as JSXElement);
    if (node.type === "VariableDeclarator") {
      const { id, init } = node as VariableDeclarator;
      if (id.type === "ArrayPattern" && id.elements[0]?.type === "Identifier" &&
          init?.type === "CallExpression" && init.callee.type === "Identifier" &&
          init.callee.name === "useState") {
        return `${input.slice(id.start, id.end)}=useState(${quote(id.elements[0].name)},${init.arguments[0] ? transform(init.arguments[0]) : "null"})`;
      }
    }
    const children: Node[] = [];
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) children.push(...value.filter(isNode));
      else if (isNode(value)) children.push(value);
    }
    let cursor = node.start;
    let result = "";
    for (const child of children.sort((a, b) => a.start - b.start)) {
      if (child.start < cursor) continue; // shorthand object properties
      result += input.slice(cursor, child.start) + transform(child);
      cursor = child.end;
    }
    return result + input.slice(cursor, node.end);
  }

  function element(node: JSXElement): string {
    const name = node.openingElement ? node.openingElement.name.name : "fragment";
    let tag = typeof name === "string" ? tags.get(name.toLowerCase()) : undefined;
    if (!tag) throw new SyntaxError(`Unknown GenUI tag <${name ?? "component"}>.`);
    if (tag === "input") {
      const type = node.openingElement?.attributes.find(attr => attr.name?.name === "type")?.value?.value;
      if (type === "range") tag = "slider";
      if (type === "checkbox") tag = "checkbox";
    }
    const props: string[] = [];
    // The JSX site survives changes in preceding conditional output. Using the
    // rendered index here would remount a focused input as soon as a validation
    // hint or another list item appeared above it.
    const site = nextKey++;
    for (const attr of node.openingElement?.attributes ?? []) {
      if (attr.type !== "JSXAttribute") throw new SyntaxError("Write each property explicitly.");
      const { name: { name }, value } = attr;
      if (/^(?:style|className|src|href|dangerouslySetInnerHTML|__proto__|ref)$/.test(name))
        throw new SyntaxError(`Unsupported property “${name}” on <${tag}>.`);
      if (tag === "button" && name === "action" &&
          (typeof value?.value !== "string" || !actionName.test(value.value)))
        throw new SyntaxError("Use a literal name for an app action.");
      if (tag === "image" && name === "query") {
        if (typeof value?.value !== "string" || !value.value.trim() || value.value.length > 160)
          throw new SyntaxError("Use a short, literal search phrase for an image.");
        if (queries.size < MAX_IMAGES) queries.add(value.value);
      }
      const expression = value?.expression;
      let code = !value ? "true" : expression ? `(${transform(expression)})` : quote(value.value);
      if (name === "onChange" && expression && readsChangeTarget(expression)) code = `__asEvent(${code})`;
      props.push(`${quote(name)}:${code}`);
    }
    if (!node.openingElement?.attributes.some(attr => attr.name.name === "key"))
      props.push(`key:"@${site}"`);
    const args = [quote(tag), `{${props.join(",")}}`];
    for (const child of node.children) {
      if (child.type === "JSXText") {
        const text = cleanText(child.value ?? "");
        if (text) args.push(quote(text));
      } else if (child.expression) {
        if (child.expression.type !== "JSXEmptyExpression") args.push(`(${transform(child.expression)})`);
      } else args.push(transform(child));
    }
    return `__ui(${args.join(",")})`;
  }

  // Number the visible tree first. Later --- sections can add JSX helpers
  // to the prelude without changing the identity of existing controls.
  const tree = transform(root.expression);
  const setup = ast.body.map(transform).join("\n");
  const code = `${setup}\nreturn ${tree};`;
  if (code.length > MAX_CODE) throw new RangeError("This program is too large.");
  return { version: 1, code, queries: [...queries] };
}
