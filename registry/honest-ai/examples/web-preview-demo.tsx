"use client"

import { WebPreview, type WebPreviewLog } from "@/registry/honest-ai/ai/web-preview"
import { useWebPreviewDocument } from "@/registry/honest-ai/lib/web-preview-document"

const page = `
<style>
  main {
    display: grid;
    min-height: 100vh;
    place-content: center;
    justify-items: center;
    padding: 18px;
    text-align: center;
    background: radial-gradient(ellipse at 50% -10%, #e2ebff, transparent 68%), #fafbfe;
  }
  .documents { position: relative; width: 164px; height: 115px; }
  .sheet {
    position: absolute;
    width: 88px;
    height: 100px;
    left: 38px;
    top: 5px;
    padding: 12px;
    text-align: left;
    color: #20283a;
    border-radius: 5px;
    background: #fff;
    box-shadow: inset 0 0 0 1px #1f387811, 0 1px 2px #193b7714, 0 6px 18px #24468419;
  }
  .back { transform: translate(-23px, 3px) rotate(-14deg) scale(.88); background: #d8e5ff; }
  .back + .back { transform: translate(24px, 3px) rotate(15deg) scale(.88); background: #bacffb; }
  .stamp { display: flex; align-items: center; gap: 3px; font-size: 9px; line-height: 1; font-weight: 650; }
  .stamp::before { content: ""; width: 11px; height: 9px; background: repeating-linear-gradient(90deg,#225dde 0 3px,transparent 3px 4px); transform: skew(-22deg); }
  .sheet small { display: block; margin-top: 10px; font-size: 7px; color: #6f798d; }
  .amount { font-size: 13px; line-height: 15px; font-weight: 620; letter-spacing: -.03em; }
  .lines { display: block; height: 17px; margin-top: 8px; background: repeating-linear-gradient(#e3e7f1 0 2px,transparent 2px 6px); }
  .paid { position: absolute; right: -14px; bottom: 10px; width: 35px; height: 35px; padding: 6px; border-radius: 50%; background: linear-gradient(#477eff, #1957e9); box-shadow: inset 0 0 0 1px #153cb926, inset 0 1px 2px #ffffffb0, 0 4px 12px #002c8f33; }
  h1 { margin-top: 15px; font-size: clamp(24px,6.4vw,36px); font-weight: 590; line-height: 1.08; letter-spacing: -.046em; text-wrap: balance; }
  p { max-width: 37ch; margin: 10px 0 20px; color: #565d6a; line-height: 1.45; text-wrap: pretty; }
  form { display: flex; gap: 4px; width: min(330px, 100%); padding: 4px; border: 1px solid #d8dce5; background: white; border-radius: 13px; box-shadow: 0 2px 4px #263f7309; }
  input { min-width: 0; width: 100%; padding: 4px 6px; border: 0; border-radius: 8px; background: none; }
  input::placeholder { color: #6a7080; }
  button { cursor: pointer; white-space: nowrap; padding: 8px 12px; border: 0; border-radius: 9px; font-size: 13px; font-weight: 550; color: white; background: #181a20; }
  button:hover { background: #343743; }
  form:focus-within { outline: 2px solid #2763ef; outline-offset: 2px; }
  input:focus { outline: none; }
  @media (prefers-color-scheme: dark) {
    main { color: #f5f7fb; background: radial-gradient(ellipse at 50% -20%, #213969, transparent 77%), #101318; }
    p { color: #bbc3d1; }
    form { background: #1c202a; border-color: #373f51; }
    input { color: #fff; }
    input::placeholder { color: #a2a9b7; }
    button { background: #fff; color: #181a20; }
    button:hover { background: #e8efff; }
  }
  @media (max-width: 340px) {
    main { padding: 14px; }
    .documents { transform: scale(.85); margin-block: -8px; }
    form { flex-wrap: wrap; padding: 6px; }
    button { width: 100%; }
  }
</style>
<main aria-label="Folio waitlist">
  <div class="documents" aria-hidden="true">
    <div class="sheet back"></div>
    <div class="sheet back"></div>
    <div class="sheet">
      <div class="stamp">Folio</div>
      <small>Invoice 0284</small>
      <div class="amount">$1,284.37</div>
      <span class="lines"></span>
      <svg class="paid" viewBox="0 0 24 24" fill="none">
        <path d="m5 12 5 5 9-10" stroke="white" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </div>
  </div>
  <h1>Ship invoices in one click</h1>
  <p>Send invoices, track payments and follow up on overdue bills from one place.</p>
  <form onsubmit="event.preventDefault(); this.querySelector('button').textContent = 'Joined';">
    <input type="email" placeholder="you@company.com" aria-label="Email" required />
    <button type="submit">Join waitlist</button>
  </form>
</main>`

const logs: WebPreviewLog[] = [
  { level: "info", time: "12:04:31", message: "[vite] connected." },
  { level: "log", time: "12:04:31", message: "Rendered <Waitlist /> in 4ms" },
  { level: "warn", time: "12:04:32", message: "Image is missing an alt attribute: hero.png" },
]

export default function WebPreviewDemo() {
  const srcDoc = useWebPreviewDocument(page)
  return (
    <div className="w-full max-w-2xl min-w-0">
      <WebPreview
        url="http://localhost:5173/waitlist"
        title="Waitlist page preview"
        showOpenInNewTab={false}
        srcDoc={srcDoc}
        height={364}
        logs={logs}
      />
    </div>
  )
}
