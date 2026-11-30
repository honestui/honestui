import "../globals.css";

import { SiteShell } from "@/components/site/site-shell";

export default function CompareLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteShell mainId="compare-main" skipLabel="Skip to comparison content">
      {children}
    </SiteShell>
  );
}
