// Read-only card at the top of Next: the nearest sealed capsule and its countdown.
// The host has no API to open a plugin page from a panel, so this card is display-only.
import "./panel.css";
import { daysUntil, nearestSealed, todayKey } from "./model.ts";
import { listCapsules } from "./storage.ts";
import { say } from "./text.ts";

const box = document.querySelector<HTMLElement>("#panel")!;
let seq = 0;

const SEAL_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="m3 8 9 6 9-6"/><path d="M9 4h6"/></svg>';
const OPEN_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 20h14"/></svg>';
const CLOCK_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';

async function draw() {
  const mine = ++seq;
  const t = say();
  const nearest = nearestSealed(await listCapsules());
  if (mine !== seq) return;

  const row = document.createElement("div");
  row.className = "capsule-panel";
  if (!nearest) {
    row.classList.add("empty");
    const seal = document.createElement("span");
    seal.className = "seal";
    seal.setAttribute("aria-hidden", "true");
    seal.innerHTML = SEAL_SVG;
    const body = document.createElement("span");
    body.className = "body";
    const title = document.createElement("span");
    title.className = "title";
    title.textContent = t.panelNoCapsule;
    body.append(title);
    row.append(seal, body);
    box.replaceChildren(row);
    return;
  }

  const days = daysUntil(nearest.openAt, todayKey());
  const ready = days <= 0;
  row.classList.add(ready ? "ready" : "sealed");

  const seal = document.createElement("span");
  seal.className = "seal";
  seal.setAttribute("aria-hidden", "true");
  seal.innerHTML = ready ? OPEN_SVG : SEAL_SVG;

  const body = document.createElement("span");
  body.className = "body";
  const label = document.createElement("span");
  label.className = "label";
  label.textContent = t.panelNearest;
  const title = document.createElement("span");
  title.className = "title";
  title.textContent = nearest.title;
  body.append(label, title);

  const count = document.createElement("span");
  count.className = "count";
  count.innerHTML = ready ? OPEN_SVG : CLOCK_SVG;
  count.append(document.createTextNode(ready ? t.panelReady : t.daysLeft(days)));

  row.append(seal, body, count);
  box.replaceChildren(row);
}

void draw();
window.setInterval(() => void draw(), 60000);
nt.on("context", () => void draw());
nt.on("data", () => void draw());
