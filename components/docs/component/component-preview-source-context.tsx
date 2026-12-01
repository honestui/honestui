"use client";

import * as React from "react";

type DemoSource = { code: string; language: string };

interface ComponentPreviewContextValue {
  onSourceChange: (source: DemoSource) => void;
  playgroundPortal: HTMLDivElement | null;
}

const ComponentPreviewSourceContext =
  React.createContext<ComponentPreviewContextValue | null>(null);

export function ComponentPreviewSourceProvider({
  children,
  onSourceChange,
  playgroundPortal,
}: {
  children: React.ReactNode;
  onSourceChange: (source: DemoSource) => void;
  playgroundPortal: HTMLDivElement | null;
}) {
  const value = React.useMemo(
    () => ({ onSourceChange, playgroundPortal }),
    [onSourceChange, playgroundPortal],
  );

  return (
    <ComponentPreviewSourceContext.Provider value={value}>
      {children}
    </ComponentPreviewSourceContext.Provider>
  );
}

export function useComponentPreviewSource(code: string, language: string) {
  const context = React.useContext(ComponentPreviewSourceContext);
  const onSourceChange = context?.onSourceChange;

  React.useEffect(() => {
    onSourceChange?.({ code, language });
  }, [onSourceChange, code, language]);
}

export function useComponentPreviewPlaygroundPortal() {
  return React.useContext(ComponentPreviewSourceContext)?.playgroundPortal ?? null;
}
