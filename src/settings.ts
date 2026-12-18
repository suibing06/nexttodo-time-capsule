// Settings: optional privacy lock, notification and early reminder. Kept out of the way.
import "./settings.css";
import { readConfig, writeConfig } from "./config.ts";
import { isValidPin, type CapsuleConfig } from "./model.ts";
import { say } from "./text.ts";

type NtSwitch = HTMLElement & { checked: boolean };
const $ = <T extends HTMLElement>(selector: string): T => document.querySelector<T>(selector)!;
const lock = $<NtSwitch>("#lock");
const notify = $<NtSwitch>("#notify");
const early = $<NtSwitch>("#early");
const pinInput = $<HTMLInputElement>("#pin-input");
const pinField = $("#pin-field");

let config: CapsuleConfig | null = null;

function render() {
  const t = say();
  const c = config;
  if (!c) return;
  document.documentElement.lang = nt.context.language;
  $("#settings-title").textContent = t.settingsTitle;
  $("#lock-label").textContent = t.privacyLock;
  $("#lock-sub").textContent = t.privacyLockSub;
  $("#pin-label").textContent = t.pinSetting;
  pinInput.placeholder = t.pinPlaceholder;
  $("#pin-hint").textContent = t.privacyNote;
  $("#notify-label").textContent = t.notifyLabel;
  $("#notify-sub").textContent = nt.context.can.notify ? t.notifySub : t.notifyUnsupported;
  $("#early-label").textContent = t.notifyEarly;
  $("#early-sub").textContent = t.notifyEarlySub;
  $("#save").textContent = t.save;
  lock.checked = c.privacyLock;
  notify.checked = c.notify;
  early.checked = c.notifyEarly;
  pinInput.value = c.pin;
  pinField.hidden = !lock.checked;
  notify.toggleAttribute("disabled", !nt.context.can.notify);
  early.toggleAttribute("disabled", !nt.context.can.notify);
  $("#notify-note").textContent = nt.context.can.notify ? "" : t.notifyUnsupported;
}

lock.addEventListener("change", () => {
  pinField.hidden = !lock.checked;
  if (lock.checked) pinInput.focus();
});
$("#save").addEventListener("click", () => {
  void (async () => {
    const t = say();
    const pin = pinInput.value.trim();
    if (lock.checked && !isValidPin(pin)) {
      await nt.ui.toast(t.pinInvalid);
      return;
    }
    const next: CapsuleConfig = {
      privacyLock: lock.checked && isValidPin(pin),
      pin: isValidPin(pin) ? pin : "",
      notify: nt.context.can.notify && notify.checked,
      notifyEarly: nt.context.can.notify && early.checked,
    };
    try {
      await writeConfig(next);
      config = next;
      await nt.ui.toast(t.saved);
    } catch {
      await nt.ui.toast(t.saveFailedSettings);
    }
  })();
});

void (async () => {
  config = await readConfig();
  render();
})();
nt.on("context", () => render());
