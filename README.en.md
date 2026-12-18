# Time Capsule

[简体中文](README.md)

Write a letter to your future self — open it only when the day comes. Write it in three steps, seal it by hand, and stay hidden until the day arrives; then open it by hand to unfold the letter. It is a small ritual, not a task reminder or a calendar.

| Write a letter | Sealed letters |
| :---: | :---: |
| ![The write page: a paper card with date shortcuts](screenshots/01-write.jpg) | ![The sealed list: timeline, wax seals and countdowns](screenshots/02-sealed.jpg) |

| Opening animation, mid-frame | Card at the top of Next |
| :---: | :---: |
| ![Opening: the wax crack and the letter unfolds](screenshots/03-opening.jpg) | ![The nearest capsule countdown card at the top of Next](screenshots/04-panel.jpg) |

All four are real NextTodo screens. The English UI translates labels only; the letters keep exactly what you wrote.

## Features

- **Write**: a name, the body and an opening date are all it takes. Date shortcuts: "In a year", "Gaokao day" (June 7 of this year, or next year once past) and "Custom". You can add a note about your mood, the weather and your city. Defaults to "In a year".
- **Seal by hand**: tap "Seal", confirm once, watch the wax animation, and the letter is saved. Until the day comes, the body stays hidden behind the cover.
- **Sealed list**: a timeline sorted by opening day, one wax seal per letter, with the nearest countdown shown first. On the day, an item reads "Ready to open".
- **Open by hand**: tap "Open", the wax cracks and the letter unfolds, and only then does the body appear. The opening time is saved to the archive. A past date is immediately openable.
- **Opened archive**: every opened letter with its written and opened dates and the full body. "Export as text" copies them all.
- **Card at the top of Next**: a read-only "Next letter · N days to go", following the theme. The platform has no API to open a plugin page from a panel, so the card is not tappable.
- **Reminder (optional, off by default)**: on the day — or one day early — "You have a letter from the past". Notifications are limited: unavailable on the web, at most 20 per device, and only within 30 days. The background checks daily and cancels the notification once opened; even without a notification, a due letter is always openable from the plugin.
- **Privacy lock (optional, P1)**: a four-digit PIN before opening. The copy says clearly: **this only keeps people nearby from peeking. It is not encryption and does not secure the data**.
- **First-run guide**: three sentences explain "write → seal → open". No setup is needed for the full flow.

## Data and permissions

- Only `notify` is requested, for due-day reminders. No `read`, `write` or `network`; no network requests, no AI calls, and no reading of your tasks.
- Letters live in the plugin's own `nt.storage`, one key each, synced with your account: opening on device A shows as opened on device B. Due dates use the device's local date, with no server calibration.
- Settings and the onboarding flag each take one key. No tasks or folders are written.

## Development

```sh
npm install
npm test                         # dates, countdowns, sorting, notifications, PIN and export
npm run build                    # type-check and pack dist/plugin.zip
npm run check -- --strict        # install check and development rules
npm run dev                      # with NextTodo's developer mode, http://127.0.0.1:5174
```

Install `dist/plugin.zip` from Settings → Plugins → Add plugin → Install from file. Rebuild and reinstall after changing `plugin.json`.

## Publishing

1. `npm i -D @nexttodo/plugin@latest`, `npm run build`, `npm run check -- --strict`.
2. Self-check: `npx --yes --allow-git=root github:JunieXD/nexttodo-plugins check suibing06/nexttodo-time-capsule`.
3. Bump `version` in `plugin.json`, commit and push, tag `v1.0.0` and push it; GitHub Actions publishes the Release with `plugin.zip`.
4. Open a PR to the community list changing only `plugins.json`, with the self-check entry at the top and today's `added` date.
