import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { normalizeConfig } from "../src/config.ts";
import {
  addDaysKey,
  addYearsKey,
  daysUntil,
  exportText,
  formatDate,
  gaokaoKey,
  isOpenable,
  isValidPin,
  localIso,
  nearestSealed,
  notificationAt,
  parseKey,
  sortOpened,
  sortSealed,
  todayKey,
  type Capsule,
} from "../src/model.ts";
import { parseCapsule } from "../src/storage.ts";

const make = (over: Partial<Capsule> = {}): Capsule => ({
  id: "c1",
  title: "给一年后的自己",
  body: "你好",
  note: { mood: "", weather: "", city: "" },
  createdAt: "2026-12-18T16:00:00+08:00",
  openAt: "2027-12-18",
  status: "sealed",
  openedAt: null,
  ...over,
});

describe("dates and countdowns", () => {
  test("local date keys, years and days are stable", () => {
    assert.equal(todayKey(new Date(2026, 11, 18, 23, 30)), "2026-12-18");
    assert.equal(addYearsKey("2026-12-18", 1), "2027-12-18");
    assert.equal(addDaysKey("2026-12-31", 1), "2027-01-01");
    assert.equal(daysUntil("2027-06-07", "2026-12-18"), 171);
    assert.equal(daysUntil("2026-12-18", "2026-12-18"), 0);
    assert.equal(parseKey("2026-12-18").getDate(), 18);
    assert.match(localIso(new Date(2026, 11, 18, 16, 0, 0)), /^2026-12-18T16:00:00[+-]\d{2}:\d{2}$/);
  });

  test("Gaokao day is June 7 this year, or next year after it", () => {
    assert.equal(gaokaoKey("2026-06-06"), "2026-06-07");
    assert.equal(gaokaoKey("2026-06-07"), "2026-06-07");
    assert.equal(gaokaoKey("2026-06-08"), "2027-06-07");
  });

  test("opening is allowed only on or after the day", () => {
    assert.equal(isOpenable(make(), "2026-12-18"), false);
    assert.equal(isOpenable(make({ openAt: "2026-12-18" }), "2026-12-18"), true);
    assert.equal(isOpenable(make({ openAt: "2026-12-01" }), "2026-12-18"), true);
    assert.equal(isOpenable(make({ status: "opened", openedAt: "2026-12-18T10:00:00+08:00" }), "2026-12-18"), false);
  });
});

describe("sorting", () => {
  const a = make({ id: "a", openAt: "2027-06-07" });
  const b = make({ id: "b", openAt: "2027-01-01" });
  const c = make({ id: "c", status: "opened", openAt: "2026-01-01", openedAt: "2026-12-18T10:00:00+08:00" });
  test("sealed items sort by opening day; opened items newest first", () => {
    assert.deepEqual(sortSealed([a, b, c]).map((x) => x.id), ["b", "a"]);
    assert.equal(nearestSealed([a, b, c])?.id, "b");
    assert.deepEqual(sortOpened([c]).map((x) => x.id), ["c"]);
  });
});

describe("notifications", () => {
  const now = new Date(2026, 11, 18, 10, 0, 0);
  test("a capsule within 30 days gets a notification at 09:00 on its opening day", () => {
    const c = make({ openAt: "2027-01-10" });
    const at = notificationAt(c, "2026-12-18", false, now);
    assert.ok(at !== null);
    assert.equal(new Date(at).getDate(), 10);
    assert.equal(new Date(at).getHours(), 9);
  });

  test("early reminder moves it one day before", () => {
    const c = make({ openAt: "2027-01-10" });
    const at = notificationAt(c, "2026-12-18", true, now);
    assert.ok(at !== null);
    assert.equal(new Date(at).getDate(), 9);
  });

  test("opened, due or far-away capsules get no notification", () => {
    assert.equal(notificationAt(make({ status: "opened", openedAt: "2026-12-18T10:00:00+08:00" }), "2026-12-18", false, now), null);
    assert.equal(notificationAt(make({ openAt: "2026-12-18" }), "2026-12-18", false, now), null);
    assert.equal(notificationAt(make({ openAt: "2027-03-01" }), "2026-12-18", false, now), null);
  });
});

describe("privacy lock and export", () => {
  test("only a four-digit PIN is valid; old or broken config stays safe", () => {
    assert.equal(isValidPin("1234"), true);
    assert.equal(isValidPin("123"), false);
    assert.equal(isValidPin("12a4"), false);
    assert.deepEqual(normalizeConfig({}), { privacyLock: false, pin: "", notify: false, notifyEarly: false });
    assert.deepEqual(normalizeConfig({ privacyLock: true, pin: "1234", notify: true, notifyEarly: true }, false), {
      privacyLock: true,
      pin: "1234",
      notify: false,
      notifyEarly: false,
    });
    assert.equal(normalizeConfig({ privacyLock: true, pin: "12" }).privacyLock, false);
  });

  test("export text contains written/opened dates and the body", () => {
    const opened = make({ status: "opened", openedAt: "2026-12-20T10:00:00+08:00", body: "见字如面" });
    const text = exportText([opened], "zh");
    assert.ok(text.includes("给一年后的自己"));
    assert.ok(text.includes("见字如面"));
    assert.ok(text.includes("写于 2026 年 12 月 18 日"));
    assert.ok(text.includes("拆于 2026 年 12 月 20 日"));
    assert.equal(formatDate("2026-12-18", "en"), "2026-12-18");
  });

  test("stored capsules are validated before use", () => {
    assert.equal(parseCapsule(null), null);
    assert.equal(parseCapsule({ id: "x", title: "t", body: "b", openAt: "bad" }), null);
    const parsed = parseCapsule({ id: "x", title: "t", body: "b", openAt: "2027-01-01", note: { mood: "平静" } });
    assert.equal(parsed?.status, "sealed");
    assert.deepEqual(parsed?.note, { mood: "平静", weather: "", city: "" });
  });
});
