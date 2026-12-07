# Himmapod (Himmapod) — AI agent for People of Determination

An AI agent for People of Determination and their families in the UAE. You tell Himmapod what you need in your own words (typed or spoken, English or Arabic) and it does the work: plans an accessible visit with PoD parking, moves a missed therapy session and drafts the message to the centre, explains letters in plain words, builds a personal benefits plan, and keeps the family's reminders.

## What is in this folder

| File | What it is |
| --- | --- |
| `index.html` | The whole app in one file. |
| `netlify/functions/agent.mjs` | The AI agent's server side. Keeps the API key off the phone. |
| `netlify.toml` | Netlify settings. |
| `src/` | Source parts. Run `python3 build.py` to rebuild `index.html`. |
| `test/` | Automatic tests (see below). |

## Put it online (Netlify)

1. In Netlify choose **Add new site → Import an existing project** and pick this GitHub repo. Leave the build command empty.
2. Open **Site configuration → Environment variables** and add:

| Name | Needed? | What it does |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | Yes | The Claude API key. Without it the app still works in basic mode. |
| `AGENT_ACCESS_CODE` | Recommended | A password for the agent. Families type it once in **Family → AI agent**. Stops strangers from spending your API credit. |
| `ALLOWED_ORIGIN` | Recommended | Your site address, e.g. `https://himma.netlify.app`. Other websites are refused. |
| `GOOGLE_MAPS_API_KEY` | Optional | Turns on Google Places accessibility data (PoD parking, entrance, toilet). Without it Himmapod uses OpenStreetMap, which is free but less complete. |
| `ANTHROPIC_MODEL` | Optional | Default is `claude-sonnet-5-5`. |

3. Deploy again, open the site, then **Family → AI agent → Test connection**.

## How the agent works

The app sends the request plus a small context to `/api/agent`. Claude decides what to do, can look up a real place with the `find_accessible_places` tool, and returns a short message and a list of **actions** (add reminder, move reminder, mark done, update benefit, save place, draft message). The app checks every action, applies it, shows what changed and offers **Undo**.

## Android app ("Hey Himma")

The `android/` folder is a small Android app that shows the same Himmapod page and adds what a web page can't do:

- **"Hey Himma" wake word**, even with the screen off or locked. It runs fully on the phone (Vosk, about 40 MB, downloaded once). Nothing is recorded or sent until it hears the wake phrase.
- **Hands-free talk** for people who can't see: Himmapod beeps, listens, answers out loud with the phone's own voice (English and Arabic), and listens again. Say "thank you" or "stop" to end.
- Works with TalkBack, the phone's screen reader.

GitHub builds the app on every change (Actions → "Build Himmapod Android app"). Download `Himmapod.apk` from the **android-latest** release on your phone and tap it to install.

To use the AI agent in the app, type your Netlify site address in **Family → AI agent → Agent address**, and if you set `ALLOWED_ORIGIN`, add the app to it: `https://your-site.netlify.app, https://appassets.androidplatform.net`.

Turn the wake word on in **Family → Voice wake-up**. A small notification shows while it listens (Android requires it). After the phone restarts, open Himmapod once to start listening again.

## Safety and privacy

- **Consent first.** Nothing is sent until the person agrees once. It can be turned off in Family → AI agent.
- **Sent:** first names, age, needs, emirate, reminder titles and times, benefits, saved places, and letters the person asks Himmapod to read.
- **Never sent:** phone numbers and the medical details on the emergency card (conditions, allergies, medicine list, blood type).
- **No medical advice.** Himmapod never moves or skips medicine and never gives dose advice. For a missed dose it says to follow the doctor or pharmacist.
- **Emergencies are local.** The emergency card and the 998 / 999 buttons never wait for the internet.
- **Honest limits.** Himmapod cannot book, pay or submit forms. It prepares, reminds and drafts; the family sends.
- **Place data can be wrong.** "No data" is shown as "Not sure", never as "No", and every result says to confirm on arrival.
- **Benefits are guidance only.** Rules differ by emirate and change. Always confirm with the issuing authority.
- All data is stored on the phone (browser storage). There is no account and no database.

## Tests

```
python3 build.py
node test/agent.test.mjs          # the server function, with every outside service mocked
python3 test/smoke.py light       # the app without the agent (basic mode)
python3 test/agent_ui.py light    # the app talking to a mocked agent
python3 test/android_ui.py light  # the page as the Android app drives it (fake phone voice and mic)
```

Copyright © 2026 Jim Porce Sumicad. All rights reserved. Developed by **JPSums**
