/**
 * Both sides of the transport must agree on event boundaries. A provider can
 * wrap JSON over several data fields, send one complete object per line, or
 * stop without a trailing blank line. Preserve IDs, comments and event names.
 */
export function createCompletionDecoder() {
  const decoder = new TextDecoder();
  let buffer = "";
  let lines: string[] = [];
  let fields: string[] = [];

  return function decode(chunk?: Uint8Array) {
    const frames: { event: string; data: string }[] = [];
    function flush() {
      if (!lines.length) return;
      frames.push({ event: lines.join("\n").replace(/\r$/, ""), data: fields.join("\n").trim() });
      lines = [];
      fields = [];
    }

    buffer += decoder.decode(chunk, { stream: chunk !== undefined });
    const complete = buffer.split("\n");
    buffer = chunk === undefined ? "" : complete.pop() ?? "";
    for (const line of complete) {
      if (!line.trim()) {
        flush();
        continue;
      }
      if (line.startsWith("data:")) {
        const data = line.slice(5).trim();
        if (data === "[DONE]" && fields.length) flush();
        else if (fields.at(-1)?.endsWith("}")) {
          // Some compatible endpoints omit the blank separator. A nested
          // object can end with "}" too, so verify the entire pending value.
          try {
            JSON.parse(fields.join("\n"));
            flush();
          } catch { /* The next data line continues the same JSON. */ }
        }
        fields.push(data);
      }
      lines.push(line);
      if (fields.length === 1 && fields[0] === "[DONE]") {
        flush();
        return frames;
      }
    }
    if (chunk === undefined) flush();
    return frames;
  };
}
