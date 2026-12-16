// Standalone documents for HtmlVisual. Keep them readable here and quote
// them once when writing the program. Both run under the normal visual policy.
export const handshake = `<style>
  * { box-sizing: border-box }
  .exchange { max-width: 34rem; margin: auto; padding: 14px; border-radius: 12px; background: var(--surface) }
  .ends, .controls { display: flex; align-items: center; justify-content: space-between; gap: 8px }
  .ends b { display: inline-flex; align-items: center; gap: 6px; font-weight: 550 }
  .ends svg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linejoin: round; stroke-linecap: round }
  ol { margin: 10px 28px 0; list-style: none; border-inline: 1px dashed var(--border); padding: 0 }
  li { position: relative; height: 52px; display: grid; place-items: center; color: var(--muted) }
  li::before { content: ""; position: absolute; inset-inline: 0; border-top: 1px dashed currentColor }
  li::after { content: ""; position: absolute; right: 0; border-top: 1.5px solid currentColor; border-right: 1.5px solid currentColor; width: 7px; height: 7px; transform: rotate(45deg) }
  li:nth-child(2)::after { left: 0; right: auto; transform: rotate(-135deg) }
  li span { position: relative; padding: 3px 10px; background: var(--surface); font-size: 13px; font-weight: 550 }
  li.done, li.active { color: var(--accent) }
  li.done::before, li.active::before { border-top: 1.75px solid }
  li.active span { background: var(--accent); color: var(--accent-foreground); border-radius: 7px; box-shadow: 0 0 0 5px var(--surface) }
  .controls { flex-wrap: wrap; margin-top: 14px }
  .controls div { display: flex; gap: 6px }
  #next { color: var(--background); background: var(--foreground) }
  #count { font-size: 13px; font-variant-numeric: tabular-nums; color: var(--muted) }
  p { margin: 10px 0 0; line-height: 1.5; text-wrap: pretty }
</style>
<div class="exchange">
  <div class="ends">
    <b><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="13" rx="2"/><path d="M2 20h20"/></svg>Client</b>
    <b><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h1m-1 10h1"/></svg>Server</b>
  </div>
  <ol aria-label="Messages in order">
    <li><span>SYN</span></li>
    <li><span>SYN-ACK</span></li>
    <li><span>ACK</span></li>
  </ol>
</div>
<div class="controls">
  <span id="count"></span>
  <div><button id="back">Back</button><button id="next">Next</button></div>
</div>
<p role="status" id="note"></p>
<script>
  const descriptions = [
    'The client requests a connection and sends its starting sequence number.',
    'The server acknowledges the client and sends its own starting sequence number.',
    'The client acknowledges the server. Both sides can now exchange data.'
  ];
  const messages = document.querySelectorAll('li');
  const back = document.getElementById('back');
  const next = document.getElementById('next');
  let step = 0;
  function show(index) {
    step = index;
    messages.forEach((item, i) => {
      item.className = i === step ? 'active' : i < step ? 'done' : '';
      if (i === step) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    document.getElementById('note').textContent = descriptions[step];
    document.getElementById('count').textContent = 'Step ' + (step + 1) + ' of 3';
    back.disabled = step === 0;
    next.textContent = step === 2 ? 'Start over' : 'Next';
  }
  next.onclick = () => show((step + 1) % 3);
  back.onclick = () => show(Math.max(0, step - 1));
  show(0);
</script>`;

export const ballFlight = `<style>
  * { box-sizing: border-box }
  .inputs, .readings { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px }
  label { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; font-weight: 500 }
  input[type=range] { width: 100%; margin: 4px 0; cursor: pointer }
  output { color: var(--foreground); font-variant-numeric: tabular-nums; font-weight: 550 }
  canvas { width: 100%; height: clamp(158px, 39vw, 222px); margin-block: 12px; border-radius: 12px; background: var(--surface) }
  .readings { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-block: 16px; color: var(--muted); font-size: 13px }
  .readings output { display: block; margin-top: 2px; font-size: clamp(16px, 4.5vw, 22px); letter-spacing: -.03em }
  .actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px }
  #go { background: var(--foreground); color: var(--background); min-width: 78px }
</style>
<div class="inputs">
  <label>Speed <output id="speedValue" for="speed"></output><input id="speed" aria-label="Speed" type="range" min="10" max="60" value="40"></label>
  <label>Angle <output id="angleValue" for="angle"></output><input id="angle" aria-label="Angle" type="range" min="5" max="85" value="45"></label>
</div>
<canvas id="path" role="img" aria-label="Arc of a ball in flight" aria-describedby="readings"></canvas>
<div class="readings" id="readings">
  <div>Distance<output id="distance"></output></div>
  <div>Peak<output id="peak"></output></div>
  <div>Air time<output id="time"></output></div>
</div>
<div class="actions"><button id="go">Launch</button><button id="reset">Reset</button></div>
<script>
  const byId = (id) => document.getElementById(id);
  const canvas = byId('path'), g = canvas.getContext('2d');
  const speed = byId('speed'), angle = byId('angle'), start = byId('go');
  let distance, height, time, fraction = 0, animation = 0;
  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const scale = Math.min((w - 42) / distance, (h - 46) / height);
    const left = (w - distance * scale) / 2;
    const x = t => left + t * distance * scale;
    const y = t => h - 22 - 4 * t * (1 - t) * height * scale;
    function arc(end) {
      g.beginPath();
      g.moveTo(x(0), y(0));
      for (let i = 1; i <= 100; i++) {
        const t = end * i / 100;
        g.lineTo(x(t), y(t));
      }
    }
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'var(--border)';
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 0; i < 5; i++) {
      const row = h - 22 - i * (h - 44) / 4;
      g.moveTo(14, row); g.lineTo(w - 14, row);
    }
    g.stroke();
    arc(1);
    g.fillStyle = 'var(--accent)';
    g.globalAlpha = 0.07;
    g.fill();
    g.globalAlpha = 1;
    g.setLineDash([5, 5]);
    g.lineWidth = 1.8;
    g.strokeStyle = 'var(--accent)';
    g.stroke();
    g.setLineDash([]);
    g.lineWidth = 2.5;
    arc(fraction);
    g.stroke();
    g.beginPath();
    g.arc(x(fraction), y(fraction), 7, 0, 2 * Math.PI);
    g.fill();
    g.strokeStyle = 'var(--background)';
    g.stroke();
  }
  function resize() {
    const ratio = devicePixelRatio || 1;
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }
  function pause() {
    cancelAnimationFrame(animation);
    animation = 0;
    start.textContent = fraction === 1 ? 'Replay' : fraction > 0 ? 'Resume' : 'Launch';
  }
  function update() {
    fraction = 0;
    pause();
    const a = +angle.value * Math.PI / 180, v = +speed.value;
    time = 2 * v * Math.sin(a) / 9.81;
    distance = v * Math.cos(a) * time;
    height = Math.pow(v * Math.sin(a), 2) / (2 * 9.81);
    byId('speedValue').value = v + ' m/s';
    byId('angleValue').value = angle.value + '°';
    byId('distance').value = distance.toFixed(1) + ' m';
    byId('peak').value = height.toFixed(1) + ' m';
    byId('time').value = time.toFixed(2) + ' s';
    draw();
  }
  start.onclick = () => {
    if (animation) return pause();
    if (fraction >= 1) fraction = 0;
    const at = performance.now() - fraction * time * 1000;
    start.textContent = 'Pause';
    function tick(now) {
      fraction = Math.max(0, Math.min(1, (now - at) / (time * 1000)));
      draw();
      if (fraction < 1) animation = requestAnimationFrame(tick);
      else pause();
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) tick(at + time * 1000 + 1);
    else animation = requestAnimationFrame(tick);
  };
  byId('reset').onclick = () => {
    speed.value = '40';
    angle.value = '45';
    update();
  };
  speed.oninput = angle.oninput = update;
  update();
  new ResizeObserver(resize).observe(canvas);
</script>`;
