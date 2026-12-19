"use client";

import * as React from "react";
import type { EditorSelection } from "@codemirror/state";
import { cn } from "@/lib/utils";
import type { SourceEditorProps } from "@/registry/honest-ai/examples/generative-ui-demo";

// Keep the editor, parser and theme out of the normal conversation path.
async function loadEditor() {
  const [cm, state, view, language, js, syntax] = await Promise.all([
    import("codemirror"),
    import("@codemirror/state"),
    import("@codemirror/view"),
    import("@codemirror/language"),
    import("@codemirror/lang-javascript"),
    import("@/registry/honest-ai/lib/prose-syntax-codemirror"),
  ]);
  return function attach(host: HTMLElement, initial: SourceEditorProps) {
    let props = initial;
    const mode = new state.Compartment();
    const settings = () => [
      props.wrap ? view.EditorView.lineWrapping : [],
      state.EditorState.readOnly.of(props.cursor !== null),
      view.EditorView.editable.of(props.cursor === null),
      view.EditorView.contentAttributes.of({
        id: props.id, "aria-label": "GenUI source", "aria-multiline": "true",
        "aria-readonly": String(props.cursor !== null), tabindex: "0",
        ...(props.errorId && { "aria-invalid": "true", "aria-describedby": props.errorId }),
      }),
    ];
    const editor = new view.EditorView({
      parent: host,
      doc: props.source,
      extensions: [
        cm.minimalSetup, view.lineNumbers(), view.highlightActiveLine(), view.highlightActiveLineGutter(),
        language.bracketMatching(), js.javascript({ jsx: true }),
        // A GenUI document has JSX siblings and --- sections. Only the real
        // GenUI compiler can diagnose these correctly.
        syntax.honestCodeMirror({ parseErrors: false }),
        mode.of(settings()),
        state.Prec.highest(view.keymap.of([{
          key: "Mod-Enter",
          run() {
            if (props.cursor === null && props.source.trim()) props.onReplay();
            return true;
          },
        }])),
        view.EditorView.updateListener.of(update => {
          if (!update.docChanged) return;
          const value = update.state.doc.toString();
          if (value !== props.source) props.onChange(value);
        }),
      ],
    });
    let selection: EditorSelection | undefined;
    let position = { top: 0, left: 0 };
    return {
      focus: () => editor.focus(),
      destroy: () => editor.destroy(),
      update(next: SourceEditorProps) {
        const previous = props;
        props = next;
        if (props.source !== previous.source && editor.state.doc.toString() !== props.source) {
          editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: props.source } });
        }
        if ((props.cursor === null) !== (previous.cursor === null) || props.errorId !== previous.errorId || props.wrap !== previous.wrap) {
          editor.dispatch({ effects: mode.reconfigure(settings()) });
        }
        if (props.cursor !== null) {
          if (!selection) {
            selection = editor.state.selection;
            position = { top: editor.scrollDOM.scrollTop, left: editor.scrollDOM.scrollLeft };
          }
          // Only the editor scrolls. Replaying leaves the page and focus alone.
          const anchor = editor.state.doc.lineAt(Math.min(props.cursor, editor.state.doc.length)).from;
          editor.dispatch({
            selection: { anchor },
            effects: view.EditorView.scrollIntoView(anchor, { y: "nearest" }),
            annotations: state.Transaction.addToHistory.of(false),
          });
        } else if (selection) {
          editor.dispatch({ selection, annotations: state.Transaction.addToHistory.of(false) });
          editor.scrollDOM.scrollTo(position);
          selection = undefined;
        }
      },
    };
  };
}

type Editor = ReturnType<Awaited<ReturnType<typeof loadEditor>>>;

function GenUIEditor(props: SourceEditorProps) {
  const host = React.useRef<HTMLDivElement>(null);
  const editor = React.useRef<Editor | null>(null);
  const latest = React.useRef(props);
  const [ready, setReady] = React.useState(false);
  React.useLayoutEffect(() => {
    latest.current = props;
    editor.current?.update(props);
  }, [props]);

  React.useEffect(() => {
    let canceled = false;
    void loadEditor().then(attach => {
      if (canceled || !host.current) return;
      const focused = document.activeElement?.id === latest.current.id;
      editor.current = attach(host.current, latest.current);
      editor.current.update(latest.current);
      setReady(true);
      if (focused) requestAnimationFrame(() => { if (!canceled) editor.current?.focus(); });
    }).catch(() => {
      // Keep the native, fully editable input if a chunk is unavailable.
      if (!canceled) setReady(false);
    });
    return () => {
      canceled = true;
      editor.current?.destroy();
      editor.current = null;
    };
  }, []);

  return (
    <>
      {!ready && props.fallback}
      <div ref={host} data-slot="genui-editor" className={cn(
        "min-w-0 overflow-hidden rounded-[var(--hui-radius-3)] border border-[var(--hui-color-border-base-primary)] font-mono tracking-normal focus-within:border-[var(--hui-color-border-accent-emphasis)] focus-within:shadow-[var(--hui-focus-ring-field)]",
        "[&_.cm-editor]:h-[clamp(11rem,27dvh,18rem)] @min-[56rem]/studio:[&_.cm-editor]:h-[clamp(20rem,44dvh,34rem)] [&_.cm-editor.cm-focused]:outline-none! [&_.cm-content]:py-3! [&_.cm-line]:px-2!",
        "[&_.cm-scroller]:overscroll-contain [&_.cm-editor]:[font-size:max(13px,var(--hui-entry-min-size,0px))]",
        props.errorId && "border-[var(--hui-color-border-danger-emphasis)]",
        !ready && "absolute invisible inset-x-0",
      )} />
    </>
  );
}

export const renderGenUISource = (props: SourceEditorProps) => <GenUIEditor {...props} />;
