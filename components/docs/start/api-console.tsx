"use client";

import { useEffect, useState } from "react";

import styles from "@/components/docs/start/start.module.css";
import { Choice, Stage } from "@/components/docs/theme/stage";
import { Button } from "@/components/ui/button";

const REQUESTS = [
  { value: "/api/v1/registry/button", label: "One item" },
  { value: "/api/v1/registry/index", label: "All items" },
  { value: "/api/v1/colors/neutral", label: "Colors" },
  { value: "/api/v1", label: "Index" },
  { value: "/api/v1/registry/missing-item", label: "An error" },
];
const HEADERS = ["content-type", "x-api-version", "ratelimit-remaining"];
type Response = { status: number; time: number; headers: [string, string][]; body: string };

/** Long text and long lists, cut short. The whole response is one request away. */
function shorten(value: unknown): unknown {
  if (typeof value === "string") return value.length > 84 ? `${value.slice(0, 84)}…` : value;
  if (Array.isArray(value)) return [...value.slice(0, 5).map(shorten), ...(value.length > 5 ? [`… ${value.length - 5} more`] : [])];
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shorten(item)]));
  return value;
}

/** A real request to the API, and what came back. */
export function ApiConsole() {
  const [path, setPath] = useState(REQUESTS[0].value);
  const [turn, setTurn] = useState(0);
  const [state, setState] = useState<"idle" | "busy" | "failed">("busy");
  const [response, setResponse] = useState<Response>();

  useEffect(() => {
    const stop = new AbortController();
    const start = performance.now();
    fetch(path, { cache: "no-store", signal: stop.signal })
      .then(async (result) => {
        const time = Math.round(performance.now() - start);
        const body = JSON.stringify(shorten(await result.json()), null, 2);
        setResponse({
          status: result.status,
          time,
          headers: HEADERS.flatMap((name) => {
            const value = result.headers.get(name);
            return value ? [[name, value] as [string, string]] : [];
          }),
          body,
        });
        setState("idle");
      })
      .catch(() => {
        if (stop.signal.aborted) return;
        setResponse(undefined);
        setState("failed");
      });
    return () => stop.abort();
  }, [path, turn]);

  function send(to: string) {
    setState("busy");
    setPath(to);
    setTurn(turn + 1);
  }

  return (
    <Stage
      code={`curl https://www.honestui.com${path}`}
      controls={
        <>
          <Choice
            label="Request"
            onChange={send}
            options={REQUESTS}
            value={path}
          />
          <p className="text-[13.5px]">No key needed</p>
        </>
      }
      label="Try the API"
    >
      <div className={styles.request}>
        <div className={styles.address}>
          <b>GET</b>
          <code>{path}</code>
          <Button aria-busy={state === "busy"} onClick={() => state !== "busy" && send(path)} variant="accent">
            {state === "busy" ? "Sending" : "Send"}
          </Button>
        </div>
        <div aria-live="polite" className={styles.response}>
          {response ? (
            <>
              <p>
                <b data-ok={response.status < 400 || undefined}>{response.status}</b>
                <span>{response.time} ms</span>
                {response.headers.map(([name, value]) => (
                  <span key={name}>{name}: <code>{value}</code></span>
                ))}
              </p>
              <pre aria-label="Response" role="region" tabIndex={0}>{response.body}</pre>
            </>
          ) : (
            <p className={styles.waiting}>{state === "failed" ? "The request did not get through. Check your connection and send it again." : "Waiting for the response."}</p>
          )}
        </div>
      </div>
    </Stage>
  );
}
