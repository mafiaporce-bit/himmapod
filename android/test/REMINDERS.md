# Real phone reminders: the contract between the Android side and the page side

Two helpers build at the same time. Android = Kotlin (new file Reminders.kt + small changes in Bridge, MainActivity, manifest). Page = JavaScript (new file src/phone.js + small changes). Both follow this file exactly. Old APKs have none of these functions: the page always checks `typeof HimmaAndroid.remPlan === 'function'`.

## Page → phone (Bridge.kt, `window.HimmaAndroid`)
- `remState(): String`  JSON `{"api":1,"on":bool,"allowed":bool,"exact":bool,"channel":bool}`. on = the person switched it on. allowed = notifications may be shown (NotificationManager.areNotificationsEnabled and, from Android 13, POST_NOTIFICATIONS). exact = exact alarms possible. channel = the reminders channel is not blocked by the person.
- `remOn()`  asks for the notification permission only now, if it is missing (Android 13+). Then sets on = allowed and calls `HimmaNative.onReminders(json)` (same JSON as remState). If it was refused: on stays false.
- `remOff()`  on = false, cancels the alarm and every shown reminder, deletes the stored plan, then calls onReminders.
- `remSettings()`  opens Android's notification settings of the app.
- `remPlan(json: String)`  replaces the whole plan (see below). Ignored while on is false.
- `remTake(): String`  JSON list of the answers given in notifications since the last call, and clears it: `[{"id":"<occ>","date":"YYYY-MM-DD","time":"HH:MM","act":"done"|"later","at":<ms>,"due":<ms, only for later>}]`
- `remTest(json: String)`  `{"title","body"}`: shows this one as a real reminder in 10 seconds (also with the app closed or locked). Its buttons only close it; no answer is reported.

### The plan
`{"v":1,"texts":{"channel","private","done","later","renew"},"inApp":bool,"more":bool,"until":"YYYY-MM-DD","items":[{"id":"<reminderId|date>","date":"YYYY-MM-DD","time":"HH:MM","title":"...","body":"...","due":<ms, optional>}]}`
- items: everything not done and not skipped, from yesterday (also past ones, so that a shown notification stays) to `until`, at most 500, sorted. `due` = the person asked for "in 10 minutes": it replaces date/time as the moment to show; date and time stay the planned ones.
- date/time are local clock times. The phone turns them into moments itself, so a change of the clock or time zone stays right.
- inApp true = the page shows its own reminder card while it is open in front.
- more true = there are repeating reminders after `until`.
- texts are in the person's language. private = "You have a reminder from Himma".

## Phone → page (`HimmaNative`, always through `js(...)`, only if the function exists)
- `HimmaNative.onReminders(state)`  after remOn, remOff, or when the app comes back to the front and the state changed.
- `HimmaNative.onReminderAnswer()`  someone tapped a button in a notification while the page is alive. The page then calls remTake().
- `HimmaNative.onReminderDue(id)`  the reminder is due while the app is open in front and inApp is true: no notification is shown, the page shows its card.
- `HimmaNative.onReminderOpen(id)`  the notification itself was tapped; the app is open and unlocked. If the page was not ready yet, it is sent after onPageFinished.

## Rules on the phone
- One alarm at a time (the next moment). setExactAndAllowWhileIdle, else setAndAllowWhileIdle. Manifest: USE_EXACT_ALARM, and SCHEDULE_EXACT_ALARM with maxSdkVersion 32; RECEIVE_BOOT_COMPLETED; no other new permission.
- Set again after: restart, app update, change of clock or time zone, exact-alarm permission change.
- After a restart, before the first unlock (direct boot): the reminder still comes, with the private text only. In device-protected storage keep only on, ids, dates, times, due, texts, answers and what was shown. Titles and bodies stay in the normal (credential) storage.
- A moment missed because the phone was off: show it if it is at most 60 minutes late, else not at all. Nothing is shown twice. `seen` = the moment up to which reminders were handled; when a new plan comes, first handle what was due in the OLD plan and is still in the new one unchanged, then replace, then seen = now (so a reminder added for a time that is already past does not ring).
- remPlan: answers that the page did not take yet still count (a "done" item is not shown, a "later" keeps its new moment). Shown notifications whose item is gone, or has another date or time, are removed; a changed title or body is updated silently.
- The notification: title = item title, text = time + body, high importance channel with the phone's normal notification sound and vibration (so silent mode and Do not disturb are followed), category reminder, stays until answered or swiped, tap opens the app. Two buttons: texts.done and texts.later (10 minutes).
- Locked screen: visibility private with a public version that shows only texts.private; if the phone is locked at that moment the notification itself has only texts.private (no title, no time), silently replaced by the full one after unlock when the app process is still alive, and back to the private one when the screen locks. "Done" needs an unlocked phone (setAuthenticationRequired from Android 12; before that: on a locked phone the tap opens the app instead). "Later" works on a locked phone.
- "Done" and "Later" work with the app closed, with no internet. They are stored and given to the page by remTake().
- When the plan has no moment left and more is true: one gentle notification with texts.renew at 10:00 on the day after `until`.
- Never log titles or bodies. Never send anything anywhere. Crash.kt style: no crash may reach the person; every receiver is wrapped in try/catch.
- The first start of the app must no longer ask for the notification permission: only the microphone as before. "Hey Himma" (setWake(true)) still asks for it, because it needs it.
