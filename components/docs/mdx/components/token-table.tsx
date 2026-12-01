import { Blurs, Colors, Corners, Feedback, Shadows, Spacing, Type } from "@/components/docs/theme/token-views";
import theme from "@/components/docs/theme/theme.module.css";
import { cn } from "@/lib/utils";

export type TokenPreview = "blur" | "color" | "radius" | "shadow" | "spacing" | "typography" | "value";

export interface TokenDefinition {
  name: string;
  value?: string;
  description: string;
}

const VIEWS: Record<TokenPreview, React.ComponentType<{ tokens: TokenDefinition[] }>> = {
  blur: Blurs,
  color: Colors,
  radius: Corners,
  shadow: Shadows,
  spacing: Spacing,
  typography: Type,
  value: Feedback,
};

/** Tokens drawn as what they set. Press one to copy it. */
export function TokenTable({
  caption,
  tokens,
  type = "value",
  className,
}: {
  caption: string;
  tokens: TokenDefinition[];
  type?: TokenPreview;
  className?: string;
}) {
  const View = VIEWS[type];
  return (
    <section aria-label={caption} className={cn(theme.tokens, className)}>
      <View tokens={tokens} />
    </section>
  );
}
