// Bilingual interface copy for the Time Capsule plugin.
export type Lang = "zh" | "en";

export type Text = {
  tagline: string;
  writeTab: string;
  sealedTab: (n: number) => string;
  archiveTab: (n: number) => string;
  onboarding: [string, string, string];
  onboardingStart: string;
  onboardingSkip: string;
  titleLabel: string;
  titlePlaceholder: string;
  bodyLabel: string;
  bodyPlaceholder: string;
  openDateLabel: string;
  oneYear: string;
  gaokao: string;
  custom: string;
  noteLabel: string;
  moodPlaceholder: string;
  weatherPlaceholder: string;
  cityPlaceholder: string;
  sealButton: string;
  sealConfirmTitle: string;
  sealConfirmText: string;
  sealConfirmOk: string;
  sealCancel: string;
  sealing: string;
  sealedToast: string;
  saveFailed: string;
  fillRequired: string;
  nearestLabel: string;
  noSealed: string;
  noArchive: string;
  openable: string;
  daysLeft: (n: number) => string;
  sealedOn: (date: string) => string;
  writtenOn: (date: string) => string;
  openedOn: (date: string) => string;
  openButton: string;
  notYet: string;
  pinTitle: string;
  pinPrompt: string;
  pinLabel: string;
  pinWrong: string;
  privacyNote: string;
  archiveHeading: string;
  exportButton: string;
  exported: string;
  exportHint: string;
  back: string;
  panelNoCapsule: string;
  panelNearest: string;
  panelReady: string;
  notifyTitle: string;
  notifyBody: (title: string, early: boolean) => string;
  settingsTitle: string;
  privacyLock: string;
  privacyLockSub: string;
  pinSetting: string;
  pinPlaceholder: string;
  pinInvalid: string;
  notifyLabel: string;
  notifySub: string;
  notifyUnsupported: string;
  notifyEarly: string;
  notifyEarlySub: string;
  save: string;
  saved: string;
  saveFailedSettings: string;
};

const ZH: Text = {
  tagline: "写一封给未来的信，到了那天才拆开。",
  writeTab: "写一封",
  sealedTab: (n) => `封存中（${n}）`,
  archiveTab: (n) => `已拆开（${n}）`,
  onboarding: [
    "写下一句话，或一封长信。",
    "亲手封上，交给时间保管。",
    "到了那一天，再亲手拆开。",
  ],
  onboardingStart: "开始写第一封",
  onboardingSkip: "先看看",
  titleLabel: "给这封信起个名字",
  titlePlaceholder: "例如：给一年后的自己",
  bodyLabel: "想对未来的自己说什么",
  bodyPlaceholder: "此刻的想法、愿望、问题……都可以写下来。",
  openDateLabel: "什么时候拆开",
  oneYear: "一年后",
  gaokao: "高考那天",
  custom: "自定义",
  noteLabel: "此刻的附言（可选）",
  moodPlaceholder: "心情，例如：平静",
  weatherPlaceholder: "天气，例如：晴",
  cityPlaceholder: "城市，例如：东莞",
  sealButton: "封上",
  sealConfirmTitle: "封上这封信？",
  sealConfirmText: "封上之后，在拆开的那天之前，正文不会再显示。",
  sealConfirmOk: "确认封上",
  sealCancel: "再想想",
  sealing: "正在封存…",
  sealedToast: "已封存，交给时间保管了",
  saveFailed: "保存失败，请稍后再试",
  fillRequired: "还差一个名字，或想写的话",
  nearestLabel: "最近一封",
  noSealed: "还没有封存的信。写一封，交给未来的自己吧。",
  noArchive: "还没有拆开的信。",
  openable: "可以拆开了",
  daysLeft: (n) => (n === 1 ? "还有 1 天" : `还有 ${n} 天`),
  sealedOn: (date) => `封存于 ${date}`,
  writtenOn: (date) => `写于 ${date}`,
  openedOn: (date) => `拆于 ${date}`,
  openButton: "拆开",
  notYet: "还没到拆开的日子",
  pinTitle: "输入四位数字",
  pinPrompt: "这封信上了一把小锁，输入数字后拆开。",
  pinLabel: "四位数字",
  pinWrong: "数字不对，再试一次",
  privacyNote: "这只是防身边人偷看，不是加密，不保证数据安全。",
  archiveHeading: "已拆开的信",
  exportButton: "导出为文本",
  exported: "已复制到剪贴板",
  exportHint: "导出的是一段纯文本，可以粘贴到备忘录或聊天里。",
  back: "返回",
  panelNoCapsule: "还没有封存的信",
  panelNearest: "最近一封",
  panelReady: "今天可以拆开",
  notifyTitle: "你有一封来自过去的信",
  notifyBody: (title, early) => `「${title}」${early ? "明天" : "今天"}可以拆开了`,
  settingsTitle: "时间胶囊设置",
  privacyLock: "开封隐私锁",
  privacyLockSub: "拆信前需要输入四位数字；只是防身边人偷看，不是加密，不保证数据安全",
  pinSetting: "设置四位数字",
  pinPlaceholder: "4 位数字",
  pinInvalid: "请输入 4 位数字",
  notifyLabel: "到期通知",
  notifySub: "拆开当天提醒你「你有一封来自过去的信」",
  notifyUnsupported: "当前设备不支持通知，已禁用",
  notifyEarly: "提前一天提醒",
  notifyEarlySub: "在拆开的前一天提醒",
  save: "保存",
  saved: "已保存",
  saveFailedSettings: "保存失败，请稍后再试",
};

const EN: Text = {
  tagline: "Write a letter to your future self — open it only when the day comes.",
  writeTab: "Write",
  sealedTab: (n) => `Sealed (${n})`,
  archiveTab: (n) => `Opened (${n})`,
  onboarding: [
    "Write a line, or a long letter.",
    "Seal it by hand and give it to time.",
    "On the day, open it by hand.",
  ],
  onboardingStart: "Write the first letter",
  onboardingSkip: "Just look around",
  titleLabel: "Give this letter a name",
  titlePlaceholder: "e.g. To myself in a year",
  bodyLabel: "What do you want to tell your future self?",
  bodyPlaceholder: "Thoughts, wishes, questions — anything.",
  openDateLabel: "When to open it",
  oneYear: "In a year",
  gaokao: "Gaokao day",
  custom: "Custom",
  noteLabel: "A note about now (optional)",
  moodPlaceholder: "Mood, e.g. calm",
  weatherPlaceholder: "Weather, e.g. sunny",
  cityPlaceholder: "City, e.g. Dongguan",
  sealButton: "Seal",
  sealConfirmTitle: "Seal this letter?",
  sealConfirmText: "Once sealed, the body stays hidden until the opening day.",
  sealConfirmOk: "Seal it",
  sealCancel: "Not yet",
  sealing: "Sealing…",
  sealedToast: "Sealed and handed to time",
  saveFailed: "Couldn't save — please try again",
  fillRequired: "A name or some words are still missing",
  nearestLabel: "Next letter",
  noSealed: "No sealed letters yet. Write one for your future self.",
  noArchive: "No opened letters yet.",
  openable: "Ready to open",
  daysLeft: (n) => (n === 1 ? "1 day to go" : `${n} days to go`),
  sealedOn: (date) => `Sealed ${date}`,
  writtenOn: (date) => `Written ${date}`,
  openedOn: (date) => `Opened ${date}`,
  openButton: "Open",
  notYet: "Not time to open yet",
  pinTitle: "Enter four digits",
  pinPrompt: "This letter has a small lock. Enter the digits to open it.",
  pinLabel: "Four digits",
  pinWrong: "Wrong digits — try again",
  privacyNote: "This only keeps people nearby from peeking. It is not encryption and doesn't secure the data.",
  archiveHeading: "Opened letters",
  exportButton: "Export as text",
  exported: "Copied to clipboard",
  exportHint: "The export is plain text you can paste into notes or a chat.",
  back: "Back",
  panelNoCapsule: "No sealed letters",
  panelNearest: "Next letter",
  panelReady: "Ready to open today",
  notifyTitle: "You have a letter from the past",
  notifyBody: (title, early) => `“${title}” is ready to open ${early ? "tomorrow" : "today"}`,
  settingsTitle: "Time Capsule settings",
  privacyLock: "Opening lock",
  privacyLockSub: "Ask for four digits before opening; only keeps people nearby from peeking, not encryption",
  pinSetting: "Set four digits",
  pinPlaceholder: "4 digits",
  pinInvalid: "Enter four digits",
  notifyLabel: "Opening-day reminder",
  notifySub: "Remind you on the day: “You have a letter from the past”",
  notifyUnsupported: "Notifications are unavailable here; disabled",
  notifyEarly: "Remind one day early",
  notifyEarlySub: "Remind the day before the opening day",
  save: "Save",
  saved: "Saved",
  saveFailedSettings: "Couldn't save — please try again",
};

export const langOf = (): Lang => (nt.context.language === "en" ? "en" : "zh");
export const say = (lang: Lang = langOf()): Text => (lang === "en" ? EN : ZH);
