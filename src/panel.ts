// Read-only card at the top of Next: the nearest sealed capsule and its countdown.
// The host has no API to open a plugin page from a panel, so this card is display-only.
import "./panel.css";
import { daysUntil, nearestSealed, todayKey } from "./model.ts";
import { listCapsules } from "./storage.ts";
import { say } from "./text.ts";

const box = document.querySelector<HTMLElement>("#panel")!;
let seq = 0;

async function draw() {
  const mine = ++seq;
  const t = say();
  const nearest = nearestSealed(await listCapsules());
  if (mine !== seq) return;
  const row = document.createElement("div");
  row.className = "capsule-panel";
  if (!nearest) {
    row.classList.add("empty");
    row.textContent = t.panelNoCapsule;
    box.replaceChildren(row);
    return;
  }
  const seal = document.createElement("span");
  seal.className = "wax";
  seal.setAttribute("aria-hidden", "true");
  seal.textContent = "封";
  const label = document.createElement("span");
  label.className = "label";
  label.textContent = t.panelNearest;
  const title = document.createElement("span");
  title.className = "title";
  title.textContent = nearest.title;
  const count = document.createElement("span");
  count.className = "count";
  const days = daysUntil(nearest.openAt, todayKey());
  count.textContent = days <= 0 ? t.panelReady : t.daysLeft(days);
  row.append(seal, label, title, count);
  box.replaceChildren(row);
}

void draw();
window.setInterval(() => void draw(), 60000);
nt.on("context", () => void draw());
nt.on("data", () => void draw());
