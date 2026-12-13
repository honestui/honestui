"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";

import landing from "@/components/landing/landing.module.css";
import { Tide } from "@/components/landing/tide";
import { useBrand } from "@/components/teams/brand";
import { NewScreen, OldScreen } from "@/components/teams/screens";
import styles from "@/components/teams/teams.module.css";

const COMMITS = [
  {
    sha: "3f9a1c2",
    short: "Send a screen",
    who: "You",
    title: "Send a screen.",
    text: "Email what the screen does, what isn’t working, and when you need it. A sanitized screenshot or a public link helps but is optional.",
  },
  {
    sha: "b74e0d8",
    short: "Agree on scope",
    who: "Together",
    title: "Agree on scope.",
    text: "We agree on the screen, the states it has to handle, and a delivery date before any work starts.",
  },
  {
    sha: "e21c6f4",
    short: "Rebuild it",
    who: "Me",
    title: "Rebuild it in your brand.",
    text: "Your colors, type, and core tokens become an Honest UI theme, and the screen is rebuilt on it against your existing APIs.",
  },
  {
    sha: "9d05ab7",
    short: "Merge",
    who: "You",
    title: "Get a pull request.",
    text: "You review the rebuilt screen in your repo, send one round of consolidated feedback, and get a handoff note. You own the merge and the deploy.",
  },
];

const LAST = COMMITS.length - 1;

/**
 * How it works, in the landing page's theme band in the chosen brand's color,
 * on its floating bar: a branch with four commits. Pick a commit, or drag
 * along the branch, and the screen above shows where the work stands: it
 * arrives, gets marked up, is rebuilt, and lands as a pull request. The first
 * time it comes into view it plays through once, until the visitor takes over.
 */
export function Story() {
  const [step, setStep] = useState(0);
  const { brand } = useBrand();
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  useEffect(() => {
    const node = root.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        let at = 0;
        const advance = () => {
          if (touched.current || at >= LAST) return;
          at += 1;
          setStep(at);
          timer = window.setTimeout(advance, 2200);
        };
        timer = window.setTimeout(advance, 1600);
      },
      { threshold: 0.6 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  const choose = (index: number) => {
    touched.current = true;
    setStep(index);
  };

  // A drag anywhere along the branch lands on the nearest commit.
  const scrub = (event: PointerEvent<HTMLDivElement>) => {
    const box = track.current?.getBoundingClientRect();
    if (!box) return;
    const at = (event.clientX - box.left) / box.width;
    choose(Math.min(LAST, Math.max(0, Math.round(at * COMMITS.length - 0.5))));
  };

  const commit = COMMITS[step];

  return (
    <section
      aria-labelledby="teams-process"
      className={`${landing.theme} ${styles.brandSea} ${styles.process}`}
      data-sea={brand.value}
      ref={root}
    >
      <Tide />
      <div className={landing.themeInner}>
        <div className={landing.intro}>
          <h2 id="teams-process">From your backlog to your repo.</h2>{" "}
          <p>
            <span>Four commits, one branch.</span>{" "}
            <span>Pick one, or drag along it.</span>
          </p>
        </div>

        <div className={`${landing.themeBar} ${styles.processBar}`}>
          <div className={styles.branchBody}>
            <div
              aria-hidden="true"
              className={styles.storyFrame}
              data-step={step}
            >
              <div className={styles.pr}>
                <div className={styles.prInner}>
                  <div className={styles.prTop}>
                    <span className={styles.prState}>Open</span>
                    <span className={styles.prTitle}>
                      Rebuild bulk edit with Honest UI
                    </span>
                  </div>
                  <div className={styles.prMeta}>
                    <span className={styles.prBranch}>honest-ui/bulk-edit</span>
                    <span>→</span>
                    <span className={styles.prBranch}>main</span>
                    <span className={styles.prAdd}>+412</span>
                    <span className={styles.prDel}>−96</span>
                    <span className={styles.prChecks}>✓ Checks passed</span>
                    <span className={styles.prMerge}>Merge</span>
                  </div>
                </div>
              </div>

              <div className={styles.storyScreen}>
                <div className={styles.storyLayer} data-layer="old">
                  <OldScreen />
                </div>
                <div className={styles.storyLayer} data-layer="new">
                  <NewScreen />
                </div>

                <div className={styles.mail}>
                  <p className={styles.mailHead}>
                    <span>To</span> connor@connorlove.com
                  </p>
                  <p className={styles.mailHead}>
                    <span>Subject</span> One screen: bulk edit
                  </p>
                  <p className={styles.mailBody}>
                    It changes prices in bulk. It says “updated” even when rows
                    fail. We need it before the spring sale.
                  </p>
                </div>

                <div className={styles.scope}>
                  <p className={styles.scopeHead}>Agreed scope</p>
                  <p>
                    <span>1</span> Review each change
                  </p>
                  <p>
                    <span>2</span> Name every failure
                  </p>
                  <p>
                    <span>3</span> Phone layout
                  </p>
                  <p className={styles.scopeFoot}>
                    1 screen · 1 revision round · date agreed
                  </p>
                </div>

                <div className={styles.tokens}>
                  <span>
                    <i className={styles.tokenSwatch} />
                    --brand
                  </span>
                  <span>
                    <i className={styles.tokenType}>Aa</i>
                    {brand.type === "mono" ? "Ternive Mono" : "Ternive"}
                  </span>
                  <span>
                    <i className={styles.tokenRadius} />
                    {brand.radius}
                  </span>
                </div>
              </div>
            </div>

            <div aria-live="polite" className={styles.commit} key={commit.sha}>
              <p className={styles.commitMeta}>
                <span>{commit.sha}</span> {commit.who} · {step + 1} of{" "}
                {COMMITS.length}
              </p>
              <h3>{commit.title}</h3>
              <p>{commit.text}</p>
            </div>
          </div>

          <div
            className={styles.track}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              scrub(event);
            }}
            onPointerMove={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId))
                scrub(event);
            }}
            ref={track}
            style={{ "--at": step / LAST } as CSSProperties}
          >
            <span aria-hidden="true" className={styles.trackLine} />
            <ol aria-label="Commits on the branch">
              {COMMITS.map((item, index) => (
                <li key={item.sha}>
                  <button
                    aria-current={index === step ? "step" : undefined}
                    data-done={index <= step || undefined}
                    onClick={() => choose(index)}
                    type="button"
                  >
                    <span aria-hidden="true" className={styles.trackDot} />
                    <span className={styles.trackSha} aria-hidden="true">
                      {item.sha}
                    </span>
                    <span className={styles.trackName}>{item.short}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
