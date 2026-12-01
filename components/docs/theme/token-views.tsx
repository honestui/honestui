import type { TokenDefinition } from "@/components/docs/mdx/components/token-table";
import { CopyToken } from "@/components/docs/theme/copy-token";
import { DurationRace, FeedbackDemo } from "@/components/docs/theme/motion-specimen";
import styles from "@/components/docs/theme/theme.module.css";

type View = { tokens: TokenDefinition[] };

const title = (word: string) => word[0].toUpperCase() + word.slice(1);

function groupBy(tokens: TokenDefinition[], key: (token: TokenDefinition) => string) {
  const groups = new Map<string, TokenDefinition[]>();
  for (const token of tokens) groups.set(key(token), [...(groups.get(key(token)) ?? []), token]);
  return [...groups];
}

/* ---------------------------------------------------------------- */
/* Color                                                             */
/* ---------------------------------------------------------------- */

const ROLE = /^--hui-color-(foreground|background|border)-(\w+)-(.+)$/;

function RoleSample({ name }: { name: string }) {
  const [, role, family, rest] = ROLE.exec(name) ?? [];
  const color = `var(${name})`;
  if (role === "foreground") {
    const on = `var(--hui-color-background-${family === "base" ? "neutral" : family}-emphasis)`;
    return (
      <span aria-hidden="true" className={styles.letters} style={{ color, background: rest === "emphasis" ? on : undefined }} />
    );
  }
  if (role === "border") {
    return (
      <span aria-hidden="true" className={styles.edge}>
        <span style={{ borderColor: color }} />
      </span>
    );
  }
  return <span aria-hidden="true" className={styles.fill} style={{ background: color }} />;
}

/** Colors with a job, one family to a band. */
function RoleColors({ tokens }: View) {
  return groupBy(tokens, ({ name }) => ROLE.exec(name)?.[2] ?? "").map(([family, members]) => (
    <div className={styles.family} key={family}>
      <p className={styles.familyHead}>
        <span>{title(family)}</span>
        <code>{members[0].name.replace(ROLE, (_, role) => `--hui-color-${role}-${family}-`)}</code>
      </p>
      <ul className={styles.band} data-count={members.length}>
        {members.map((token) => (
          <li key={token.name}>
            <CopyToken name={token.name}>
              <RoleSample name={token.name} />
            </CopyToken>
            <code>{ROLE.exec(token.name)?.[3]}</code>
            <p>{token.description}</p>
          </li>
        ))}
      </ul>
    </div>
  ));
}

/** Twelve steps of each overlay, over what it would cover. */
function Overlays({ tokens }: View) {
  return groupBy(tokens, ({ name }) => name.split("-").at(-2) ?? "").map(([family, members]) => (
    <div className={styles.family} key={family}>
      <p className={styles.familyHead}>
        <span>{title(family)}</span>
        <code>--hui-color-overlay-{family}-</code>
      </p>
      <ul className={styles.overlay} data-family={family}>
        {members.map((token) => (
          <li key={token.name}>
            <CopyToken name={token.name}>
              <span aria-hidden="true" style={{ background: `var(${token.name})` }} />
            </CopyToken>
            <code>{token.name.split("-").at(-1)}</code>
            <small>{/\d+%/.exec(token.description)?.[0]}</small>
          </li>
        ))}
      </ul>
    </div>
  ));
}

/** Chart colors as one wall: a column for each family, light to strong. */
function VizWall({ tokens }: View) {
  return (
    <div className={styles.wall}>
      {groupBy(tokens, ({ name }) => name.split("-").at(-2) ?? "").map(([family, members]) => (
        <div className={styles.wallFamily} key={family}>
          <p>{title(family)}</p>
          {members.map((token) => (
            <CopyToken key={token.name} name={token.name}>
              <span aria-hidden="true" style={{ background: `var(${token.name})` }}>
                {token.name.split("-").at(-1)}
              </span>
            </CopyToken>
          ))}
        </div>
      ))}
      <p className={styles.wallNote}>
        Named <code>--hui-color-viz-sky-9</code>: the family, then the step.
      </p>
    </div>
  );
}

export function Colors({ tokens }: View) {
  if (tokens[0].name.includes("-overlay-")) return <Overlays tokens={tokens} />;
  if (tokens[0].name.includes("-viz-")) return <VizWall tokens={tokens} />;
  return <RoleColors tokens={tokens} />;
}

/* ---------------------------------------------------------------- */
/* Type                                                              */
/* ---------------------------------------------------------------- */

const SIZED = /^--hui-(font-size|line-height|letter-spacing)-(.+)$/;
const VALUE = { "font-size": "fontSize", "line-height": "lineHeight", "letter-spacing": "letterSpacing" } as const;

function Families({ tokens }: View) {
  return (
    <ul className={styles.families}>
      {tokens.map((token) => (
        <li key={token.name}>
          <CopyToken name={token.name}>
            <span aria-hidden="true" style={{ fontFamily: `var(${token.name})` }}>
              Aa<small>ABCDEFGHIJKLM abcdefghijklm 0123456789</small>
            </span>
          </CopyToken>
          <code>{token.name}</code>
          <p>{token.description}</p>
          <p className={styles.mono}>{token.value}</p>
        </li>
      ))}
    </ul>
  );
}

function Weights({ tokens }: View) {
  return (
    <ul className={styles.weights}>
      {tokens.map((token) => (
        <li key={token.name}>
          <CopyToken name={token.name}>
            <span style={{ fontWeight: `var(${token.name})` }}>{title(token.name.split("-").at(-1) ?? "")}</span>
            <b>{token.value}</b>
          </CopyToken>
          <div className={styles.facts}>
            <code>{token.name}</code>
            <p>{token.description}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** A size with the line height and spacing that belong to it. */
function TypeScale({ tokens }: View) {
  return (
    <ul className={styles.scale}>
      {groupBy(tokens, ({ name }) => SIZED.exec(name)?.[2] ?? "").map(([size, members]) => {
        const style: React.CSSProperties = size.startsWith("mono") ? { fontFamily: "var(--hui-font-mono)" } : {};
        if (/^t\d/.test(size)) style.fontWeight = "var(--hui-font-weight-medium)";
        for (const { name } of members) {
          const kind = SIZED.exec(name)?.[1] as keyof typeof VALUE;
          style[VALUE[kind]] = `var(${name})`;
        }
        return (
          <li key={size}>
            <div>
              <p aria-hidden="true" className={styles.sample} style={style}>
                {size.startsWith("mono") ? "INV-2026-0314" : "Your March invoice is ready"}
              </p>
              <p className={styles.sampleNote}>{members[0].description}</p>
            </div>
            <ul>
              {members.map((token) => (
                <li key={token.name}>
                  <CopyToken name={token.name}>
                    <code>{token.name}</code>
                    <b>{token.value?.startsWith("var(") ? "regular" : token.value}</b>
                  </CopyToken>
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

export function Type({ tokens }: View) {
  if (tokens.every(({ name }) => SIZED.test(name))) return <TypeScale tokens={tokens} />;
  return tokens[0].name.includes("weight") ? <Weights tokens={tokens} /> : <Families tokens={tokens} />;
}

/* ---------------------------------------------------------------- */
/* Space, corners, and effects                                       */
/* ---------------------------------------------------------------- */

/** Two blocks, kept apart by the step. */
export function Spacing({ tokens }: View) {
  return (
    <ul className={styles.gaps}>
      {tokens.map((token) => (
        <li key={token.name}>
          <CopyToken name={token.name}>
            <span aria-hidden="true" className={styles.gap} style={{ gridTemplateColumns: `32px var(${token.name}) 32px` }}>
              <i />
              <span />
              <i />
            </span>
          </CopyToken>
          <div className={styles.facts}>
            <code>{token.name}</code>
            <b>{token.value}</b>
            <p>{token.description}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function cornerOf(name: string) {
  if (name.endsWith("frame-panel")) return "var(--hui-radius-3)";
  return name.endsWith("frame") ? "calc(var(--hui-radius-3) + 8px)" : `var(${name})`;
}

export function Corners({ tokens }: View) {
  return (
    <ul className={styles.tiles}>
      {tokens.map((token) => (
        <li key={token.name}>
          <CopyToken name={token.name}>
            <span aria-hidden="true" className={styles.corner}>
              <span style={{ borderStartStartRadius: cornerOf(token.name) }} />
            </span>
          </CopyToken>
          <p className={styles.tileValue}>{token.value?.replace(/^var\(--hui-radius-(\d)\)$/, "Same as radius-$1")}</p>
          <code>{token.name}</code>
          <p>{token.description}</p>
        </li>
      ))}
    </ul>
  );
}

export function Shadows({ tokens }: View) {
  return (
    <ul className={styles.tiles}>
      {tokens.map((token) => (
        <li key={token.name}>
          <CopyToken name={token.name}>
            <span aria-hidden="true" className={styles.shadow}>
              <span style={{ boxShadow: `var(${token.name})` }} />
            </span>
          </CopyToken>
          <p className={styles.tileValue}>{title(token.name.split("-").at(-1) ?? "")}</p>
          <code>{token.name}</code>
          <p>{token.description}</p>
        </li>
      ))}
    </ul>
  );
}

const BEZIER = /cubic-bezier\(([^)]+)\)/;

function Easing({ value }: { value: string }) {
  const [x1, y1, x2, y2] = (BEZIER.exec(value)?.[1] ?? "").split(",").map(Number);
  return (
    <span aria-hidden="true" className={styles.easing} style={{ "--ease": value } as React.CSSProperties}>
      <svg viewBox="-4 -4 108 108">
        <path className={styles.easingRest} d="M0 100 L100 0" />
        <path className={styles.easingArms} d={`M0 100 L${x1 * 100} ${100 - y1 * 100} M100 0 L${x2 * 100} ${100 - y2 * 100}`} />
        <path className={styles.easingCurve} d={`M0 100 C${x1 * 100} ${100 - y1 * 100} ${x2 * 100} ${100 - y2 * 100} 100 0`} />
      </svg>
      <span className={styles.easingTrack}>
        <span />
      </span>
    </span>
  );
}

/** Focus, press, and transitions as controls, easings as curves, durations as a race. */
export function Feedback({ tokens }: View) {
  if (tokens[0].name.includes("duration")) return <DurationRace tokens={tokens} />;
  const curves = tokens.filter(({ value }) => BEZIER.test(value ?? ""));
  const controls = tokens.filter((token) => !curves.includes(token));
  return (
    <>
      {curves.length > 0 && (
        <ul className={styles.tiles}>
          {curves.map((token) => (
            <li key={token.name}>
              <CopyToken name={token.name}>
                <Easing value={token.value ?? ""} />
              </CopyToken>
              <code>{token.name}</code>
              <p>{token.description}</p>
              <p className={styles.mono}>{token.value}</p>
            </li>
          ))}
        </ul>
      )}
      {controls.length > 0 && (
        <ul className={styles.feedback}>
          {controls.map((token) => (
            <li key={token.name}>
              {/focus|scale|transition/.test(token.name) && (
                <span className={styles.feedbackDemo}>
                  <FeedbackDemo name={token.name} />
                </span>
              )}
              <div className={styles.facts}>
                <CopyToken name={token.name}>
                  <code>{token.name}</code>
                </CopyToken>
                <p className={styles.mono}>{token.value}</p>
                <p>{token.description}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function Blurs({ tokens }: View) {
  return (
    <ul className={styles.blurs}>
      {tokens.map((token) => (
        <li key={token.name}>
          <CopyToken name={token.name}>
            <span aria-hidden="true" className={styles.blur} data-token-preview="blur">
              <span className={styles.blurLabels}>
                <span>Sharp</span>
                <span>Blurred</span>
              </span>
              <span className={styles.blurArt}>Honest</span>
              <span className={styles.blurGlass} data-token-preview-effect="blur" style={{ backdropFilter: `var(${token.name})` }} />
            </span>
          </CopyToken>
          <p className={styles.tileValue}>{token.value}</p>
          <code>{token.name}</code>
          <p>{token.description}</p>
        </li>
      ))}
    </ul>
  );
}

/* ---------------------------------------------------------------- */
/* Kinds                                                             */
/* ---------------------------------------------------------------- */

/** A drawing of one kind of token, for the page that lists them. */
export function KindArt({ kind }: { kind: string }) {
  return (
    <span aria-hidden="true" className={styles.kindArt} data-kind={kind.toLowerCase().replace(/\s/g, "-")}>
      {kind === "Typography" ? "Aa" : Array.from({ length: 5 }, (_, index) => <i key={index} />)}
    </span>
  );
}
