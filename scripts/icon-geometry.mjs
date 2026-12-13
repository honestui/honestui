// Chromium handles arcs, relative path commands, primitives and transforms
// during generation. The resulting drawings never need browser APIs at runtime.
export function traceIcons(batch) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const distance = ([x, y], [u, v]) => Math.hypot(x - u, y - v);
  const point = (p) => p.map((n) => Math.round(n * 10) / 10).join(" ");
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

  // Retain extrema/corners, with coarser tolerance for the faceted style.
  function simplify(points, tolerance) {
    const a = points[0],
      b = points.at(-1);
    const length = distance(a, b) ** 2 || 1;
    let max = tolerance,
      split = 0;
    for (let i = 1; i < points.length - 1; i++) {
      const p = points[i];
      const t =
        ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) /
        length;
      const error = distance(p, lerp(a, b, Math.max(0, Math.min(1, t))));
      if (error > max) {
        split = i;
        max = error;
      }
    }
    if (!split) return [a, b];
    return [
      ...simplify(points.slice(0, split + 1), tolerance).slice(0, -1),
      ...simplify(points.slice(split), tolerance),
    ];
  }

  // Deform the whole drawing gently, not each segment independently. Shared
  // endpoints move together and short arcs don't accumulate little kinks.
  function pen([x, y]) {
    return [
      x + 0.32 * Math.sin(y * 0.39 + x * 0.12),
      y + 0.28 * Math.sin(x * 0.45 - y * 0.14),
    ];
  }

  function curve(points) {
    const closed =
      distance(points[0], points.at(-1)) < 0.1 && points.length > 3;
    const pts = closed ? points.slice(0, -1) : points;
    let d = "M" + point(closed ? lerp(pts.at(-1), pts[0], 0.5) : pts[0]);
    for (let i = closed ? 0 : 1; i < pts.length; i++) {
      const a = pts[(i + pts.length - 1) % pts.length],
        b = pts[i],
        c = pts[(i + 1) % pts.length];
      const last = !closed && i === pts.length - 1;
      const end = last ? b : lerp(b, c, Math.min(0.5, 1.6 / distance(b, c)));
      if (last) d += "L" + point(b);
      else
        d +=
          "L" +
          point(lerp(b, a, Math.min(0.5, 1.6 / distance(a, b)))) +
          "Q" +
          point(b) +
          " " +
          point(end);
    }
    return d + (closed ? "Z" : "");
  }

  function pixelate(paths, solid, threshold = 11) {
    ctx.setTransform(4, 0, 0, 4, 0, 0);
    ctx.clearRect(0, 0, 24, 24);
    ctx.lineWidth = 1.55;
    ctx.lineCap = ctx.lineJoin = "round";
    const path = new Path2D(paths);
    if (solid) ctx.fill(path);
    else ctx.stroke(path);
    const data = ctx.getImageData(0, 0, 96, 96).data;
    let d = "";
    let cells = 0;
    // Merge horizontal runs. Six supersamples per axis per cell.
    for (let y = 0; y < 16; y++) {
      let start = -1;
      for (let x = 0; x <= 16; x++) {
        let coverage = 0;
        if (x < 16)
          for (let i = 0; i < 6; i++)
            for (let j = 0; j < 6; j++)
              coverage += data[4 * ((6 * y + i) * 96 + 6 * x + j) + 3];
        if (coverage > 255 * threshold) {
          if (start < 0) start = x;
        } else if (start >= 0) {
          cells += x - start;
          d += `M${start * 1.5} ${y * 1.5}H${x * 1.5}v1.5H${start * 1.5}Z`;
          start = -1;
        }
      }
    }
    return { d, cells };
  }

  return batch.map(({ svg, solid }) => {
    document.body.innerHTML = svg;
    const root = document.querySelector("svg");
    const box = root.viewBox.baseVal;
    const scale = (solid ? 20 : 22) / Math.max(box.width, box.height);
    const lines = [];
    for (const el of root.querySelectorAll(
      "path,circle,rect,ellipse,line,polyline,polygon",
    )) {
      if (el.closest("defs,clipPath,mask")) continue;
      const matrix = root.getCTM().inverse().multiply(el.getCTM());
      const length = el.getTotalLength();
      if (!length) continue;
      const steps = Math.max(1, Math.ceil(length * scale * 5));
      let line = [];
      for (let i = 0; i <= steps; i++) {
        const { x, y } = el
          .getPointAtLength((length * i) / steps)
          .matrixTransform(matrix);
        const p = [
          12 + (x - box.x - box.width / 2) * scale,
          12 + (y - box.y - box.height / 2) * scale,
        ];
        if (line.length && distance(p, line.at(-1)) > 0.45) {
          lines.push(line);
          line = [];
        }
        line.push(p);
      }
      lines.push(line);
    }
    let outline = "",
      angular = "",
      soft = "",
      sketch = "",
      interior = "";
    let inkLength = 0;
    let stencilDots = "";
    for (const line of lines) {
      if (line.length < 2) continue;
      // A short stroke is a deliberate dot (e.g. WifiZero). Keep it long
      // enough to survive coordinate quantization and butt-capped stencils.
      const dot = line.length === 2 && distance(line[0], line[1]) < 0.1;
      if (dot) {
        // Butt caps cannot carry a point. Give the stencil its own square
        // punch without changing the location or weight of the round dots.
        const [x, y] = line[0];
        stencilDots += `M${point([x - 1.25, y - 1.25])}h2.5v2.5h-2.5Z`;
        // A zero-length round-capped stroke makes a circular eye or dot.
        sketch += `M${point(pen(line[0]))}h0`;
        line[0][0] -= 0.35;
        line[1][0] += 0.35;
      }
      const pts = simplify(line, 0.085);
      for (let i = 1; i < pts.length; i++)
        inkLength += distance(pts[i - 1], pts[i]);
      const closed = pts.length > 3 && distance(pts[0], pts.at(-1)) < 0.35;
      if (closed) pts[pts.length - 1] = pts[0];
      const path = "M" + pts.map(point).join("L") + (closed ? "Z" : "");
      outline += path;
      if (closed) interior += path;
      const corners = simplify(pts, 0.55);
      angular +=
        "M" +
        (closed && corners.length < 4 ? pts : corners).map(point).join("L") +
        (closed ? "Z" : "");
      soft += curve(simplify(pts, 0.22));
      if (!dot) {
        const warped = line.map(pen);
        if (closed) warped[warped.length - 1] = warped[0];
        sketch += curve(simplify(warped, 0.09));
      }
    }
    // On a 24-unit canvas more than ~90 units of linework makes the bold
    // styles run together. Use the same measure to reject low-coverage cells.
    const density = solid
      ? 0
      : Math.max(0, Math.min(1, Math.round((inkLength - 90) / 3) / 10));
    let pixels = pixelate(outline, solid, 11 + 6 * density);
    if (!pixels.cells) pixels = pixelate(outline, false, 2);
    // Aligned grid icons can light up two adjacent columns for a single
    // border. Re-sample those at half coverage, keeping the original if
    // thresholding loses more than half the ink.
    if (!solid && pixels.cells > 112) {
      const thinner = pixelate(outline, false, 18);
      if (thinner.cells >= pixels.cells / 2) pixels = thinner;
    }
    return {
      solid,
      outline,
      angular,
      soft,
      sketch,
      pixels: pixels.d,
      interior,
      density: density || undefined,
      stencilDots: stencilDots || undefined,
    };
  });
}
