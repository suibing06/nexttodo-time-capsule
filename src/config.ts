// Settings for the time capsule: optional privacy lock, notifications and early reminder.
import type { CapsuleConfig } from "./model.ts";
import { isValidPin } from "./model.ts";

export const CONFIG_KEY = "capsuleConfig";
export const ONBOARDED_KEY = "capsuleOnboarded";

export const defaultConfig = (): CapsuleConfig => ({
  privacyLock: false,
  pin: "",
  notify: false,
  notifyEarly: false,
});

export function normalizeConfig(raw: unknown, canNotify = true): CapsuleConfig {
  const fallback = defaultConfig();
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return fallback;
  const v = raw as Record<string, unknown>;
  const pin = typeof v.pin === "string" && isValidPin(v.pin) ? v.pin : "";
  return {
    privacyLock: v.privacyLock === true && pin !== "",
    pin,
    notify: canNotify && v.notify === true,
    notifyEarly: canNotify && v.notifyEarly === true,
  };
}

export async function readConfig(): Promise<CapsuleConfig> {
  try {
    return normalizeConfig(await nt.storage.get(CONFIG_KEY), nt.context.can.notify);
  } catch {
    return defaultConfig();
  }
}

export async function writeConfig(config: CapsuleConfig): Promise<void> {
  await nt.storage.set(CONFIG_KEY, config);
}

export async function readOnboarded(): Promise<boolean> {
  try {
    return (await nt.storage.get(ONBOARDED_KEY)) === true;
  } catch {
    return false;
  }
}

export async function markOnboarded(): Promise<void> {
  try {
    await nt.storage.set(ONBOARDED_KEY, true);
  } catch {
    // Onboarding can show again next time; it never blocks writing.
  }
}
