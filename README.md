# Himmapod (Himmapod) — AI agent for People of Determination

An AI agent for People of Determination and their families in the UAE. You tell Himmapod what you need in your own words (typed or spoken, English or Arabic) and it does the work: plans an accessible visit with PoD parking, moves a missed therapy session and drafts the message to the centre, explains letters in plain words, builds a personal benefits plan, and keeps the family's reminders.

## Meet Himma

On first use, choose a language. Set up a profile, try the demo family, take the tour or join a family. After setup the app opens on Himma. The five tabs stay in reach while you use Ask. Tap **Today** to see the daily plan and **Ask** to come back to Himma.
- While typing, the phone may hide its keyboard first. Back then returns to the voice circle and the next Back opens Today. A draft stays in the text box while you move around. Closing or reloading the page can clear the draft.
- During a chat, the back arrow returns to the voice circle. **More** opens the emergency card, language, jobs, letters, messages and other tools. Extra suggestions can expand below a reply. Each reply has **Listen**. Tap **Stop** on the speaking reply to silence it. Tap another reply to hear that one instead. Stopping a spoken reply also ends hands-free listening.

- On the welcome screen, **Hear Himma** reads the introduction. It does not start the microphone. After setup, tap the blue circle or **Tap to talk**. Tap again to stop listening or speaking. The speaker beside the circle reads the greeting or current question.
- Say “Hi, how are you?” or tap the sample under the circle. Himma greets you and offers today’s plan, accessible parking and the PoD card guide. The greeting stays off the chat history. Type a greeting for a quiet reply. The English recordings are inside the app. Android hands-free mode uses the phone voice.
- In basic mode a spoken question can now get a spoken answer. **Type** keeps ordinary text replies quiet until **Listen** is tapped. If the microphone or speaker fails, a short notice explains what happened.
- Try “Can you help me find parking?” or “How do I get a People of Determination card?” For parking she says the nearest place and offers to take you there. She asks before opening the card guide. Reply **Yes** or **No** by voice, by typing or by tapping. A saved place cannot confirm that a space is free.
- **More** offers other tasks. The original agent handles open questions and jobs with its existing permissions. The emergency card stays available without a network connection. A due reminder has its own space on the agent screen.
- Local navigation questions stay in memory and expire on dismissal, a screen change, a lock or a reload. They do not send text to the AI. The five columns of dots move with the recorded voice. Device voices give playback events and, when available, word timing. During listening the app uses the existing recognizer’s volume or speech activity events. The animation does not open a second microphone or save audio. Reduced motion, easy mode and the moving pictures switch keep the circle still and update its status.

## What is in this folder

| File | What it is |
| --- | --- |
| `index.html` | The whole app in one file. |
| `netlify/functions/agent.mjs` | The AI agent's server side. Keeps the API key off the phone. |
| `netlify/functions/family.mjs` | Family sharing. Stores only locked (encrypted) data in Netlify Blobs. |
| `netlify/functions/map.mjs` | The shared PoD parking map. Stores only places and yes/no answers in Netlify Blobs. |
| `netlify/functions/offers.mjs` | Offers shared by families. Stores only the place, the offer and yes/no answers. |
| `feedback.html` | The short review form (`/feedback`, 3 pages) and my results (`/feedback#results`, only with `FEEDBACK_CODE`). Built from `src/feedback.html`. |
| `reviews.html` | The judges page (`/reviews`): live numbers and approved comments, no code, no nicknames. |
| `showcase.html` | What the app can do, page by page, with real app pictures in Light, Aurora and Dark, and how to put it on a phone (`/showcase`). |
| `feedback-long.html` | The old 10-minute form (`/feedback-long`). |
| `netlify/functions/voice.mjs`, `src/natural.js` | The natural voice for the adult assistant. Children's screens, letters, medicine and the emergency card always use the phone's own voice. |
| `netlify/functions/feedback.mjs` | Saves the testers' answers in Netlify Blobs. No names, phone numbers or IP addresses. |
| `package.json` | Tells Netlify to install `@netlify/blobs` for the two functions above. |
| `netlify.toml` | Netlify settings. |
| `src/` | Source parts. Run `python3 build.py` to rebuild `index.html`. |
| `src/himma.js`, `src/himma-actions.js`, `src/himma-face.js`, `src/himma.css` | Agent screen, local approvals and hologram. The WebP and two MP3 files are built into the page. |
| `src/scene.js`, `src/kid.js`, `src/look.css` | The Living day look: the drawn UAE scene, the animated child, and the colours. |
| `vendor/fonts/` | Readex Pro lettering (open licence, built into the page). |
| `test/` | Automatic tests (see below). |

## Put it online (Netlify)

1. In Netlify choose **Add new site → Import an existing project** and pick this GitHub repo. Leave the build command empty.
2. Open **Site configuration → Environment variables** and add:

| Name | Needed? | What it does |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | Yes | The Claude API key. Without it the app still works in basic mode. |
| `PARKING_ADMIN_KEY` | For the import page `/parking-admin` | A long password that you make yourself, 16 letters or more. Without it the page is switched off. |
| `OWNER_KEY` | For HimmaPOD codes and the offers check | A long password that you make yourself, 16 letters or more. You type it once in the app: Family, Settings, Help and about, Only for the app owner. When it is not set, `PARKING_ADMIN_KEY` is used. **Without both there are no codes: everybody has the old limits, the voice and posting.** |
| `OWNER_WHATSAPP` | For "Ask on WhatsApp" | Your WhatsApp number, digits with the country code. It is sent to a phone only after a tap on that button. |
| `GUEST_TASKS_PER_DAY` / `CODE_TASKS_PER_DAY` / `CODE_PHONES` | Optional | Tasks a day for a guest (10), for a code (50, all its phones together), and phones for one code (3). `GUEST_TASKS_PER_IP` (60) = all guests on one internet connection. |
| `CODES_OFF` | Optional | `1` = no codes, although a key is set. |
| `GOOGLE_PLACES_KEY` | For "More places from Google" | A Google Places API (New) key. Without it the button is hidden. `GOOGLE_PLACES_DAILY` = most calls in one day (150). |
| `DEEPGRAM_API_KEY` | For Himma's voice for new answers | Your Deepgram key. English only, voice Thalia. Without it the phone's own voice reads new answers. |
| `ELEVENLABS_API_KEY` | For the natural voice | Your ElevenLabs key (Text to Speech only, with a monthly credit limit). Without it the phone's own voice is used. ElevenLabs asks for its written approval before an app for people under 18 uses it. |
| `ELEVENLABS_VOICE_EN`, `ELEVENLABS_VOICE_AR` | Optional | Voice ids. Default: Eryn (English), Lushe (Arabic). |
| `VOICE_CHARS_PER_DAY` | Optional | Letters the natural voice may speak per day, for everyone together. Default 12000. |
| `FEEDBACK_CODE` | For the tester form | Your secret code (10 characters or more) to open my results at `/feedback#results`. Without it nobody can read or approve reviews. "Remember me" keeps a pass for 60 days on that phone, never the code; a new code ends every pass. |
| `AGENT_ACCESS_CODE` | **Yes (strongly)** | A password for the agent, family sharing and the map. Families type it once in **Family → AI agent**. Without it, only browser requests from your own site and the Android app are accepted, which a script can fake, so strangers could spend your API credit. |
| `ALLOWED_ORIGIN` | Recommended | Your site address, e.g. `https://himma.netlify.app`. Other websites are refused. |
| `GOOGLE_MAPS_API_KEY` | Optional | Turns on Google Places accessibility data (PoD parking, entrance, toilet). Without it Himmapod uses OpenStreetMap, which is free but less complete. |
| `ANTHROPIC_MODEL` | Optional | Default is `claude-sonnet-5-6`. |
| `FIND_DAILY_PER_IP`, `FIND_DAILY_LIMIT` | Optional | Photos of Find it in one day: for one internet connection (300) and for everybody (2500). |
| `ANTHROPIC_FAST_MODEL` | Optional | Default is `claude-haiku-5-5`, for simple questions in the talk. `off` = always the strong model. |
| `AI_DAILY_PER_IP` / `AI_DAILY_LIMIT` | Optional | AI requests per connection per day (default 150). A total per day is off unless you set `AI_DAILY_LIMIT` (a total lets a few people switch the AI off for everyone). Kept in Netlify Blobs. |
| `MAP_DAILY_PER_IP` / `FAMILY_NEW_PER_IP` | Optional | New map reports (default 20) and new family plans (default 5) per connection per day. `FAMILY_MAX_ROOMS` is off unless set. |

Also set a monthly spending limit on your Anthropic (and Google) key in their own consoles, as a last safety net.

3. Deploy again, open the site, then **Family → AI agent → Test connection**.

## Family Support

Open **Family** and choose **Family Support** or **Talk board**. The board works without a child profile.
In Family Support, add a child and pick a routine or an activity. Open **For parents and carers** for notes, goals and reports.
It is on for everyone. On a phone it can be hidden by opening the site once with `?fs=0`; `?fs=1` shows it again.

- **Children:** an optional nickname and an age group only (no legal name, diagnosis, birth date or photo). Each child's records are kept apart; switching is always labelled "For: …".
- **Picture routines:** editable School morning, After school and Bedtime; add, rename, reorder (↑ ↓), choose a picture, optional timer. **Child View** shows one big step with Now and Next, and Done, Skip and Break. Optional stars for trying (never taken away; breaks are always fine).
- **Listen** reads the current step using an installed offline voice. If one is unavailable, the instruction and picture stay visible.
- **Activities** includes 12 games to try together at home. Check the materials and safety notes, then choose **Start together**. Each game has four illustrated steps. Pause for a break or skip a step at any time. Only a carer choosing **We tried it** adds a record.
- **Notes and mood:** what happened before, what you noticed, what happened afterward, what helped; date and time; a separate mood check-in; edit, delete, filter by dates. No judging labels.
- **Sensory and goals:** likes, avoids and not tried yet for sound, light, touch, movement, taste and smell, places and crowds; "What helps"; everyday goals with dated notes (no scores).
- **Appointment report:** choose dates and parts, preview, then **Save as PDF or print** (browser print; in the Android app, Android's print screen). The nickname and age group are left out unless switched on. The report says it holds a caregiver's observations, not a clinical assessment.
- **Privacy:** stored only on the device in its own IndexedDB database `himmapod-family-support`, never in Himmapod's main storage, family sharing, the backup file, the AI, the map, URLs or logs. It makes no network requests. Browser data can be cleared and is not backed up automatically. "Delete this child" and "Delete all Family Support data" remove it.
- **Languages** include English and Arabic for the full toolkit. New play prompts also support Urdu, Hindi, Tagalog and Malayalam. See `FS_PLAY` and `FS_WORDS` in `src/familysupport.js`.

## What is new in version 4.6: Learn and play

- Family Support now opens with **Learn and play**: seven short picture games (feelings, first words, find the same, colours and shapes, counting, what comes next, daily skills).
- Three levels with 2, 3 or 4 pictures. The parent chooses by what the child can do, not by age.
- No timer, no score and no losing. After a wrong answer Himma says "Let's look together" and shows the right picture. Break and Skip are always there. Answers are not saved.
- **Our own pictures:** the parent adds up to 20 photos of real things the child knows. They stay in Family Support's own storage on the phone: not sent to the AI, not shared, not in the backup.
- The Listen button, and "Read each question aloud" (off at first), use only the phone's own offline voice.
- **Learn for parents:** eight short lessons (talking, mornings, big feelings, noise and crowds, play, sleep, food, taking care of yourself). Each has four steps, one thing to try today, when to ask a doctor, and a link to the source.
- **When to ask a specialist:** three signs, Dubai Health's free Baraem check (9 months to 6 years), what to say to the doctor, and the ambulance number 998. The WHO's free course for parents is linked too.
- The lessons are general advice in my own words, checked against WHO, NHS, HSE, CDC and Dubai Health pages on 29 December 2026 (`LS_CHECKED` in `src/lessons.js`). A specialist and native speakers have not reviewed them yet.
- All six languages. It is play and practice at home. It does not test or diagnose a child and does not replace a therapist.

- **4.6.1:** Himma stood still in Easy mode. Easy mode now only means bigger buttons and fewer words, and Himma moves. The "moving pictures" switch and the phone's own setting still stop the movement.

## What is new in version 5.10.0
The camera helpers without buttons, for blind people who use their voice (English only for now):
- **Himma sees** looks by herself when the camera opens: one photo when the phone is still, then she says what is there and listens. They can ask about it, or say "look again", "read the text", "say it again", "go back". A new photo only when they ask for it.
- **Find it** asks what to look for and listens. "I have it", "keep looking" and "stop" work by voice. A tap anywhere in the middle opens the microphone.
- The first questions about photos and the AI are read aloud and answered by voice. Nothing is sent before a yes.
- **Deaf or hard of hearing:** "I go by myself" is a big button on the Ask page. Where and when are chosen with taps, no typing.

## What is new in version 5.9.0
Voice first, for people who cannot see the button (English only for now):
- After choosing Blind or low vision, Himma asks out loud: "Do you want to use me with your voice?" A spoken "yes" or "no" is enough. Nothing changes before the yes.
- When the app opens, she speaks first: "Hi. I'm listening. What do you need?" Then the microphone opens without a tap. She never listens without saying it first.
- Nobody talks: she says that she stopped. The page is one big button, and a tap on any empty part starts her again.
- "Yes" also turns on "Hey Himma" in the Android app (one download, about 40 MB).
- Off at any time: Settings, "Himma talks first", or "Change back" on the page. A website can only speak after the first tap.

## What is new in version 5.8.0
- **The Ask page fits the person.** After the type is chosen, Himma asks: "Shall I make the Ask page fit you?" Blind: very big letters, high contrast, one huge Talk button. Deaf: typing and sign language first, her voice off. Autism: a calm page with two pictures, nothing moves. Physical: one very big Talk button, and she waits longer. Two types work together. "Change back" brings every old setting back.
- **Parent mode**, a switch in Settings: the Ask page is then for the parent: the day of the child, letters, and more for parents. When it goes off, the parent can hide the menu, so a young child cannot change or delete something. Hold "Parent" for 3 seconds to leave. It is not a real lock. Emergency is always there.

## What is new in version 5.7.0
- **Sign language reads movement:** goodbye, please, thank you, you're welcome, yes, no and sorry (American Sign Language), and hello and I love you while the hand moves. The word stands on the screen in about 1 second, while the person still signs. She still asks before she says it.
- **Find it:** the camera looks for keys, glasses, a cup… and Himma says where it is: a little to the left, one arm away. Small photos go to the AI and are never kept. She stops guiding when something sharp or hot is next to it. No medicine, no people.
- **One small step:** a big job becomes very small steps, and only one is on the screen. "Too hard" makes it smaller. A job that is not finished waits on Today.
- **What Himma knows about me:** one page with everything she remembers, with Change and Delete. "Remember that my keys are by the door": she asks first. The AI gets it only when the person switches that on.
- **Sound alerts (early version):** the phone learns the doorbell, a knock or the microwave, shows it big and vibrates. Nothing is recorded or sent. Never for smoke or fire. Needs the new Android app.

## What is new in version 5.6.0

- **I want to go by myself.** Say "I want to go to the clinic by myself tomorrow at 10". Himma makes a plan that fits the person (deaf, blind, autistic, hard to speak, wheelchair…), shows it and waits for a yes. One hour before she reminds. On the day: "I'm going now" (parking, the way, or picture steps), "I'm here" (a yellow card for the staff in English and Arabic, and the helper of this person), "I'm done" ("Did you do it by yourself?"). She writes to the family only after a yes. It works without the AI, and only this phone knows the number of trips.
- **Less memory (Android app).** The app gives memory back when it is not on the screen. When Android ends the page, the app opens it again and does not close. "If Himmapod closed by itself" now says if the app was open, and warns only then.

## What is new in version 5.5.1
- **One word is enough.** "Sign language", "offers", "camera", "reminder", "voice", "my medicine": Himma opens it, without "open" or "can you". When she waits for an answer, one word is the answer.
- **"I am hungry", "I need the toilet":** she asks "Shall I call someone, or show it to a person near you?" The yellow sign says it in Arabic and English.
- The small pictures in "Himma guides me" are clear in Light mode.
- The review form also asks about Himma sees, Himma listens, Sign language, Himma guides me and the Talk board.

## What is new in version 5.5.0

**Himma fits each person.** The profile has the official UAE types (Cabinet Resolution 3 of 2018), and the first start asks "What fits you?". The right helper then comes first on Ask and on the new page **My help**.
- **Himma sees:** a photo, and she says what is there, reads text or answers a question. The photo goes to the AI after a yes and is not kept. She never says that a road or a way is safe, and never reads medicine.
- **Himma listens:** what people near say, in very big letters (English or Arabic). The person types, and she says it. Nothing is kept.
- **Himma guides me:** one picture and one step: Now, Next, Then. It explains a changed time calmly. Own steps are possible.
- **Sign language, early version:** the camera picture stays on the phone. She guides the hands into the picture, knows a few simple hand signs, and learns the person's own signs. She asks "I think you said…" before she speaks. This is not a full sign language translation.
- **One voice:** the same voice in one answer and every day. She waits one second before she listens, answers full questions sooner, and can do small talk. A tap on Ask always works.
- **Services** is for going out, money and papers. **Family** is for learning, help and my people. Family Support is now called **Learn and play** and opens without adding a child. Community has a clear box to share a tip.

## What is new in version 5.4.0

- **Himma understands accents better.** "My English" (Philippines, India, UK, US) in Settings, Voice. The first start asks for the language and how you speak English.
- **Up to 5 guesses, not 1.** She takes the one that fits best. When the difference is a medicine, a number, a name, a call or a message, she never chooses by herself: "Did you mean …?" with two buttons.
- **Known words.** On Android 13 and newer the phone gets a list of public words (Himma, Sakina, Salik, official places). Names of the family and medicines stay on the phone.
- **"Try again" and "Fix words"** under the last spoken words.
- **Yes first.** Before a spoken call, message or reminder she repeats what she heard and waits for yes. Emergency is never delayed.
- **A short review form** at `/feedback`: 3 pages, almost all tapping, no code, no login, no phone number. Every question can be skipped. The old long form is at `/feedback-long`, and old answers are kept.
- **My results** at `/feedback#results`: numbers, filters, mark a review as a test, delete after a question, "Copy all for my pitch". A comment is public only after I tap "Show the words to judges".
- **The judges page** at `/reviews`: the same live numbers, good and bad comments, how many wait, how many are tests and how many were removed. No nicknames. Search engines are asked not to list it.
- **What Himmapod can do** at `/showcase`: how she changes for each person, what to say, every page, Settings, and the steps for iPhone and Android. Pictures in `assets/showcase/{light,aurora,dark}`.

## What is new in version 5.3.0
- **The talk:** she finishes her answer. Her own voice, a pause or a noise no longer stops her. One tap on Ask and she listens. "Say it again", "slower please".
- **Feelings:** "I feel scared" gets a kind question first (the dark, a noise, I am alone), not an emergency number. If nobody answers for 15 seconds she asks "Are you okay?".
- **Everyday questions, at once and on the phone:** "toilet", "I am hungry", "my head hurts", "take me home", "what is my blood type", with big pictures, in English and Arabic.
- **Use my phone contacts:** one switch. Himma looks in the phone book and copies nothing.
- **Weather** for the seven emirates and Al Ain (data: MET Norway, CC BY 4.0, https://www.met.no/en), and easy times: "11:38 at night".
- Himma knows everything the app can do and says so.

## What is new in version 5.2.0
- **Ask for anything in the app:** "Play the feelings game tomorrow at 9", "Make the letters bigger", "Open the talk board", "Share the app". "What can you do?" shows the whole list.
- **"I need help"** shows six big buttons: ambulance, police, I am lost, call my family, help sign, something else.
- **Call by name:** "Call my mom". Contacts come from the phone (only the ones you pick) or by hand. Emergency numbers are never called without a tap.
- **Alarm and calendar** by voice. On the website a page cannot set an alarm: Himma says so.
- **Medicine running out:** "The medicine has 10 left". She reminds 5 and 3 days before. It stays on the phone.
- **Panic and stress:** first "Is someone in danger?", then calm steps one by one.
- **She moves like in a live talk:** big while you talk, then small below the answer. The magic cube turns while she works. The Aurora look has an ear too.
- Medical and personal details are only written in the form. Nothing is saved before you press Save.

## What is new in version 5.1.0
- The talk is like a phone call: her first sentence comes while the rest is still being written, you can talk over her, and she listens again after each answer. Simple questions go to a quicker AI, jobs and everything about health, cards and feelings stay with the strong one.
- 43 findings of an outside review are fixed, each with its own check. Medicine: an old Yes never changes another medicine, "All done" only when nothing is open. Data: family sharing, letters and notes lose nothing, joining a family asks first. Privacy: medicine names and phone numbers are taken out of everything that leaves the phone. Visits: "Time to go" follows its visit.

## What is new in version 5.0.1
- Himma answers about 1 second after you finish a sentence. A sentence that stops in the middle gets 3 seconds. Noise in the room does not keep her waiting. Slow speakers can choose 3, 5 or 8 seconds in Settings.

## What is new in version 5.0.0
- Himma answers in short steps, with one question right above the buttons. A message to send looks like a chat, with WhatsApp, Change and Copy.
- When a visit is planned, four pictures show what is known: time, quiet room or wheelchairs, parking, entrance. A question mark means not known yet.
- "Shall I show you the way?" opens the map today, or reminds you one hour before on the day.
- "Can you help me?" Himma asks what kind of help first, then shows real things to do.
- The steps open the real app (TAMM, DubaiNow) and ask "Did you do it?" when you come back.
- Guests have 10 tasks a day, phones with a HimmaPOD code 50. No email and no password. It starts when the owner adds a key and a WhatsApp number.
- New first start pages, an opening video, pages with color pictures, a new profile page, the calm style Aurora, a morning sky for the light look.
- Himma can see when your phone calendar is busy (off at first, reading only).

## What is new in version 4.17.0
- 64 more official benefits in all emirates, each with its official link and the date it was checked. Groups: Fun, Shops, Car, Travel, Services.
- "Help me get it" on every offer: one step at a time, read aloud, with the official page, parking near the place, and Himma.
- "What is on today?" shows each reminder with Cancel (only that day) and Undo. Medicine has no Cancel button there.
- The page to share something is shorter and in line. Himma waits 3 seconds of silence before she answers.
- The speaker button on the Ask page turns Himma's voice off and on.
- Activities: big buttons in line, one colour for each group.
- Family sharing: the code is black on white with a copy button, short numbered steps, and the other options under Settings.
- Himma has six more looks: moon, flower, falcon, pearl, coffee pot and palm tree. The small picture at the top of the Ask page changes it.
- Save place: a gold light goes round the button, small stars float up, and the button turns green and says Saved. The same place is not saved twice.
- The light look is now light everywhere, also on the Ask page, in the chat, in the tasks and at night.

## What is new in version 4.16: Parking Finder
- Services > Accessible parking: a map and a list, nearest first, with the distance. Search for a place, choose 500 m to 10 km.
- One tap on "Go" opens Google Maps, Waze or the phone's own map app. The app is chosen once.
- It always says if it knows the exact bay, or only the building.
- By voice, in English and Arabic: "Take me to the nearest accessible parking."
- Families add a place, say "It is there", or report a change. Similar places are found before adding.
- Sources: © OpenStreetMap contributors (a copy, once a week), lists imported on `/parking-admin` (CSV, Excel, GeoJSON), families, and Google (only with a key). Nothing is invented, and nobody can see here if a space is free.

## What is new in version 4.15: Himma listens longer
- A soft sound when Ask opens. Himma waits 10 seconds for you to start (10, 15 or 30 in Settings) and sends after 3 seconds of silence. The words box comes with the first word.
- If nobody speaks: "Tap to talk again".
- "Give me a task" in Himma's recorded AI voice.

## What is new in version 4.14: give Himma a task
- The Ask page says "Give me a task". Himma can do what a letter says (photo or PDF), plan a visit, or check the week. Each step is shown, she asks before she moves or stops something, and there is Undo.
- Settings > Connections. Phone reminders work in the Android app, also when the app is closed. WhatsApp and email are coming soon: nothing is connected.
- Community: topics with simple questions, and "share" or "only for me".
- The Android app opens the camera for "Take a photo". Family and Settings open again.

## What is new in version 4.13: your words on the screen

- While you talk, your words show in a small box under the ear. The arrow sends them now. The square stops and puts the words in the text box, so you can change them.
- Today is one simple view for every age: the next thing, the times of today, and three buttons.
- New logo and name, and the slogan "Every star shines differently".
- Community, in Benefits, is a scrolling feed: families share free entry, discounts and quiet places by voice or typing. Himma sorts the words and shows what is missing. Filter by topic or mall. New posts are checked by the AI first; a report hides them. The owner deletes or restores posts at `/feedback#results` with `FEEDBACK_CODE`. Limits: `COMMUNITY_DAILY_PER_IP` (10), `COMMUNITY_DAILY_LIMIT` (200).
- Ask is a big star button in the bottom bar. Under Himma: small, faded buttons in one row (parking, PoD card, keyboard). More is on the chat page.
- No internet: your words stay in the box and can be sent when the internet is back. The Android app can also write your words without internet (Settings, Voice and reminders, Talk without internet; Android 13 or newer). Your voice is never saved or sent by Himmapod.

## What is new in version 4.11: a star, an ear and a heart

- Himma waits as a happy star that juggles three small balls. After a while without a touch the star closes its eyes.
- When she listens she becomes a real 3D ear made of dots. When she speaks she becomes a pink heart that beats clearly.
- While she thinks, the star juggles faster.
- 4.12: with every word she says, small hearts fly out, float up and burst softly. Off when moving pictures are off.

## What is new in version 4.10: Himma is a heart

- Himma is a heart of light that beats all the time. Its size stays the same. Waves of light follow the voice while she listens and speaks.
- A tap on the heart or the microphone gives a soft sound and a short vibration: rising when she starts to listen, falling when she stops, one small tick when she is busy. Turn it off in Settings, Voice and reminders. iPhones cannot vibrate from a website.
- Earlier messages are hidden when you come back to Himma. Tap **Show earlier chat** to see them.
- Fewer repeats: Family no longer shows Emergency, Family Support and Talk board again. Family Support and Talk board are on Today.
- Everyone moves to the dark blue look one time. The light look is still in Settings.

## What is new in version 4.9: Himma's English voice

- 29 short fixed sentences in English have a recorded AI voice (Deepgram, voice Thalia). They were recorded once and are inside the app: no key, no internet and nothing sent while the app runs.
- Everything else uses the phone's own voice: Arabic and the other languages, every text with a plan, a medicine, a place or a name, the answers of the AI and the children's pages. A text never has two voices.
- New answers of the AI in English can have the same voice, live from Deepgram through this app's own server. The app asks an adult first. A text about medicine, with medical details or a phone number is never sent: the phone reads it. Without internet, or when the daily limit is reached, the phone reads too.
- There are switches in Settings, Voice.

## What is new in version 4.8: one look

- Every page has the dark blue sky, stars, see-through cards and blue buttons of the Ask page. The light look is still in Settings, Look and text size. High contrast keeps its own look.
- Page titles, card titles and notes have the same size on every page. Small letters in the bottom bar are bigger.
- Less to read: long privacy notes open with a tap. Fewer repeated options: Talk board is on Today and in Family Support, and "More" on the Ask page no longer lists the pages of the bottom bar.
- A design checker (`test/design_ui.py`) measures letters, contrast, overlaps and repeated options on about 45 screens.

## What is new in version 4.7: a longer talk with Himma

- **Keep talking:** after a spoken answer Himma listens again, so there is no need to tap each time. It starts only after a person taps the ball and speaks. It ends when the person says "stop", says nothing, types, opens another page or hides the app. There is a switch in Settings, Voice.
- **The ball follows the voice:** it grows and shines with the voice. The Android app and a computer use the real loudness. A phone's browser only tells the page "talking" or "quiet", so there the ball moves in a talking rhythm. The loudness is not kept or sent.
- **Interrupting:** a tap on the ball while Himma speaks makes her quiet and she listens. On a computer the person can also talk over her. In the Android app the words "stop", "wait" and "cancel" work while she speaks, when "Hey Himma" is on. They are heard on the phone itself.
- **Sleep, wake and pulse:** after 25 seconds of quiet the ball gets dimmer and slower. A touch or a word wakes it. When a job is done it gives one soft pulse. Nothing flashes, and people who turn off movement see none of this.

## What is new in version 4.5: a new look for Himma

- Himma is now a ball of about 100,000 small grains of light. It rests while it waits, follows your voice while it listens, gets smaller and glows while it thinks, and opens like smoke inside a thin ring while it speaks.
- The colours change slowly and nothing flashes.
- The Ask page and the welcome page are dark blue in light mode too, so the light can be seen. High contrast keeps its own page.
- Slower phones get fewer grains, so the app does not freeze. Without 3D graphics there is a simple ball. People who turn off movement see a still picture.
- Nothing is drawn while another page is open or the app is in the background.
- The effect is my own code. No outside library, picture or video is loaded.

## What is new in version 4.4.2: 29 bugs fixed after an agent team check

A team of AI helpers used the app like a parent, a Person of Determination and a carer, tried to break it, and read the code. All 29 bugs were repeated on version 4.4.1 and fixed. A fresh reviewer then checked the fixes and found 13 more problems, and a screen checker found seven on small screens; those are fixed too. The record, with what is still open, is in `qa/atc/`.

- **Medicine:** a reminder card goes away when its time changes, and stays when only its words change; a late medicine says "Not marked as done", never "It's time"; the AI never adds medicine, also not under another name.
- **Privacy:** phone numbers are hidden in everything that goes to the AI, in digits of every language, on the phone and again on the server. Shared places and offers never show one. After the AI is switched off, nothing more is sent. A number printed on a photo or PDF still goes with it; the app says so.
- **The family decides:** the chat asks before it moves a session. Undo takes back only what the agent changed.
- **Nothing gets lost:** two tabs keep both changes and never work on the same job twice, a damaged backup never replaces the plan, long allergy lists are not cut silently, Arabic phone numbers can be called and shared.
- **Emergency** words open the card at once, also while an answer is loading.
- **Tests:** `test/atc_ui.py` (one check per bug), `test/phones.test.mjs`.
- **4.4.3:** big letters on a small phone: nothing covers a title or leaves the screen on the plan, Ask, the AI question, the emergency card and My day. The chosen group on the Talk board stays in view. Clearer colours for "Done" in dark.
- **4.4.4:** Listen froze phones on the website, because it loaded a 90 MB voice (Kokoro). It is removed: Himmapod speaks with the device's own voice at once, and the old download is deleted.

## What is new in version 4.4: clear benefits, My card, Please help me

- **One benefit, one clear page** (`src/benefits.js`). Not yet: what it is, the papers and "Show me how", no date. I applied: Himmapod asks a week later on Today. I have it: the end date, and a reminder before it ends. The plan and the lists always say the same. The Salik guide is there for every emirate.
- **My card** (`src/mycard.js`). A photo of the People of Determination card to show at a counter. It is only on the phone, in its own store (`himmapod-mycard`): never uploaded, not in the backup, family sharing or the AI. Hidden place details are removed. It closes when the phone locks. "Delete" and "Delete all" remove it.
- **Please help me.** A big sign for staff in English and Arabic: pick up to three needs, show it or let the phone say it. It holds no name and no medical detail. Ask a native Arabic speaker to check the sentences (`HC` in `src/mycard.js`) before a public launch.
- **4.4.1:** Salik now renews the toll exemption by itself (announced 3 December 2026), so the app no longer asks for an end date or reminds you to renew it. The steps, the offer and the AI say the same.
- **Tests:** `test/benefits_ui.py`, `test/mycard_ui.py` (checks that no request carries the photo).

## What is new in version 4.3: offers for People of Determination

- **Offers page** (Benefits tab, `src/offers.js`, `src/offers.css`). Free entry, free parking, discounts and road tolls. Every offer says where it comes from: **Official** (read on the organisation's own website, with the link and the date checked: `OFFERS`, `OFFERS_CHECKED`) or **shared by a family**.
- **Shared by families with buttons only.** No names and no free text except the place name. New ones say "New, not checked yet" until three different connections say it worked; when at least two say "not anymore" and they are the majority, the offer leaves the list. For an official offer, the page shows a warning instead.
- **The agent uses it.** In a job it looks for offers before a visit (`find_offers`), puts the visit in the plan and remembers the offer. The day after, Today asks "did the offer work?". The chat knows the offers in the family's emirate too.
- **Server:** `netlify/functions/offers.mjs`, Netlify Blobs store `himmapod-offers`. To remove a bad entry, delete its record `o/...` there. Limits: `OFFERS_DAILY_PER_IP` (10), `OFFER_VOTES_PER_IP` (60).
- **Check the official offers again every few months**, then change `OFFERS_CHECKED` (and the id list in `offers.mjs` if one is added or removed; a test compares them).

## What is new in version 4.2: the easy layout

- **One main thing on each page** (`src/easy.js`, `src/easy.css`). Today, Ask and the job sheet fit on one phone screen. The other files still draw every part; the easy layout keeps the main thing on the page and moves the rest to small pages (Today's plan, To check, People, Letters, Settings) with a big Back button. The phone's own Back button goes up one page.
- **Himmapod in the middle of the bottom bar.** "Give me a job", "Read a letter" and "Send a message" are always there, also during a chat. A running job shows above the text box.
- **Tests:** `test/easy_ui.py` checks page lengths, the job button, Back, search results, very big letters, a 320 px phone and six languages.

## What is new in version 3.5: Himmapod works as a real agent

- **Give Himmapod a job** (Ask tab). The family gives a goal, for example "this letter changes the therapy days, set everything up". The agent works in steps: it **looks** (reads the plan, finds free times, checks benefits, searches places, checks the shared parking map, opens the checked guides), **acts** (adds reminders, saves places, drafts messages), **checks** each result and tries another way if something is refused, and ends with what only a person can do.
- **Approval rules.** Small changes happen at once with **Undo everything from this job**. Moving or stopping a reminder and changing a benefit always wait for **Yes, do it / No**. It never adds, moves or stops medicine, never pays, books or sends a message by itself.
- **What I did and why.** Every step is shown with the agent's reason. The family sees exactly what changed.
- **Daily check-in.** Once a day, when Himmapod is opened, the agent checks the coming week by itself (clashes, missed sessions, renewals, open to-dos) and suggests fixes on Today. Every change is asked first. It can be switched off in Family → AI agent.
- **Private by design.** The phone runs every tool on its own data; `/api/agent` (task `mission`) only asks Claude for the next step, one model call per request, so nothing about the family is stored on the server and no request runs into the time limit. Medicine names, phone numbers and the emergency card's medical details are never sent.
- **Demo mission for judges.** In demo mode, "Give Himmapod a job" has a 🎬 **Demo mission** with a sample therapy-centre letter.

## What is new in version 3

- **Talk board** speaks English or Arabic. Six quick words stay in place. Tap a picture to hear its phrase. **Again** repeats it. **All** opens more groups and personal words. Settings offer larger buttons and the original emoji. **My day in pictures** keeps listening separate from marking an item done.
- **Messages and people by voice** (`src/messages.js`). "Send a message to my mum" → what to say → Himmapod reads it back with the name → only a clear yes opens WhatsApp with the message ready. "Save my sister's number" works the same way. This runs on the phone: the words, names and numbers are not sent to the AI, and only the phone's own voice reads them. Himmapod says nothing on a locked phone.
- **SMS after a yes** (Android app only, off until someone switches it on). `Sms.kt` sends one message after the read-back and the yes, with its own limits (5 in 5 minutes, full numbers only, never on a locked phone). The app can't read messages. On newer Android versions a sideloaded app may need Settings → Apps → Himmapod → ⋮ → Allow restricted settings first.
- **I'm lost.** A calm screen to show a safe adult, with call / WhatsApp / text buttons that carry the location. This screen never sends anything by itself.
- **Emergency QR code.** Made on the phone, works offline, and can be saved as a lock-screen picture. The family chooses whether medical details are inside.
- **The agent speaks first.** A morning briefing with one-tap next steps, and a card plus voice when a reminder is due. A web page can only do this while it is open.
- **Family sharing.** Phones join with a 12-character family code. The plan is encrypted on the phone (AES-GCM, key from the code with PBKDF2). The server never gets the code or the key, so it cannot read the plan. Two phones' changes are merged item by item.
- **Shared PoD parking map.** Families report PoD parking, step-free entrance, lift and accessible toilet for a place. No free text, no names. The phone id is stored only as a hash. Map picture: OpenStreetMap through Leaflet, loaded only when the map is opened.
  Add a place with **I'm here now**, **Find it by name**, or **Google Maps**: open Google Maps, tap the place, Share → Copy link, and paste it back (short `maps.app.goo.gl` links are opened by the map function, only on Google's own addresses). **Share → Himmapod** from Google Maps works in the Android app (next APK build) and in the website once it is added to the home screen (`manifest.webmanifest` share target).
- **More checked guides.** Free bus travel in Abu Dhabi (Hafilat), parking in Sharjah and the northern emirates, therapy centres, school inclusion in Abu Dhabi and Dubai.
- **Languages for carers.** Urdu, Hindi, Tagalog and Malayalam for the main screens, the AI's answers and the voice. These were translated with AI help: ask a native speaker to check them before a public launch.

### Netlify Blobs (family sharing and the map)

Nothing to set up: Netlify creates the two stores (`himmapod-family`, `himmapod-map`) the first time they are used. To remove a bad map entry, open **Netlify → Data & Storage → Blobs → himmapod-map** and delete it. `AGENT_ACCESS_CODE` and `ALLOWED_ORIGIN` protect these two functions as well.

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

Version 3.1 fixes what an independent review found (three helper agents, then a fresh re-test):
- **Locked phone:** "Hey Himma" on a locked phone shows only the voice talk and the emergency card. The agent can answer out loud but makes no changes until the phone is unlocked. Android cloud backup and phone-to-phone copy are off.
- **Server gate and daily limits** for the AI, family sharing and the map (see the table above).
- **Family sharing write token:** the family code also makes a secret token; the server keeps only its hash and needs it to change or delete the shared copy. Everything that arrives from another phone is checked field by field.
- **Shared map:** one vote per connection per place (its newest answer), the name most families used, disagreements shown, positions rounded to about 10 m, 20 new reports per connection per day.
- **Medicine names are never sent to the AI** (medicine reminders are sent as just "Medicine").
- **Backups** no longer contain the family code or the access code; Android cloud backup is off.
- **Content-Security-Policy** in `netlify.toml`: scripts only from this site and jsdelivr.

- **Consent first.** Nothing is sent until the person agrees once. It can be turned off in Family → AI agent.
- **Sent:** first names, age, needs, emirate, reminder titles and times, benefits, saved places, and letters the person asks Himmapod to read.
- **Never sent:** phone numbers and the medical details on the emergency card (conditions, allergies, medicine list, blood type).
- **No medical advice.** Himmapod never moves or skips medicine and never gives dose advice. For a missed dose it says to follow the doctor or pharmacist.
- **Emergencies are local.** The emergency card and the 998 / 999 buttons never wait for the internet.
- **Honest limits.** Himmapod cannot book, pay or submit forms. It prepares, reminds and drafts; the family sends.
- **Place data can be wrong.** "No data" is shown as "Not sure", never as "No", and every result says to confirm on arrival.
- **Benefits are guidance only.** Rules differ by emirate and change. Always confirm with the issuing authority.
- All data is stored on the phone (browser storage). There is no account.
- **Family sharing is end-to-end encrypted.** Only phones that have the family code can read the shared plan.
- **The shared map holds no personal data**: a place, its position and yes/no answers.
- **Location** is asked for only when someone taps "I'm lost", "I'm here now" or "Near me". It is not saved and never sent to the AI.

## Tests

```
python3 build.py
node test/agent.test.mjs          # the server function, with every outside service mocked
python3 test/smoke.py light       # the app without the agent (basic mode)
python3 test/portrait_ui.py light # voice circle, simulated speech, graphics fallback and reduced motion
python3 test/ask_ui.py light      # the Ask page: tasks, consent, looks, six languages
python3 test/agent_ui.py light    # the app talking to a mocked agent
python3 test/android_ui.py light  # the page as the Android app drives it (fake phone voice and mic)
python3 test/board_ui.py light    # talk board and picture schedule
python3 test/safety_ui.py light   # I'm lost and the QR code (the code is decoded with OpenCV)
python3 test/easy_ui.py light     # the easy layout
python3 test/proactive_ui.py light# morning briefing and reminders at the right time
python3 test/family_ui.py light   # two phones sharing through the real function on a pretend store
python3 test/map_ui.py light      # the shared map through the real function on a pretend store
python3 test/more_ui.py light     # new guides and the four carer languages
python3 test/fs_ui.py light       # Family Support (made-up data only)
python3 test/paper_ui.py light    # play steps, private speech, big letters, contrast and board navigation
python3 test/natural_ui.py light  # the natural voice and what must stay on the phone
python3 test/feedback_ui.py light # the tester form and the private list
python3 test/scene_ui.py light    # the Living day look: road, walk, four skies, boy/girl, wheelchair
python3 test/mission_ui.py light  # jobs: the agent loop, approvals, undo, the daily check-in (pretend AI)
npm test                          # the seven server test files
```

Developed by **JPSums**
