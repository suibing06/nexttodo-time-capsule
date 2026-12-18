// Daily check: schedule a notification for any sealed capsule within 30 days, and cancel
// ones that are opened, already due or still far away. The page can always open a due letter
// on its own, so a missed background run never blocks the ritual.
import { readConfig } from "./config.ts";
import { isOpenable, notificationAt, notifyId, todayKey } from "./model.ts";
import { listCapsules } from "./storage.ts";
import { say } from "./text.ts";

const CHECK_MS = 6 * 60 * 60 * 1000;

async function cancel(id: string) {
  try {
    await nt.notify.cancel(id);
  } catch {
    // Nothing scheduled under this id.
  }
}

async function sync() {
  if (!nt.context.can.notify) return;
  const t = say();
  const [config, capsules] = await Promise.all([readConfig(), listCapsules()]);
  const today = todayKey();
  for (const c of capsules) {
    if (!config.notify || c.status === "opened" || isOpenable(c, today)) {
      await cancel(notifyId(c));
      continue;
    }
    const at = notificationAt(c, today, config.notifyEarly);
    if (at === null) {
      await cancel(notifyId(c));
      continue;
    }
    try {
      await nt.notify.schedule({
        id: notifyId(c),
        at,
        title: t.notifyTitle,
        body: t.notifyBody(c.title, config.notifyEarly),
        card: false,
      });
    } catch {
      // Rate limit or a closed window: the page still shows "ready to open" when the day comes.
    }
  }
}

nt.on("notification", () => void sync());
nt.on("context", () => void sync());
void sync();
window.setInterval(() => void sync(), CHECK_MS);
