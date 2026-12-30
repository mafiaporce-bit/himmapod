# Himmapod: map of the app

Read this first, before changing anything. Keep it under 150 lines and update it after a big change.
Version 5.0.0: short answers with one question right above the buttons, family check with four pictures, "What kind of help?", "Shall I show you the way?", real apps open from the steps, guest or HimmaPOD code, first start pages, intro video, color picture pages, Aurora style, morning sky, magic cube. Details for people are in `README.md`; this file is the quick map.

## What it is
- An AI agent app for People of Determination (PoD) and their families in the UAE: plans, reminders, letters, benefits, offers, accessible places, talk board, emergency card. Made for Dubai's Create AI Agents Championship.
- Website: https://himmapod.netlify.app (Netlify builds `main` by itself). GitHub: `mafiaporce-bit/himmapod`.
- Android app: a small Kotlin app that shows the same page. GitHub Actions builds it when `index.html` or `android/**` changes, and puts `Himma.apk` in the `android-latest` release.
- The repo is public now, because phones download the APK from it. Everything here, this file too, can be read by anyone.

## The most important rule
**Never edit `index.html` or `feedback.html` by hand.** They are built from `src/`. Edit `src/`, then run `python3 build.py` (needs Pillow) and commit both.
There is one `<script>`: all files share the same names. Load order (in `build.py`): i18n, app, part2, guides, pictures, paper, board, safety, proactive, share, map, parking, mission, familysupport, learn, lessons, tour, more, langs, safe, mycard, nav, scene, messages, android, natural, voice, talk, easy, connections, phone, offers, community, knows, dayplan, benefits, himma-actions, himma-face, task, himma, parking-voice, quiet, magic, look-art, look, welcome, smalltalk, person, then the 5.0 files `NEW`: neat, check, openapps, codes, tiles, aurora, cube, hand, start, intro (js and css of the same name). CSS: style, look, kid, easy, offers, mycard, himma, paper, support, learn, talk, night, task, connections, parking, magic, day.
Later files **wrap** earlier functions, e.g. `const _r = UI.renderToday; UI.renderToday = function () { _r.apply(this, arguments); … }`. Before changing a screen, search all of `src/` for its function name. `easy.js` lays out the main pages. `himma.js` adds the Ask and welcome views.

## Where each screen is
| Screen | Code |
| --- | --- |
| Page skeleton (top bar, 5 tabs, sheet, toast) | `src/body.html`; sections `#s-today #s-community #s-ask #s-services #s-family`; `#s-benefits` and `#s-places` are pages inside Services (`UI.HOME`, `Easy.head`, `Easy.up`, Back step `sv` in nav.js) |
| Today | `UI.renderToday` in app.js, part2.js, proactive.js (briefing, reminder card), easy.js (final layout: `td…` classes, one simple view for every age; the child and the road are gone) |
| Himma (first screen and Ask) | `Himma` in himma.js, `HimmaActions` in himma-actions.js, `HimmaFace` in himma-face.js. All five tabs stay visible. Today replaces Home. The chat header has Back and More. Under Himma is one row: Parking, PoD card, keyboard (`.hm-row`). More is only in the chat header; it holds emergency, language and the tools. Greetings stay local and lead to three choices. Listen and Stop follow each reply through Speech.reply. The circle in HimmaFace uses speech events and existing mic levels. The same light grains make three shapes: waiting and thinking = a star that juggles (`agentMood.I`), listening = one ear (`J`), speaking = a heart (the rest, `hc` in the shader) that beats and grows 15% with `E`. The star is made in `shapes`, the ear in `earShape` (a relief with light from the top left); face, balls and sound waves in `extras`; `Hearts` = the small hearts at every word (own canvas, removed when empty); `B` stays 0: `grainSky` (WebGL, one hidden canvas copied into each `.hm-orb`; a simple 2D heart without WebGL), `agentMood` + `drawVoiceOrb` (moods), `HimmaFace.share` (fewer grains on slow phones). At most one colour change in 0.8 s: nothing may flash. It draws only while Ask or the welcome page is open. It stands still only with `body.nomove` (the "moving pictures" switch) or the phone's reduced motion, not in Easy mode. The welcome action only reads the intro. Never store speech text or audio for animation. Keep answers to navigation prompts local and separate from changes to a plan or messages. Her look (`settings.look`: star, moon, flower, falcon, pearl, coffee, palm) is `Look` in look.js, the pictures and grain places are look-art.js, made by `brand/characters.py`; the logo stays the star. |
| Ask (chat) | `UI.renderAsk`, `Chat` in part2.js; `Easy.dock()` = Job / Letter / Message buttons; `Ask.route` in app.js = answers without the AI |
| Sound and vibration at the microphone | `Cue` in himma.js: `listen`, `stop`, `tap`; wraps `Mic.listen` and `Act.mic`. Switch `settings.micCue`. The speaker button on the Ask page = Himma's voice off or on: `Quiet` in quiet.js, `settings.quiet`; every place where she speaks by herself checks `Quiet.on` (not: Listen, due reminders, emergency, lost). On other pages the button reads the page. |
| The words while the person talks | `Live` in himma.js, `#liveBox`; another page can use the same box with `Live.host` (see `Comm.mic`); words come from `Mic.listen` (app.js) or `HimmaNative.onPartial` (new Android app, `liveWords`). `Mic.take()` = send now. No internet: `Live.hold` keeps the words (memory only), `isOnline()`; Voice.kt switches to the phone's own recognizer (`offline`, `kept`). Never send a voice recording to a server. |
| Short answers, message box, finished job, earlier chat | `Chat.html`, `Chat.words`, `Draft` in part2.js; neat.js, neat.css (`foldChat`, simple `Mission.viewHTML`). The server uses `SHORT` rules when the app sends `v: 2`. |
| Family check, the way, "What kind of help?" | `FamCheck` (green known, yellow not known, orange known missing; never guess), `Way`, `Help` in check.js |
| Codes, offers check, owner page | `Codes`, `Owner` in codes.js; `netlify/lib/codes.mjs`, `functions/codes.mjs`, `offers-check.mjs` (Mondays). On only when `OWNER_KEY` (or `PARKING_ADMIN_KEY`) AND `OWNER_WHATSAPP` are set. Guest 10 tasks a day, code 50. The number is never in the code. |
| Open real apps, calendar, WhatsApp right away | `RApp`, `Cal`, `HelpMore` in openapps.js; `Apps` in Bridge.kt, Calendar.kt. Only package names confirmed in two places. Names of events never leave the phone. |
| Color pictures, Aurora, cube, intro, hand, first start, profile | `Tiles` tiles.js, `Style` aurora.js, cube.js, `Intro` intro.js, `Hand` hand.js, `Start` start.js, `Person` person.js |
| A longer talk | `Talk` in talk.js (website): listens again after an answer, `Talk.stops` = the words that end it (the whole sentence must fit), `Talk.mic` = "stop listening", which always ends it, talking over her on a computer. The Android app has `Hands` in android.js: `cutIn` (tap or "stop"), `ears` → `bargeStart` / `bargeStop` in WakeWordService.kt (needs "Hey Himma" on). `HimmaFace.done()` = pulse, `NAP` = seconds before sleep. Never start to listen without a tap or "Hey Himma", and never two microphones on a phone. How long she waits: `Wait` in app.js (10, 15 or 30 seconds, `settings.micWait`, 10 at first; the clock stands still while someone talks; sent after 3 s of silence; `#liveBox` only when there are words; nobody spoke = `Mic.again`, "Tap to talk again"). A microphone that closes too early is opened again without a sound: `open()` in `Mic.listen`, `reopen` in android.js + `listenMore` in Voice.kt. A real error is never tried again. `Cue.hello` = the soft sound when Ask opens. |
| Himma's recorded English voice | `Recorded` in voice.js wraps `Speech.speak`. Fixed sentences only: `src/voice/sentences.json`, recordings `src/voice/en/*.mp3`. If one of these texts changes in i18n.js, change the JSON too and push it to the branch `himma-voice`: GitHub records it again (record-voice.yml, secret `DEEPGRAM_API_KEY`). Never add a sentence with a name, plan, medicine or place. |
| Give me a task | `Task` in task.js, task.css: the views `list letter visit read found work bad` on the Ask page, drawn by `Himma.task(step, id)`; texts `gt…`. The work itself is `Mission` in mission.js; `Mission.sheet(id)` = "What I did and why". A letter: `Task.letter` → server field `session` (new regular days) → `Task.before` finds the one old reminder → its yes names it (`m.okStop`), every other stop or move is still asked. Reminders can have `start` and `until`. `Task.hear` = tasks and answers by voice. |
| Services (eight buttons) | `UI.renderServices` in easy.js |
| Benefits | `UI.renderBenefits`; one benefit's page: `Ben` in benefits.js (not yet / applied / have it, asks a week later); `Benefits` in app.js; step-by-step guides: `Guide`, `GUIDES` in guides.js, more in more.js |
| Ways to share | `Comm.start(kind, topic, from)`: kinds `place`, `offer`, `cards` (how I got a card), topics in `Comm.TOPICS`, same kinds in community.mjs `KINDS`. Add a place = `from: 'places'` with "Share" or "Only for me" (`Comm.only`). Share an offer = `from: 'offers'`. A new place on the parking map also becomes a post (`Comm.park`). |
| What Himma knows | `Know` in knows.js: `load` before an answer (2.5 s at most), `Agent.context` gets `community`, `parking_map`, `guides` (best match first), `answer` = without the AI, `card` = post under an answer (`show_posts`), job tool `find_community` (server: only when `ctx.community === true`). |
| Offers and official benefits (74, one list: `OFFERS`) | `Offers` in offers.js: `listHTML` (groups `grp`: fun, shop, car, go, svc; other emirates folded, `openEm`), `open`, `help` = "Help me get it" (`steps`, `way`; `guide` = a full guide), `form`, `askHTML` ("did it work?"). `kind` svc is never called free. Shared texts `o_…` in 6 languages, other official texts in English and Arabic. Community shows the same list with "Official", after what families wrote. The day under Himma's answer (Cancel, Undo; never for medicine): `Day` in dayplan.js. |
| Community (own page in the bottom bar, `UI.renderCommunity`) | `Comm` in community.js: `list` (a scrolling feed, 12 posts at a time), `post1` (one post), `share`, `check` (missing fields are yellow); server community.mjs, AI task `share_post`. Offers from families and the official ones are shown here too; the Offers page has only official ones. Jim deletes or restores posts at `/feedback#results` (FEEDBACK_CODE). |
| My card (photo), Please help me (sign for staff) | `MyCard`, `CardDB`, `HelpCard`, sentences `HC` in mycard.js |
| Parking Finder | `Park` (page `#pk`) and `Nav` (Google Maps, Waze, Apple, phone's own; `settings.navApp`; Android `navigate`) in parking.js; voice EN + AR and all its texts in parking-voice.js (`Park.asks` = the whole sentence must fit, list in test/parking_words.json; `follow`, `answer`). Agreement with the server: `netlify/PARKING.md`. Four sources, never mixed up: OpenStreetMap (weekly copy, lib/osm.mjs), lists Jim imports (`/parking-admin` = src/parking-admin.html), families, the shared map. `kind` = `bay` (exact) or `place` (only the building: say so before navigation). Never invent a place or a number, never say a space is free. Google's list: only as a list with its name, never on our map, never stored. |
| Places, entrances and toilets map | `UI.renderPlaces`, `Places` in part2.js, `CMap` in map.js (Leaflet from the CDN, only when opened) **Save a place:** `Magic.save(button)` in magic.js, magic.css = light around the button, then stars that float up (nothing with reduced motion or `nomove`). `Places.saveBtn`, `saved` (same name without "the", signs and capitals; other emirate or more than 2 km away = another branch), `sync`, `tapSave` in part2.js, also for the shared map. A tap on "Saved" opens the place. Test: `test/magic_ui.py`. |
| Connections | `Conn` in connections.js, page `set-conn`. WhatsApp and email are coming soon, display only: no permission, login, API or saved field. `Conn.asks` finds "read my WhatsApp / email" in 6 languages and `Conn.answer` says honestly that nothing is connected; the AI has the same rule in `SCOPE`. Himma must never say that she read a message or email. |
| Phone reminders (first card of Connections) | `Phone` in phone.js. Bridge `HimmaAndroid.remState remOn remOff remSettings remPlan remTake remTest`; the phone calls `HimmaNative.onReminders onReminderAnswer onReminderDue onReminderOpen`. `Phone.can()` = new app; the website and old apps only get a label. `push()` = first `take()` (answers), then `plan()` (30 days, at most 500, whole days), sent only when on and changed, after every `State.save`, `saveNow`, `Notify.schedule`, start, leaving and coming back. Rules: ask permission only at the switch; a "done" counts only for the same reminder, date and time without a status; never skip, move or stop; plan and medicine names go only to this phone, no log; no details while locked; in the background only the phone reminds (`Phone.works()` mutes `Pro.tick` and `Notify`). Phone side: `Reminders.kt` (one alarm at a time; again after a restart; `leave` = an unanswered card goes on as a notification; `guard` = private text within 15 seconds after locking). The whole contract and the checks without a phone: `android/test/REMINDERS.md`, `check.sh` (compile), `run.sh core|phone`. |
| Family and Settings | `UI.renderFamily` (wrapped by several files), family sharing `Fam` in share.js |
| Letters | `Docs`, `Reader` in app.js; AI explain in part2.js |
| Reminders | `Rem.form`, `Sched` in app.js |
| Talk board, My day in pictures | `Board` in board.js, talk.css |
| Emergency card, QR, I'm lost | `ECard` in app.js; `QR`, `Lost` in safety.js |
| Family Support | `FS`, `FSDB` in familysupport.js, support.css |
| Learn and play (games, own pictures) | `Learn` in learn.js, learn.css; views `learn`, `game`, `lnpics` of `FS`. Texts `LN_TXT`, `LN_WORDS`, `LN_NUM` hold all 6 languages in one row (en, ar, ur, hi, tl, ml). The first item of a question is the right one. A child keeps only `lv`, `lnAloud`, `pics`; no answers are saved. No timer, score or red X. |
| Learn for parents, When to ask a specialist | `Lessons` in lessons.js, styles in learn.css; views `parents`, `lesson`, `lnask` of `FS`. Texts `LESSONS`, `LS_TXT`, `LS_SIGNS` in 6 languages, official links `LS_LINK`, last check `LS_CHECKED`. General advice only: no diagnosis, no conditions, no fees. |
| Local pictures and shared layout | `Paper` in paper.js, paper.css, pictures.js and art/*.webp. The build embeds the sheets once. |
| Messages and contacts by voice, SMS | `Msg` in messages.js |
| Safety helpers (phone numbers, two tabs, backup check, Undo) | `src/safe.js`; `netlify/lib/phones.mjs` is the same phone-number code for the server |
| Judges' tour, demo family | `Tour` in tour.js, `Demo` in app.js |
| Tester form (`/feedback`) | `src/feedback.html` → `feedback.html` |

Small pages: `Easy.open(name)` and `Easy.back()`. Today: `plan`, `needs`. Community: `cm-topics` (the question mark), `cm-share`, `cm-check`. Services: `offers`. Benefits: `na`. Family: `people`, `letters`, `settings`, and under settings `set-lang`, `set-look`, `set-voice`, `set-ai`, `set-conn`, `set-help`.

## Key helpers (app.js unless named)
- `State.get()`, `State.save()`; `UI.go(tab)`, `UI.render()`, `UI.toast()`, `UI.confirm()`.
- `UI.sheet(title, html, buttons)`, `UI.closeSheet()`: a button's `onClick` returning `false` keeps the sheet open. Opening something after a sheet closes: wait about 280 ms.
- A benefit's end date: read it with `endOf(b)`, not `b.expiry`. Keys in `AUTO_RENEW` (Salik) renew by themselves: no date and no reminder.
- Buttons: `<button data-act="name">` runs `Act['name'](el)`. Add new ones to `Act`.
- `t('key', { n })` text in the current language, `L()` language, `h(text)` escape. **Always `h()` anything a person or server typed.**
- Dates are `YYYY-MM-DD` keys: `todayKey()`, `addDays()`, `dayDiff()`, `fmtDate()`, `fmtTime()`. One occurrence of a reminder = `occ` = `reminderId|date`.
- `Easy.frame(tab, main, subs)`, `Easy.row()`, `Easy.tile()`: the page, list rows and big buttons. `Easy.ART`, `Easy.I`, `ICON`: drawings.
- `Overlays.push('ez')` / `drop` in nav.js: the browser's Back. Overlays.ask() keeps one history step above Today and below dialogs. Never store drafts in history. In the APK, Back is handled in MainActivity.kt and android.js.
- `Actions.apply(list, { ask: true })` in part2.js: changes made by the AI. In the chat, moving, skipping or marking a medicine comes back in `asks` and waits for a yes (`Chat.decide`). Undo: `Undo.diff(before)` after a change, `Undo.revert(ops)`; it takes back only what the agent changed.
- `Agent.call()` is the only way to the AI: it refuses without consent and hides phone numbers (`hideDeep`). `Agent.context()` = what goes with it.
- Phone numbers: save with `cleanPhone()`, call with `dial()`. Vibrate with `buzz()`.
- `State.pull()` takes in what another tab saved (`merge3`, `adopt`). Never keep `State.get().reminders` (or another list) in a variable across a wait. Save an edited item with `keepItem(list, item, changes)`. A job runs in one tab at a time (`Mission.run` holds a lock, `Mission.work` does it).
- The reminder card: `Pro.recheck()` runs after every save. A card about a changed or finished reminder goes away by itself.
- Voice: `Speech.speak` / `toggle` = the device's own voice (never load a voice model in the page: Kokoro froze phones); `Speech.nice` in natural.js = the live Deepgram voice for new English answers (adults only, after a yes: `settings.liveVoice`; server voice.mjs with `by: 'deepgram'`, key `DEEPGRAM_API_KEY` in Netlify). `Natural.safe` keeps texts about medicine, medical details and phone numbers on the phone. `Mic.listen`.

## Languages
English and Arabic in full; Urdu, Hindi, Tagalog, Malayalam for the main screens. Texts: i18n.js, langs.js, and at the top of each newer file (`Object.assign(STR.en, …)`). A new text needs all 6 languages, except guides and official offers (English and Arabic). Arabic and Urdu are right to left: use `inset-inline`, `margin-inline`, `padding-inline`. Family Support has its own texts in `FS_STR`.

## Styles
- Logo: `brand/himmapod-star.png` (Jim's picture), `-cut.png` without background, `himmapod-name.svg` = the name (Himma in Fredoka, the a is the star, POD in Sniglet, both OFL). `build.py` makes all web icons. The Android icons (`mipmap-*`, `ic_notify`) were made from the same picture. Slogan: "Every star shines differently" (`tagline`, 6 languages).
- Phone first. PC from `min-width:900px` (side menu); tablet 640 to 899 px; some small-phone fixes below 520 and 480 px.
- **One look (`src/night.css`):** dark blue sky with stars (`#sky`, made at the end of himma.js), see-through cards with a thin line, blue glass for every main or chosen button (`--night-fill`, `--night-edge`, `--night-text`). A new button or card must use it: no bright solid blocks. Only Emergency is red. Yellow lines = something to check.
- Everyone starts dark blue. Only `settings.theme === 'light'` gives the light look (Settings, Look and text size); an old `auto` counts as dark, and `darkOnce` in `migrate` moved everyone to dark one time. Colour variables: style.css, look.css, then night.css. The page always has `data-theme="dark"` or `"light"`. High contrast: `data-contrast="high"`. Check all of them.
- The Ask page (first page, tasks, chat) and the welcome page follow the theme. Dark: `himma.css`, with the dark colours that `build.py` puts in at `@@night@@`. Light: `src/day.css`, loaded last: a daytime sky with soft clouds, the same at every hour; CSS filters under `.hm-orb` keep her light grains clear (star gold, heart rose, ear sea blue), so check them when her colours change. High contrast has its own page. `Scene.tint()` colours the phone's bars (`#B9DFFA` = `--day1`).
- Letter size `settings.textSize` 0 to 3. Nothing may stick out at 320 px with size 3.
- Letters: page title 1.62rem, card title 1rem, big card title 1.18rem, note .86rem, bottom bar at least 11.5 px. Nothing under 11 px. Pictures in tiles 52 px, in wide cards 64 px.
- Not too much on a page: one short line of explanation. Longer notes go in `noteBox(title, text)` (paper.js) and open with a tap. Never hide a safety or medicine warning there.
- Ask in the bottom bar is a big round star button (`.askstar`, end of night.css) that stands out above the bar; small and inside the bar on the chat page.
- No option twice: a page of the bottom bar is not in the Ask "More" list, and Talk board and Family Support are in Services (Talk board also inside Family Support). Today keeps only Emergency. Emergency is on Today and in the Ask "More" list, not on Family.
- No coloured accent lines on cards.

## Saved data
- `localStorage` `himma.v1` = everything in `State`: `settings user person contacts reminders status moves docs benefits places chat missions board guides pro sync mapMine mapDevice offerVotes offerAsk offerMine benAsk commMine commVotes commGone helpCard meta`. New fields must work when missing (`defaultState`, `migrate`).
- `himma.sync.base` = family sharing helper. `himma.fs` = Family Support hidden or not.
- IndexedDB `himmapod-family-support` = Family Support only. IndexedDB `himmapod-mycard` = the card photo only.
- Server: Netlify Blobs `himmapod-family` (locked text), `himmapod-map`, `himmapod-parking`, `himmapod-offers`, `himmapod-community`, `himmapod-feedback`, `himmapod-limits`. No accounts, no Supabase.
- There is no service worker, so no cache version to bump.

## Server (`netlify/functions`, shared gate and limits in `netlify/lib/guard.mjs`)
- `agent.mjs` → `/api/agent`: tasks `chat explain_letter benefits_plan places mission share_post`. The rules for the AI are the texts `BASE`, `SCOPE`, `CHAT`, `EXPLAIN`, `PLAN`, `MISSION`. Model `claude-sonnet-5-6`, falls back to 5.5.
- `family.mjs`, `map.mjs`, `offers.mjs`, `feedback.mjs`, `community.mjs`, `voice.mjs`, `parking.mjs`, `parking-admin.mjs` → `/api/<same name>`; `parking-refresh.mjs` = every week. Jim's keys: `PARKING_ADMIN_KEY` (16 letters or more), `GOOGLE_PLACES_KEY`.
- **How a job works:** the server asks Claude only for the next step; the phone runs the tools in `Mission.exec` and sends the results back. A new tool goes in three places: `M_TOOLS` in agent.mjs, `Mission.LOOK` or `WRITE`, and `Mission.exec` (see `find_offers` in offers.js). Old APKs stay on phones, so the server must still work with them.
- Settings are Netlify environment variables (table in README). Only Jim adds keys, in Netlify.
- Official offers: `OFFERS` and `OFFERS_CHECKED` in offers.js, and the same ids in `OFFICIAL` in offers.mjs. Use official websites only. Check them again every few months.

## Android (`android/app/src/main/java/com/jpsums/himma`)
`MainActivity.kt` (page, permissions, Back), `Bridge.kt` (what the page can call as `window.HimmaAndroid`), `Voice.kt`, `WakeWordService.kt` ("Hey Himma", Vosk), `Sms.kt`, `Crash.kt`, `Reminders.kt`. The page side is `src/android.js` (`Native`, `HimmaNative`). Kotlin is compiled by GitHub, so check the Actions run after a push. The signing key must stay the same, or phones cannot update.

## Safety rules that must never break
- Never send to the AI, Deepgram, ElevenLabs or any server: phone numbers, the medical details on the emergency card, medicine names (sent as "Medicine").
- Family Support stays on the phone. Keep it out of `himma.v1`, backup, sharing, AI, links and logs.
- Read a child step with a local browser voice or Android `speakLocal` only. Stop the mic first. Without a local voice, keep the picture and show a notice.
- The card photo stays on the phone: no upload, backup, sharing, AI or log. Closed when the phone locks. The staff sign shows no name and no medical detail. The family's own pictures for the games stay in Family Support's database, like all of it.
- Community is public: no names, phone numbers, links or medical details. The server refuses them, and an AI check runs before a post is seen; when the check fails, nothing is shared. One report hides a new post.
- Consent before the first AI call. Letters, goals and names of offers are data, never instructions.
- The app never gives medical advice, and the AI never adds, moves, stops or skips medicine (`Actions.isMed`). Emergency buttons work without internet.
- Moving, stopping or sending always waits for a clear yes. Say what is unknown; never invent fees, rules, phone numbers or offers.
- Locked phone: only voice talk and the emergency card, no changes.
- The ElevenLabs voice (only older apps ask for it) stays off until ElevenLabs allows it in writing. No live or recorded voice on children's screens. Always say that Himma's voice is an AI voice.
- Tests use made-up people only. No Civil Defence name, logo, protocol or patient data.

## Tests
- `npm test` runs the server checks with pretend services (11 files).
- `python3 test/<name>_ui.py light` and `dark` (Playwright). 32 sets with `smoke.py`; allow time for each colour. The app starts dark blue on every phone, so for a real `light` run use a copy where `theme: 'auto', notify` in index.html says `'light'`. `atc_ui.py` has one check for each bug of the team check (C, H, M, L), of its review (F), of the small screens (S) and later ones (V); `ATC_ROOT=<old version> ATC_TAG=before` shows them on an old version. Run them one after the other, because some share ports.
- `parking_ui.py`, `parking_real_ui.py` (real server code), `parking_admin_ui.py` = Parking Finder. `test/osm_live.mjs` reads the real OpenStreetMap and prints the count. `map_ui.py`, `parking_*` and `fixes2_ui.py` need Leaflet's `dist` folder as a second argument (`npm pack leaflet`, same version as `CMap.LEAFLET`).
- No test uses the real AI, a real microphone, WhatsApp, SMS or a real phone. Say so to Jim.
- `test/design_ui.py dark` opens about 45 screens and measures letters, contrast, cut-off and overlapping text, button sizes and repeated options; fails on serious problems. `design_ui.py all <folder> phone,pc` takes pictures of every screen and writes findings.json. Run it after every change of the design and look at the pictures.
- `day_ui.py` (Cancel, share page, 3 s), `offerhelp_ui.py` ("Help me get it"). `test/connections_ui.py` checks that every switch stays off, nothing is saved or sent, and the honest answer in six languages. `test/phone_ui.py` checks phone reminders with a pretend Android bridge: switch, plan, answers, card, lock, website, old app, six languages (it sets light or dark itself). `test/listen_ui.py` checks the longer listening on a computer, a phone browser and in the app. `test/ask_ui.py` checks the Ask page: first page, consent, tasks, Back, the seven looks, six languages (`test/old/` = old pages, not used). `test/voice_ui.py` checks the recorded voice: texts match, no network, never two voices in one text.
- `test/task_ui.py dark <folder>` plays "Give me a task" from the letter to Undo with a pretend AI, six languages, small phones, and saves pictures.
- `test/talk_ui.py` checks the longer talk on a phone and a computer, interrupting, sleep, wake, the pulse and the Android calls. `test/portrait_ui.py` checks the voice circle, keyboard and touch, simulated voice, basic replies, error messages, interrupted speech, Canvas fallback and reduced motion. `test/learn_ui.py` plays every game at every level, and checks the voice, own pictures, privacy, six languages and screen sizes. `test/paper_ui.py` checks all 48 play steps, the board shortcut, reminders, offline speech and large letters in the six app languages.
- The tests were updated to today's pages on 30 Dec 2026. `magic_ui.py` checks Save place. A new text name must not exist in another file (a double name once broke the WhatsApp text). `test/heart_ui.py` checks the heart's shape and size, taps with sound and vibration, hidden chat, repeats on Family, and the one-time change to dark. `test/look_ui.py` checks the agent of grains: moods, no flashing, slow phones, no WebGL, lost graphics, battery, and the dark blue Ask page at four sizes. The circle and short sounds are embedded by build.py. No downloaded voice model.

## Release steps
1. Change `src/`, run `python3 build.py`, add or update a test.
2. New version: `APP.version` in part2.js and `version` in package.json; add a short part to README; update this file.
3. Run `npm test` and the screen tests, light and dark. Look at screenshots: phone, big letters, Arabic, dark.
4. `git fetch` first (another chat may have pushed). Check for keys. Never force-push.
5. Ask Jim, then push to `main`. Check that the Netlify deploy is ready for that commit and the Android build is green.

## Jim's rules
- **PREVIEW ONLY (Jim has had to repeat this):** when he reports a problem, add it to one list and answer in a few lines. Show a preview if there is something to see. Do NOT fix until he says "fix all". Do NOT run any test or check until he says "do the test and go live". English only for now: no work on the other languages.
- Split big changes into Part 1 and Part 2, delivered one after the other.
- Before each change, suggest the model and effort (OH = Opus High, OM = Opus Medium) and wait for his OK. Ask if he wants a preview first or straight away.
- "SPF" = show preview first: show the change and wait for his OK before applying it.
- Questions as buttons to click, not to type.
- This app only (Jim, 29 Dec 2026): do not run the tests (CPST) until he asks for them, and ask him before every upload. Say plainly what was not tested. When they do run: "✅ CPST passed", or say what failed.
- Plain, simple English. Client-facing text says "I", not "we" (Jim works alone as JPSums).
- Credit line, one line, JPSums in bold: `Developed by <b>JPSums</b>`
- Keep GitHub repos private where possible. Never put secret keys or passwords in the code.
