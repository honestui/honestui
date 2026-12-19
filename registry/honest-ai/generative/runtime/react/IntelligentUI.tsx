"use client";

import * as React from "react";
import {
  createIntelligentRuntime, type IntelligentEventValue, type IntelligentRuntime,
} from "../core/intelligent/runtime";
import type {
  IntelligentImage, IntelligentProgram, IntelligentState, IntelligentView,
} from "../core/intelligent/types";

const WebView = React.memo(React.lazy(() => import("../../renderers/intelligent/view")));
const unavailable = "The interactive controls couldn’t load.";

// A failed renderer chunk or a faulty control must stay within its answer.
class ViewBoundary extends React.Component<React.PropsWithChildren<{ onFailure: () => void }>> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** Local image catalog for offline replies and replaying saved Markdown. */
export const IntelligentImageContext = React.createContext<ReadonlyMap<string, IntelligentImage | null> | undefined>(undefined);

/** The app supplies both the visible label and the handler. Never passed into the VM. */
export interface IntelligentAction {
  label: string;
  run: (value: IntelligentEventValue) => void | Promise<void>;
}

export type IntelligentUIProps = {
  /** The body of one genui fence. Skip local compilation by passing program. */
  source?: string;
  program?: IntelligentProgram;
  isStreaming?: boolean;
  initialState?: IntelligentState;
  onStateUpdate?: (state: IntelligentState) => void;
  onError?: (error: string | null) => void;
  images?: ReadonlyMap<string, IntelligentImage | null>;
  /** Allow specific reader-initiated actions for this block. None by default. */
  actions?: ReadonlyMap<string, IntelligentAction>;
  /** Let a source editor present diagnostics beside its input. */
  hideErrors?: boolean;
  /** Source editors can update pristine defaults as declarations change. */
  refreshDefaults?: boolean;
};

function Pending() {
  return (
    <div role="status" className="grid min-h-16 content-center gap-2">
      <span className="sr-only">Preparing interactive answer…</span>
      <span className="h-3 w-1/3 rounded bg-[var(--hui-color-background-neutral-secondary)] motion-safe:animate-pulse" />
      <span className="h-2 w-full rounded bg-[var(--hui-color-background-neutral-primary)]" />
    </div>
  );
}

/** Key by reply and block, never by its growing source. */
export function IntelligentUI({
  source, program, isStreaming = false, initialState, onStateUpdate, onError, images, actions, hideErrors, refreshDefaults,
}: IntelligentUIProps) {
  const catalog = React.useContext(IntelligentImageContext);
  const resolvedImages = React.useMemo(
    () => catalog && images?.size ? new Map([...catalog, ...images]) : catalog ?? images,
    [catalog, images],
  );
  const [initial] = React.useState(() => initialState);
  const runtime = React.useRef<Promise<IntelligentRuntime | null> | null>(null);
  const [attempt, setAttempt] = React.useState(0);
  const [loadFailed, setLoadFailed] = React.useState(false);
  const active = React.useRef<IntelligentRuntime | null>(null);
  const [snapshot, setSnapshot] = React.useState<{
    view: IntelligentView;
    source?: string;
    program?: IntelligentProgram;
    complete: boolean;
  } | null>(null);
  const view = snapshot?.view;
  const [sourceError, setSourceError] = React.useState<string | null>(null);
  const [eventError, setEventError] = React.useState<string | null>(null);
  const error = loadFailed ? unavailable : sourceError ?? eventError;
  const reportError = React.useRef(onError);
  const reportState = React.useRef(onStateUpdate);

  React.useEffect(() => {
    // A missing WASM asset is independent of the answer's source. Retry
    // only when asked, even if new tokens keep arriving in the meantime.
    const pending = createIntelligentRuntime(initial).catch(() => null);
    runtime.current = pending;
    return () => {
      active.current = null;
      runtime.current = null;
      void pending.then(vm => vm?.dispose());
    };
  }, [initial, attempt]);

  React.useEffect(() => {
    let stale = false;
    async function compile() {
      if (program) return { next: program };
      const { compileIntelligentUI } = await import("../core/intelligent/compiler");
      if (stale) return { next: null };
      try {
        return { next: compileIntelligentUI(source ?? "", { streaming: isStreaming }) };
      } catch (error) {
        // A stored or stopped reply can end halfway through an expression.
        // Recover its usable prefix when there is no previous snapshot.
        if (isStreaming || active.current || !(error instanceof SyntaxError)) throw error;
        const next = compileIntelligentUI(source ?? "", { streaming: true });
        if (!next) throw error;
        return { next, diagnostic: error.message };
      }
    }
    void Promise.all([runtime.current!, compile()]).then(([vm, { next, diagnostic }]) => {
      if (stale) return;
      if (!vm) {
        setLoadFailed(true);
        return;
      }
      if (!next) {
        if (!isStreaming) {
          setSnapshot(null);
          setEventError(null);
          setSourceError(source?.trim() ? "The interface needs a complete element." : null);
        }
        return;
      }
      const view = vm.update(next, { refreshDefaults: refreshDefaults && !isStreaming });
      active.current = vm;
      setSnapshot({ view, source, program, complete: !isStreaming });
      setEventError(null);
      setSourceError(diagnostic ?? null);
    }).catch((reason: unknown) => {
      if (!stale && !isStreaming)
        setSourceError(reason instanceof Error ? reason.message : "This interface could not load.");
    });
    return () => { stale = true; };
  }, [source, program, isStreaming, refreshDefaults, attempt]);

  React.useEffect(() => { reportError.current = onError; }, [onError]);
  React.useEffect(() => { reportState.current = onStateUpdate; }, [onStateUpdate]);
  React.useEffect(() => { reportError.current?.(error); }, [error]);

  const dispatch = React.useCallback((id: number, value?: IntelligentEventValue) => {
    if (!active.current) return;
    let next: IntelligentView;
    try {
      next = active.current.dispatch(id, value);
    } catch (reason) {
      setEventError(reason instanceof Error ? reason.message : "The control could not update.");
      return;
    }
    setSnapshot(current => current && { ...current, view: next });
    setEventError(null);
    reportState.current?.(next.state);
  }, []);

  if (!program && !source?.trim() && !isStreaming) return null;
  // Never attach an action to a stale preview while validating a new revision.
  const current = snapshot?.complete && snapshot.source === source && snapshot.program === program;
  return (
    <div data-slot="intelligent-ui" data-hui-ai="" data-hui-keep-position="" data-streaming={isStreaming || undefined}
      className="@container/answer grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4 text-[15px] leading-[1.5] tracking-[-0.01em] text-[var(--hui-color-foreground-base-primary)] [overflow-wrap:anywhere]">
      {view ? (
        <ViewBoundary onFailure={() => {
          setSnapshot(null);
          setSourceError("The interface could not be displayed.");
        }}>
          <React.Suspense fallback={<Pending />}>
            <WebView root={view.root} dispatch={dispatch} images={resolvedImages}
              actions={current && !isStreaming && !error ? actions : undefined} />
          </React.Suspense>
        </ViewBoundary>
      ) : !error && <Pending />}
      {loadFailed && !hideErrors ? (
        <div data-slot="generated-block-error" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span role="status">{unavailable}</span>
          <button type="button" className="min-h-9 cursor-pointer rounded-sm px-1 font-medium text-foreground hover:underline focus-visible:[outline:var(--hui-focus-ring)]"
            onClick={() => {
              setLoadFailed(false);
              setSourceError(null);
              setAttempt(value => value + 1);
            }}>
            Try again
          </button>
        </div>
      ) : error && !hideErrors && (
        <details data-slot="generated-block-error" className="min-w-0 text-sm text-muted-foreground">
          <summary className="cursor-pointer rounded-sm focus-visible:[outline:var(--hui-focus-ring)]">
            {view ? "Showing the last working version." : "This part of the answer couldn’t load."}
          </summary>
          <p className="mt-1 mb-0">{error}</p>
        </details>
      )}
    </div>
  );
}
