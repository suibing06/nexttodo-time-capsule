// The Time Capsule page: write → seal → wait → open by hand.
import "./style.css";
import { markOnboarded, readConfig, readOnboarded } from "./config.ts";
import {
  addYearsKey,
  daysUntil,
  exportText,
  formatDate,
  formatStamp,
  gaokaoKey,
  isOpenable,
  localIso,
  nearestSealed,
  sortOpened,
  sortSealed,
  todayKey,
  type Capsule,
  type CapsuleConfig,
} from "./model.ts";
import { cancelNotification, listCapsules, saveCapsule } from "./storage.ts";
import { langOf, say } from "./text.ts";

const $ = <T extends HTMLElement>(selector: string): T => document.querySelector<T>(selector)!;
const onboarding = $("#onboarding");
const app = $("#app");
const views: Record<string, HTMLElement> = {
  write: $("#view-write"),
  sealed: $("#view-sealed"),
  archive: $("#view-archive"),
};

let config: CapsuleConfig | null = null;
let capsules: Capsule[] = [];
let quick: "year" | "gaokao" | "custom" = "year";
let selected: Capsule | null = null;
let busy = false;

function labels() {
  const t = say();
  document.documentElement.lang = nt.context.language;
  $("#title").textContent = t.tagline;
  $("#tagline").textContent = t.tagline;
  $("#tab-write").textContent = t.writeTab;
  $("#tab-sealed").textContent = t.sealedTab(capsules.filter((c) => c.status === "sealed").length);
  $("#tab-archive").textContent = t.archiveTab(capsules.filter((c) => c.status === "opened").length);
  $("#title-label").textContent = t.titleLabel;
  $<HTMLInputElement>("#title-input").placeholder = t.titlePlaceholder;
  $("#body-label").textContent = t.bodyLabel;
  $<HTMLTextAreaElement>("#body-input").placeholder = t.bodyPlaceholder;
  $("#date-label").textContent = t.openDateLabel;
  $("#quick-year").textContent = t.oneYear;
  $("#quick-gaokao").textContent = t.gaokao;
  $("#quick-custom").textContent = t.custom;
  $("#note-label").textContent = t.noteLabel;
  $<HTMLInputElement>("#mood-input").placeholder = t.moodPlaceholder;
  $<HTMLInputElement>("#weather-input").placeholder = t.weatherPlaceholder;
  $<HTMLInputElement>("#city-input").placeholder = t.cityPlaceholder;
  $("#seal-btn").textContent = t.sealButton;
  $("#archive-heading").textContent = t.archiveHeading;
  $("#export-btn").textContent = t.exportButton;
  $("#export-hint").textContent = t.exportHint;
  $("#confirm-title").textContent = t.sealConfirmTitle;
  $("#confirm-text").textContent = t.sealConfirmText;
  $("#confirm-cancel").textContent = t.sealCancel;
  $("#confirm-ok").textContent = t.sealConfirmOk;
  $("#detail-close").textContent = t.back;
  $("#pin-title").textContent = t.pinTitle;
  $("#pin-prompt").textContent = t.pinPrompt;
  $("#pin-label").textContent = t.pinLabel;
  $("#privacy-note").textContent = t.privacyNote;
  $("#pin-cancel").textContent = t.sealCancel;
  $("#pin-ok").textContent = t.openButton;
  $("#onboard-1").textContent = t.onboarding[0];
  $("#onboard-2").textContent = t.onboarding[1];
  $("#onboard-3").textContent = t.onboarding[2];
  $("#onboard-start").textContent = t.onboardingStart;
  $("#onboard-skip").textContent = t.onboardingSkip;
}

function countdown(c: Capsule): string {
  const t = say();
  const days = daysUntil(c.openAt, todayKey());
  return days <= 0 ? t.openable : t.daysLeft(days);
}

function setQuick(kind: "year" | "gaokao" | "custom") {
  quick = kind;
  const input = $<HTMLInputElement>("#date-input");
  if (kind === "year") input.value = addYearsKey(todayKey(), 1);
  if (kind === "gaokao") input.value = gaokaoKey(todayKey());
  for (const id of ["year", "gaokao", "custom"]) {
    $(`#quick-${id}`).classList.toggle("on", id === kind);
  }
}

function renderWrite() {
  setQuick(quick);
}

function waxMarkup(): string {
  return '<span class="wax big split" aria-hidden="true"><span class="half l">封</span><span class="half r">封</span></span>';
}

function openDetail(c: Capsule) {
  selected = c;
  renderDetail();
  $("#detail-overlay").hidden = false;
}

function renderDetail() {
  const t = say();
  const c = selected;
  const content = $("#detail-content");
  if (!c) return;
  if (c.status === "opened") {
    const note = [c.note.mood, c.note.weather, c.note.city].filter(Boolean).join(" · ");
    content.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "letter opened";
    const title = document.createElement("h2");
    title.textContent = c.title;
    const dates = document.createElement("p");
    dates.className = "dates";
    dates.textContent = `${t.writtenOn(formatStamp(c.createdAt, langOf()))} · ${t.openedOn(formatStamp(c.openedAt, langOf()))}`;
    const body = document.createElement("p");
    body.className = "letter-body";
    body.textContent = c.body;
    wrap.append(title, dates, body);
    if (note) {
      const n = document.createElement("p");
      n.className = "note-line";
      n.textContent = note;
      wrap.append(n);
    }
    content.append(wrap);
    return;
  }
  const openable = isOpenable(c, todayKey());
  content.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.className = "letter sealed";
  wrap.innerHTML = waxMarkup();
  const title = document.createElement("h2");
  title.textContent = c.title;
  const dates = document.createElement("p");
  dates.className = "dates";
  dates.textContent = t.sealedOn(formatDate(c.openAt, langOf()));
  const count = document.createElement("p");
  count.className = "countdown";
  count.textContent = openable ? t.openable : countdown(c);
  wrap.append(title, dates, count);
  if (openable) {
    const open = document.createElement("nt-button");
    open.id = "open-btn";
    open.setAttribute("variant", "tonal");
    open.textContent = t.openButton;
    open.addEventListener("click", () => {
      if (config?.privacyLock) {
        $<HTMLInputElement>("#pin-input").value = "";
        $("#pin-overlay").hidden = false;
        $<HTMLInputElement>("#pin-input").focus();
      } else {
        void performOpen(c);
      }
    });
    wrap.append(open);
  } else {
    const hint = document.createElement("p");
    hint.className = "hint";
    hint.textContent = t.notYet;
    wrap.append(hint);
  }
  content.append(wrap);
}

async function performOpen(c: Capsule) {
  if (busy) return;
  busy = true;
  const t = say();
  const opened: Capsule = { ...c, status: "opened", openedAt: localIso() };
  try {
    await saveCapsule(opened);
  } catch {
    busy = false;
    await nt.ui.toast(t.saveFailed);
    return;
  }
  await cancelNotification(c.id);
  capsules = capsules.map((x) => (x.id === c.id ? opened : x));
  selected = opened;
  $("#pin-overlay").hidden = true;
  // Short seal-crack / letter-unfold animation; the state is already saved, so an interruption is harmless.
  const wrap = $("#detail-content .letter");
  wrap?.classList.add("opening");
  await new Promise((resolve) => window.setTimeout(resolve, 1100));
  busy = false;
  labels();
  renderDetail();
  renderSealed();
  renderArchive();
}

function renderSealed() {
  const t = say();
  const list = sortSealed(capsules);
  const nearest = nearestSealed(capsules);
  const card = $("#nearest-card");
  card.innerHTML = "";
  if (!nearest) {
    const p = document.createElement("p");
    p.className = "empty";
    p.textContent = t.noSealed;
    card.append(p);
  } else {
    const label = document.createElement("span");
    label.className = "nearest-label";
    label.textContent = t.nearestLabel;
    const title = document.createElement("strong");
    title.textContent = nearest.title;
    const count = document.createElement("span");
    count.className = "nearest-count";
    count.textContent = countdown(nearest);
    card.append(label, title, count);
  }
  const listEl = $("#sealed-list");
  listEl.replaceChildren(
    ...list.map((c) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "capsule-row";
      const seal = document.createElement("span");
      seal.className = "wax";
      seal.setAttribute("aria-hidden", "true");
      seal.textContent = "封";
      const info = document.createElement("span");
      info.className = "capsule-info";
      const name = document.createElement("span");
      name.className = "capsule-name";
      name.textContent = c.title;
      const meta = document.createElement("span");
      meta.className = "capsule-meta";
      meta.textContent = `${t.sealedOn(formatDate(c.openAt, langOf()))} · ${countdown(c)}`;
      info.append(name, meta);
      const arrow = document.createElement("span");
      arrow.className = "chev";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "›";
      row.append(seal, info, arrow);
      row.addEventListener("click", () => openDetail(c));
      return row;
    }),
  );
}

function renderArchive() {
  const t = say();
  const list = sortOpened(capsules);
  const box = $("#archive-list");
  $("#export-btn").hidden = list.length === 0;
  box.replaceChildren(
    ...list.map((c) => {
      const card = document.createElement("article");
      card.className = "archive-card";
      const title = document.createElement("h3");
      title.textContent = c.title;
      const dates = document.createElement("p");
      dates.className = "dates";
      dates.textContent = `${t.writtenOn(formatStamp(c.createdAt, langOf()))} · ${t.openedOn(formatStamp(c.openedAt, langOf()))}`;
      const body = document.createElement("p");
      body.className = "archive-body";
      body.textContent = c.body;
      card.append(title, dates, body);
      const note = [c.note.mood, c.note.weather, c.note.city].filter(Boolean).join(" · ");
      if (note) {
        const n = document.createElement("p");
        n.className = "note-line";
        n.textContent = note;
        card.append(n);
      }
      return card;
    }),
  );
  if (!list.length) {
    const p = document.createElement("p");
    p.className = "empty";
    p.textContent = t.noArchive;
    box.append(p);
  }
}

function render() {
  labels();
  renderWrite();
  renderSealed();
  renderArchive();
}

function switchTab(next: "write" | "sealed" | "archive") {
  for (const [key, view] of Object.entries(views)) view.hidden = key !== next;
  for (const id of ["write", "sealed", "archive"]) $(`#tab-${id}`).classList.toggle("on", id === next);
}

async function refresh() {
  config = await readConfig();
  capsules = await listCapsules();
  render();
}

async function saveSealed() {
  if (busy || !config) return;
  const t = say();
  const title = $<HTMLInputElement>("#title-input").value.trim();
  const body = $<HTMLTextAreaElement>("#body-input").value.trim();
  const openAt = $<HTMLInputElement>("#date-input").value;
  if (!title || !body || !/^\d{4}-\d{2}-\d{2}$/.test(openAt)) {
    await nt.ui.toast(t.fillRequired);
    return;
  }
  busy = true;
  const ok = $<HTMLElement>("#confirm-ok");
  ok.textContent = t.sealing;
  $("#confirm-overlay").classList.add("sealing");
  await new Promise((resolve) => window.setTimeout(resolve, 700));
  const capsule: Capsule = {
    id: nt.id(),
    title,
    body,
    note: {
      mood: $<HTMLInputElement>("#mood-input").value.trim(),
      weather: $<HTMLInputElement>("#weather-input").value.trim(),
      city: $<HTMLInputElement>("#city-input").value.trim(),
    },
    createdAt: localIso(),
    openAt,
    status: "sealed",
    openedAt: null,
  };
  try {
    await saveCapsule(capsule);
    capsules = [...capsules, capsule];
    $<HTMLInputElement>("#title-input").value = "";
    $<HTMLTextAreaElement>("#body-input").value = "";
    $<HTMLInputElement>("#mood-input").value = "";
    $<HTMLInputElement>("#weather-input").value = "";
    $<HTMLInputElement>("#city-input").value = "";
    $("#confirm-overlay").hidden = true;
    $("#confirm-overlay").classList.remove("sealing");
    switchTab("sealed");
    render();
    await nt.ui.toast(t.sealedToast);
  } catch {
    $("#confirm-overlay").hidden = true;
    $("#confirm-overlay").classList.remove("sealing");
    await nt.ui.toast(t.saveFailed);
  } finally {
    busy = false;
    ok.textContent = t.sealConfirmOk;
  }
}

$("#seal-btn").addEventListener("click", () => {
  const t = say();
  const title = $<HTMLInputElement>("#title-input").value.trim();
  const body = $<HTMLTextAreaElement>("#body-input").value.trim();
  const openAt = $<HTMLInputElement>("#date-input").value;
  if (!title || !body || !/^\d{4}-\d{2}-\d{2}$/.test(openAt)) {
    void nt.ui.toast(t.fillRequired);
    return;
  }
  $("#confirm-overlay").hidden = false;
});
$("#confirm-cancel").addEventListener("click", () => {
  $("#confirm-overlay").hidden = true;
});
$("#confirm-ok").addEventListener("click", () => void saveSealed());
$("#detail-close").addEventListener("click", () => {
  $("#detail-overlay").hidden = true;
  selected = null;
});
$("#pin-cancel").addEventListener("click", () => {
  $("#pin-overlay").hidden = true;
});
$("#pin-ok").addEventListener("click", () => {
  const t = say();
  const pin = $<HTMLInputElement>("#pin-input").value;
  if (!selected || !config || pin !== config.pin) {
    void nt.ui.toast(t.pinWrong);
    return;
  }
  void performOpen(selected);
});
for (const id of ["year", "gaokao", "custom"] as const) {
  $(`#quick-${id}`).addEventListener("click", () => {
    setQuick(id);
    if (id === "custom") $<HTMLInputElement>("#date-input").focus();
  });
}
$<HTMLInputElement>("#date-input").addEventListener("input", () => {
  quick = "custom";
  for (const id of ["year", "gaokao", "custom"]) $(`#quick-${id}`).classList.toggle("on", id === "custom");
});
for (const id of ["write", "sealed", "archive"] as const) {
  $(`#tab-${id}`).addEventListener("click", () => switchTab(id));
}
$("#export-btn").addEventListener("click", () => {
  const t = say();
  const text = exportText(capsules, langOf());
  const device = nt.device;
  if (device && typeof device.copy === "function") {
    void device
      .copy(text)
      .then(() => nt.ui.toast(t.exported))
      .catch(() => showExport(text));
    return;
  }
  showExport(text);
});
function showExport(text: string) {
  const area = $<HTMLTextAreaElement>("#export-text");
  area.value = text;
  area.hidden = false;
  area.focus();
  area.setSelectionRange(0, text.length);
}
$("#onboard-start").addEventListener("click", () => void start());
$("#onboard-skip").addEventListener("click", () => void start());
async function start() {
  await markOnboarded();
  onboarding.hidden = true;
  app.hidden = false;
  render();
}

void (async () => {
  config = await readConfig();
  capsules = await listCapsules();
  const onboarded = await readOnboarded();
  labels();
  if (onboarded) {
    onboarding.hidden = true;
    app.hidden = false;
    render();
    switchTab("write");
  } else {
    onboarding.hidden = false;
    app.hidden = true;
  }
})();
nt.on("context", () => {
  labels();
  if (!app.hidden) render();
});
nt.on("data", () => {
  if (!app.hidden) void refresh();
});
window.setInterval(() => {
  if (!app.hidden && !$("#detail-overlay").hidden) renderDetail();
}, 60000);
