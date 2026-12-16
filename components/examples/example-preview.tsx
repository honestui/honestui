import { EXAMPLE_VIEWPORTS, exampleScreenshot, SHOWCASE_PHONE } from "@/lib/examples";

interface ExamplePreviewProps {
  id: string;
  alt: string;
  placement: "gallery" | "showcase";
  priority: boolean;
}

/**
 * Each desktop capture is encoded at both pixel densities from the same frame.
 * Serving those files directly keeps fine text out of a second compression pass.
 */
export function ExamplePreview({ id, alt, placement, priority }: ExamplePreviewProps) {
  const { desktop, phone } = EXAMPLE_VIEWPORTS;
  const gallery = placement === "gallery";
  const sizes = gallery
    ? "(min-width: 1024px) 768px, calc(100vw - 3rem)"
    : "(min-width: 2540px) 1720px, (min-width: 1539px) calc(52vw + 400px), (min-width: 1280px) 1200px, 94vw";

  return (["light", "dark"] as const).map((theme) => {
    const standard = exampleScreenshot(id, theme, "1x");
    const large = exampleScreenshot(id, theme, "2x");
    return (
      <picture key={theme} className={theme === "light" ? "block dark:hidden" : "hidden dark:block"}>
        <source
          media={gallery ? "(max-width: 32rem)" : SHOWCASE_PHONE}
          srcSet={exampleScreenshot(id, theme, "phone")}
          width={phone.width}
          height={phone.height}
        />
        <img
          src={standard}
          srcSet={`${standard} ${desktop.width}w, ${large} ${desktop.width * 2}w`}
          sizes={sizes}
          width={desktop.width}
          height={desktop.height}
          alt={alt}
          draggable={false}
          loading="lazy"
          decoding="async"
          fetchPriority={priority ? "high" : undefined}
        />
      </picture>
    );
  });
}
