// Capsules live one per storage key, so two devices never overwrite a whole list.
import { CONFIG_KEY, ONBOARDED_KEY } from "./config.ts";
import type { Capsule, CapsuleNote } from "./model.ts";

const PREFIX = "capsule:";
export const capsuleKey = (id: string): string => `${PREFIX}${id}`;

const text = (v: unknown): string => (typeof v === "string" ? v : "");
const note = (v: unknown): CapsuleNote => {
  const n = v !== null && typeof v === "object" ? (v as Record<string, unknown>) : {};
  return { mood: text(n.mood), weather: text(n.weather), city: text(n.city) };
};

export function parseCapsule(raw: unknown): Capsule | null {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return null;
  const v = raw as Record<string, unknown>;
  const id = text(v.id);
  const title = text(v.title);
  const body = text(v.body);
  const openAt = text(v.openAt);
  if (!id || !title || !body || !/^\d{4}-\d{2}-\d{2}$/.test(openAt)) return null;
  const status = v.status === "opened" ? "opened" : "sealed";
  return {
    id,
    title,
    body,
    note: note(v.note),
    createdAt: text(v.createdAt),
    openAt,
    status,
    openedAt: status === "opened" ? text(v.openedAt) || null : null,
  };
}

export async function listCapsules(): Promise<Capsule[]> {
  try {
    const keys = (await nt.storage.keys()).filter((k) => k.startsWith(PREFIX));
    const items = await Promise.all(
      keys.map(async (key) => {
        try {
          return parseCapsule(await nt.storage.get(key));
        } catch {
          return null;
        }
      }),
    );
    return items.filter((c): c is Capsule => c !== null);
  } catch {
    return [];
  }
}

export async function saveCapsule(capsule: Capsule): Promise<void> {
  await nt.storage.set(capsuleKey(capsule.id), capsule);
}

export async function cancelNotification(id: string): Promise<void> {
  try {
    if (nt.context.can.notify) await nt.notify.cancel(`capsule:${id}`);
  } catch {
    // A notification that was never scheduled is harmless.
  }
}

export const SETTING_KEYS = [CONFIG_KEY, ONBOARDED_KEY];
