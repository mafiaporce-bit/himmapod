'use strict';
/* The words of the short review, and the pictures of its numbers. Used by feedback.html (the form and Jim's results) and reviews.html (the judges page). */
const R = {
  role: { pod: 'Person of Determination', parent: 'Parent', family: 'Family or friend', pro: 'Therapist or teacher' },
  stars: { useful: 'Useful', look: 'Nice look', easy: 'Easy to use' },
  help: { yes: 'Yes, a lot', little: 'A little', notyet: 'Not yet', unsure: 'Not sure' },
  liked: { sees: 'Himma sees', listens: 'Himma listens', sign: 'Sign language', guides: 'Himma guides me', board: 'Talk board', voice: 'The voice', reminders: 'Reminders', letters: 'Reads letters', benefits: 'Benefits', parking: 'Parking', community: 'Community', tasks: 'Does tasks for me', easy: 'Easy to use' },
  better: { hears: 'Hears my words better', easier: 'Easier to use', faster: 'Faster', bigger: 'Bigger text', voice: 'The voice', places: 'More places', nothing: 'Nothing, it is good' },
};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const star = (v) => v === null || v === undefined ? 'No stars yet' : `${v} of 5`;
const dayText = (d) => { const x = new Date(d.length === 10 ? d + 'T12:00:00' : d); return isNaN(x) ? '' : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };
/** one bar for each answer: [name, number], with the number also in words */
const bars = (rows, of) => `<ul class="bars">${rows.map(([name, n]) => `<li><div class="l"><span>${esc(name)}</span><b>${n} of ${of}</b></div><div class="t" aria-hidden="true"><i style="width:${of ? n / of * 100 : 0}%"></i></div></li>`).join('')}</ul>`;
const rows = (k, s, sort) => { const l = Object.entries(R[k]).map(([v, name]) => [name, s[k][v]]); return sort ? l.sort((a, b) => b[1] - a[1]) : l; };
const picture = (s) => `
  <div class="nums"><div><b>${s.n}</b>${s.n === 1 ? 'review' : 'reviews'}</div><div><b>${s.avg === null ? '–' : s.avg}</b>${s.avg === null ? 'No stars yet' : 'of 5 stars'}</div><div><b>${s.answered.help ? `${s.help.yes} of ${s.answered.help}` : '–'}</b>say it will help a lot</div></div>
  <section class="box"><h2>Will Himmapod really help you or your family?</h2>${bars(rows('help', s), s.answered.help)}</section>
  <section class="box"><h2>Stars</h2><ul class="bars">${Object.entries(R.stars).map(([k, name]) => `<li><div class="l"><span>${name}</span><b>${star(s.stars[k].avg)}</b></div><div class="t" aria-hidden="true"><i style="width:${(s.stars[k].avg || 0) * 20}%"></i></div></li>`).join('')}</ul></section>
  <div class="two-up"><section class="box"><h2>Liked most</h2>${bars(rows('liked', s, true), s.answered.liked)}</section><section class="box"><h2>Should be better</h2>${bars(rows('better', s, true), s.answered.better)}</section></div>
  <section class="box"><h2>Who answered</h2>${bars(rows('role', s), s.answered.role)}</section>
  <p class="sub">“7 of 10” means 7 of the 10 people who answered this question. People can skip questions.</p>`;
/* what stands under "How we tested" until Jim writes his own text: only what the form itself makes true */
const HOW = 'People open Himmapod on their own phone or computer. Then they answer a short form with 3 pages, almost all by tapping. They can skip every question. The form asks for no real name and no login, so I cannot check who each person is.';
