# Agent team check, 25 December 2026

- **App:** Himmapod 4.4.1 checked, 4.4.2 fixed
- **How:** Full. ChatGPT checked the app and wrote the bug list. Claude Opus 5.6 (High) repeated every bug and fixed it.
- **Helpers of the repair:** a builder (Family Support), a screen checker, a fresh reviewer who had not seen the fixes
- **Time of the repair:** about 91 minutes
- **Health score:** 0 before, 84 after version 4.4.2, 100 after version 4.4.3 (no known bug left; see "Not tested")
- Made-up people only. No real AI, phone, microphone, WhatsApp or SMS was used.

## Bugs of the check: 29 found, all 29 real, 29 fixed

| ID | Severity | Bug | Status | Pictures |
| --- | --- | --- | --- | --- |
| C01 | Critical | An old alert marks a new medicine time as taken | fixed | [before](before-C01.jpg) [after](after-C01.jpg) |
| C02 | Critical | A missed medicine still says “It’s time” | fixed | [before](before-C02.jpg) [after](after-C02.jpg) |
| C03 | Critical | Ask adds medicine reminders | fixed | [before](before-C03.jpg) [after](after-C03.jpg) |
| C04 | Critical | The card and QR code cut off allergy details | fixed | [before](before-C04.jpg) [after](after-C04.jpg) |
| C05 | Critical | Phone numbers reach the AI request | fixed | [before](before-C05.jpg) [after](after-C05.jpg) |
| C06 | Critical | Shared places and offers can show a phone number | fixed | [before](before-C06.jpg) [after](after-C06.jpg) |
| C07 | Critical | A saved emergency number disappears | fixed | [before](before-C07.jpg) [after](after-C07.jpg) |
| C08 | Critical | Private drafts cross child profiles | fixed | [before](before-C08.jpg) [after](after-C08.jpg) |
| C09 | Critical | A report prints a deleted question | fixed | [before](before-C09.jpg) [after](after-C09.jpg) |
| C10 | Critical | Delete everything leaves a child profile | fixed |  [after](after-C10.jpg) |
| C11 | Critical | Undo removes later work too | fixed | [before](before-C11.jpg) [after](after-C11.jpg) |
| C12 | Critical | The second tab overwrites the first | fixed | [before](before-C12.jpg) [after](after-C12.jpg) |
| C13 | Critical | A rejected backup replaces the plan | fixed | [before](before-C13.jpg) [after](after-C13.jpg) |
| C14 | Critical | An urgent message stalls during an AI reply | fixed | [before](before-C14.jpg) [after](after-C14.jpg) |
| C15 | Critical | A waiting job sends data after AI is off | fixed | [before](before-C15.jpg) [after](after-C15.jpg) |
| H01 | High | Chat moves therapy without a yes | fixed | [before](before-H01.jpg) [after](after-H01.jpg) |
| H02 | High | A missing year becomes 2000 | fixed | [before](before-H02.jpg) [after](after-H02.jpg) |
| H03 | High | Listen reads the wrong day | fixed | [before](before-H03.jpg) [after](after-H03.jpg) |
| H04 | High | Sent chat messages disappear | fixed | [before](before-H04.jpg) [after](after-H04.jpg) |
| M01 | Medium | Edited letters keep old dates | fixed |  [after](after-M01.jpg) |
| M02 | Medium | Two taps add two reminders | fixed | [before](before-M02.jpg) [after](after-M02.jpg) |
| M03 | Medium | Editing a moved appointment leaves two times | fixed | [before](before-M03.jpg) [after](after-M03.jpg) |
| M04 | Medium | The routine form ignores a corrected step | fixed | [before](before-M04.jpg) [after](after-M04.jpg) |
| M05 | Medium | Tab reaches buttons behind a dialog | fixed | [before](before-M05.jpg) [after](after-M05.jpg) |
| M06 | Medium | Keyboard users cannot check the QR contents | fixed | [before](before-M06.jpg) [after](after-M06.jpg) |
| M07 | Medium | Weekly day buttons run off screen | fixed | [before](before-M07.jpg) [after](after-M07.jpg) |
| M08 | Medium | Talk board cuts off the last column | fixed | [before](before-M08.jpg) [after](after-M08.jpg) |
| M09 | Medium | High contrast makes a tab hard to read | fixed | [before](before-M09.jpg) [after](after-M09.jpg) |
| L01 | Low | Listen covers the end of the name | fixed | [before](before-L01.jpg) [after](after-L01.jpg) |

## Found while checking the repair: all fixed

| ID | Severity | Bug | From |
| --- | --- | --- | --- |
| F01 | High | A medicine card went away when only its title was edited | my fix |
| F02 | High | With two tabs and family sharing, a deleted medicine came back | my fix |
| F03 | High | The chat could still add medicine under another name, or in the notes | old, fix was not complete |
| F04 | High | Hands-free with a full chat: the question was not read out before "yes" | old |
| F05 | High | A sleeping tab could send the plan after sharing was stopped | my fix |
| F06 | High | Two tabs that sync together could lose a new item of another phone | old |
| F07 | Medium | Editing a moved, finished appointment made it "not done" | my fix |
| F08 | Medium | A new time for a weekly reminder changed a session that was moved by hand | my fix |
| F09 | Medium | "Saved" was shown, but an item deleted in another tab was not saved | my fix |
| F10 | Medium | Two tabs worked on the same job and added things twice | old, worse after my fix |
| F11 | Medium | Phone numbers with commas, slashes or over two lines reached the AI | old |
| F12 | Low | Some damaged backups were still accepted | old |
| F13 | Low | Save did nothing during "Test connection"; one chat message could get lost in a full chat | my fix / old |
| F14 | Medium | Screens: hidden "too long" message, cut year note, broken words, English texts in 4 languages | my fix / old |

## Small screens: open after 4.4.2, all fixed in 4.4.3 (checks S01 to S07)

- Medium: Today's plan at 320 px with the biggest letters: the Done button covers part of the title
- Medium: Ask at 320 px with the biggest letters: "Message" and "+" are off the screen
- Medium: AI consent in Malayalam at 320 px with the biggest letters: "I agree" is cut at the edge
- Low: Emergency card at 320 px with the biggest letters: 2 to 8 px too wide
- Low: Talk board: the chosen group jumps out of view after a tap
- Low: "Done" and the check mark in My day have a little too low contrast
- Low: "What the code says" is only 32 px high

## Tests

- Server: 151 checks passed (41 + 31 + 25 + 17 + 11 + 18 + 8).
- Screens: 23 sets passed in light and in dark. `test/atc_ui.py` has 48 checks; C08, C09 and M04 are in `test/fs_ui.py`, F11 is in `test/phones.test.mjs`.
- Each new check was also run on an older version, where it finds its bug.

## Not tested

Real AI answers, a real phone and its keyboard, microphone, WhatsApp, SMS, printer, screen reader, a camera reading the QR code. The new texts in Arabic, Urdu, Hindi, Tagalog and Malayalam need a native speaker. A medicine name that the app does not know, with no amount and no word like "medicine", can still pass as an ordinary reminder.

Score = 100 minus 25 for each Critical, 10 High, 4 Medium, 1 Low, 5 for each failed test set. Never below 0.
