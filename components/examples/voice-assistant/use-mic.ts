"use client";

import { useCallback, useEffect, useRef } from "react";

type Result = { isFinal: boolean; 0: { transcript: string } };
type Recognition = {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<Result> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

export type MicProblem = "unsupported" | "blocked" | "silent" | "failed";

export const MIC_PROBLEMS: Record<MicProblem, string> = {
  unsupported: "This browser can’t turn speech into text. Type or tap a phrase instead.",
  blocked: "The microphone is blocked. Allow it in your browser’s site settings, or type instead.",
  silent: "I didn’t hear anything. Try again, or type instead.",
  failed: "Speech recognition isn’t working here. Type or tap a phrase instead.",
};

function recognitionClass() {
  const scope = window as unknown as Record<string, (new () => Recognition) | undefined>;
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
}

/** Hears one thing at a time with the browser's own speech recognition. Nothing is recorded here. */
export function useMic() {
  const level = useRef(0);
  const close = useRef<((keep: boolean) => void) | null>(null);
  useEffect(() => () => close.current?.(false), []);

  const listen = useCallback(
    async (on: { hear: (text: string) => void; done: (text: string) => void; fail: (problem: MicProblem) => void }) => {
      close.current?.(false);
      const Recognition = recognitionClass();
      if (!Recognition || !navigator.mediaDevices) return on.fail("unsupported");

      let ended = false;
      let heard = "";
      let stream: MediaStream | null = null;
      let context: AudioContext | null = null;
      let frame = 0;
      const recognition = new Recognition();
      const finish = () => {
        ended = true;
        cancelAnimationFrame(frame);
        level.current = 0;
        stream?.getTracks().forEach((track) => track.stop());
        void context?.close();
        recognition.onresult = recognition.onerror = recognition.onend = null;
        close.current = null;
      };
      close.current = (keep) => {
        if (ended) return;
        // Stopping keeps what was said so far. Leaving throws it away.
        if (keep && stream) return recognition.stop();
        recognition.abort();
        finish();
      };

      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {
        if (!ended) {
          finish();
          on.fail("blocked");
        }
        return;
      }
      if (ended) return stream.getTracks().forEach((track) => track.stop());

      context = new AudioContext();
      const analyser = context.createAnalyser();
      analyser.fftSize = 512;
      context.createMediaStreamSource(stream).connect(analyser);
      const samples = new Float32Array(analyser.fftSize);
      const read = () => {
        analyser.getFloatTimeDomainData(samples);
        let sum = 0;
        for (const sample of samples) sum += sample * sample;
        level.current = Math.min(1, Math.sqrt(sum / samples.length) * 3.4);
        frame = requestAnimationFrame(read);
      };
      read();

      recognition.lang = "en-GB";
      recognition.interimResults = true;
      recognition.onresult = ({ results }) => {
        heard = Array.from(results, (result) => result[0].transcript).join(" ").trim();
        on.hear(heard);
      };
      recognition.onerror = ({ error }) => {
        finish();
        if (error === "aborted") return;
        on.fail(error === "not-allowed" ? "blocked" : error === "no-speech" ? "silent" : "failed");
      };
      recognition.onend = () => {
        finish();
        if (heard) on.done(heard);
        else on.fail("silent");
      };
      try {
        recognition.start();
      } catch {
        finish();
        on.fail("failed");
      }
    },
    [],
  );

  return {
    listen,
    readLevel: useCallback(() => level.current, []),
    stop: useCallback((keep: boolean) => close.current?.(keep), []),
  };
}
