import { GithubIcon } from "@/assets/icons";
import { BrandWordmark } from "@/components/brand-mark";
import styles from "@/components/docs/layout/docs-shell.module.css";
import { getGithubStars } from "@/hooks/use-github-stars";
import Link from "next/link";
import { HeaderNav } from "./header-nav";
import ThemeSwitcher from "./theme-switcher";

const DocsHeader = async () => {
  const stars = await getGithubStars();

  return (
    <header className={styles.header}>
      <div className={styles.headerRow}>
        <Link href="/docs" aria-label="Honest UI docs home" className={styles.brand}>
          <BrandWordmark />
        </Link>
        <div className={styles.headerTools}>
          <HeaderNav />
          <a
            aria-label={
              stars === null
                ? "Honest UI on GitHub (opens in a new tab)"
                : `Honest UI on GitHub, ${stars.toLocaleString("en-US")} stars (opens in a new tab)`
            }
            className={styles.headerIcon}
            href="https://github.com/honestui/honestui"
            rel="noreferrer"
            target="_blank"
          >
            <GithubIcon aria-hidden="true" />
            {stars !== null && <span aria-hidden="true">{stars.toLocaleString("en-US")}</span>}
          </a>
          <ThemeSwitcher />
          <Link className={styles.headerCta} href="/docs/get-started">
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
};

export default DocsHeader;
