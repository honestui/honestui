import ts from "typescript";
import { format } from "prettier";

function stateSetup(statement, ast) {
  if (!ts.isVariableStatement(statement) || statement.declarationList.declarations.length !== 1) return statement.getText(ast);
  const { name, initializer } = statement.declarationList.declarations[0];
  if (!ts.isArrayBindingPattern(name) || !initializer || !ts.isCallExpression(initializer) || !/(?:^|\.)useState$/.test(initializer.expression.getText(ast))) return statement.getText(ast);
  const [state, setter] = name.elements.map(value => value.name.getText(ast));
  const type = initializer.typeArguments?.[0]?.getText(ast);
  return `let ${state}${type ? `: ${type}` : ""} = ${initializer.arguments[0].getText(ast)};\n  const ${setter} = (value: typeof ${state}) => { ${state} = value; };`;
}

function compileHandler(attribute, ast, component) {
  const expression = attribute.initializer.expression.getText(ast);
  for (let node = attribute.parent; node !== component; node = node.parent) {
    if (!ts.isArrowFunction(node) || !ts.isCallExpression(node.parent)) continue;
    const call = node.parent.expression;
    if (ts.isPropertyAccessExpression(call) && call.name.text === "map") {
      const parameters = node.parameters.map(parameter => parameter.getText(ast)).join(", ");
      return `${call.getText(ast)}((${parameters}) => ${expression})`;
    }
  }
  return `[${expression}]`;
}

// Build the portable listeners from the same actions used by the React examples.
export async function toastExample(ast, exportName) {
  const component = ast.statements.find(statement => ts.isFunctionDeclaration(statement) &&
    (exportName === "default" ? statement.modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.DefaultKeyword) : statement.name?.text === exportName));
  const statements = component?.body?.statements;
  if (!statements || !ts.isReturnStatement(statements.at(-1))) throw new Error(`Expected a Toast example with a JSX return in ${ast.fileName}`);
  const actions = [];
  const attributes = [];
  const valueChanges = [];
  function visit(node) {
    if (ts.isJsxAttribute(node) && ts.isJsxExpression(node.initializer) && node.initializer.expression) {
      if (node.name.getText(ast) === "onClick") {
        attributes.push({ node, replacement: `data-toast-action="${actions.length}"` });
        actions.push(compileHandler(node, ast, component));
      }
      if (node.name.getText(ast) === "onValueChange") {
        attributes.push({ node, replacement: `data-toast-input="${valueChanges.length}"` });
        valueChanges.push(node.initializer.expression.getText(ast));
      }
      return;
    }
    ts.forEachChild(node, visit);
  }
  visit(statements.at(-1));
  if (!actions.length) throw new Error(`Expected at least one Toast action in ${ast.fileName}`);
  let markup = ast.text;
  for (const { node, replacement } of attributes.reverse()) {
    markup = markup.slice(0, node.getStart(ast)) + replacement + markup.slice(node.end);
  }

  const initializers = statements.slice(0, -1).map(statement => stateSetup(statement, ast));
  const declarations = [...initializers, ...actions, ...valueChanges].join("\n");
  const constants = ast.statements.filter(statement => ts.isVariableStatement(statement) &&
    statement.declarationList.declarations.some(({ name }) => ts.isIdentifier(name) && new RegExp(`\\b${name.text}\\b`).test(declarations)));
  const source = `async function setupToast(root: HTMLElement, signal?: AbortSignal) {
  await customElements.whenDefined("hui-toast-panel");
  const panel = root.querySelector("hui-toast-panel");
  if (!panel || signal?.aborted) return;
  const toastManager = await panel.ready();
  if (signal?.aborted) return;
  ${declarations.includes("ToastPosition") ? 'type ToastPosition = NonNullable<Parameters<typeof toastManager.add>[0]["position"]>;\n  ' : ""}${[...constants.map(node => node.getText(ast)), ...initializers].join("\n  ")}

  const actions = [${actions.join(",\n    ")}];
  actions.forEach((callbacks, index) => {
    const buttons = root.querySelectorAll(\`[data-toast-action="\${index}"]\`);
    callbacks.forEach((callback, item) => buttons[item]?.addEventListener("click", () => callback(), { signal }));
  });${valueChanges.length ? `
  const updates: ((value: string) => void)[] = [${valueChanges.join(", ")}];
  updates.forEach((update, index) => {
    root.querySelector(\`[data-toast-input="\${index}"]\`)?.addEventListener("change", (event) => {
      if (event instanceof CustomEvent) update(event.detail.value);
    }, { signal });
  });` : ""}
}`;
  const typescript = (await format(source, { parser: "typescript" })).trim();
  const javascript = ts.transpileModule(typescript, { compilerOptions: { target: ts.ScriptTarget.ESNext } }).outputText.trim();
  return { markup, javascript, typescript };
}
