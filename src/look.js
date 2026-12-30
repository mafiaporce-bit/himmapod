/* Himmapod — the look of Himma: the star, or one of six others (settings.look). A small round picture at the top of the Ask page opens the choice.
   Only the look changes: she is the same helper. While she listens she is an ear; while she speaks she keeps her face and jumps, with every look.
   The pictures come from look-art.js (brand/characters.py). The grains take their places and colours from them (lookGrains in himma-face.js).
   Never call a look "for men", "for women" or "for old people": everybody chooses freely. The logo stays the star. */
Object.entries({
  en: ['Choose your Himma', 'The same helper, only a different look.', 'Change how Himma looks', 'Star', 'Moon', 'Flower', 'Falcon', 'Pearl', 'Coffee pot', 'Palm tree'],
  ar: ['اختر شكل همّة', 'المساعدة نفسها، لكن بشكل مختلف.', 'غيّر شكل همّة', 'نجمة', 'قمر', 'زهرة', 'صقر', 'لؤلؤة', 'دلّة', 'نخلة'],
  ur: ['اپنی ہمّہ چنیں', 'وہی مددگار، صرف شکل الگ۔', 'ہمّہ کی شکل بدلیں', 'ستارہ', 'چاند', 'پھول', 'باز', 'موتی', 'کافی کا برتن', 'کھجور کا درخت'],
  hi: ['अपनी हिम्मा चुनें', 'वही मददगार, बस रूप अलग।', 'हिम्मा का रूप बदलें', 'तारा', 'चाँद', 'फूल', 'बाज़', 'मोती', 'कॉफ़ी का बर्तन', 'खजूर का पेड़'],
  tl: ['Piliin ang iyong Himma', 'Parehong katulong, iba lang ang itsura.', 'Palitan ang itsura ni Himma', 'Bituin', 'Buwan', 'Bulaklak', 'Falcon', 'Perlas', 'Palayok ng kape', 'Puno ng palma'],
  ml: ['നിങ്ങളുടെ ഹിമ്മയെ തിരഞ്ഞെടുക്കൂ', 'അതേ സഹായി, രൂപം മാത്രം വേറെ.', 'ഹിമ്മയുടെ രൂപം മാറ്റൂ', 'നക്ഷത്രം', 'ചന്ദ്രൻ', 'പൂവ്', 'പരുന്ത്', 'മുത്ത്', 'കാപ്പിപ്പാത്രം', 'ഈന്തപ്പന'],
}).forEach(([l, x]) => Object.assign(STR[l], Object.fromEntries(['lkT', 'lkS', 'lkB', 'lk_star', 'lk_moon', 'lk_flower', 'lk_falcon', 'lk_pearl', 'lk_coffee', 'lk_palm'].map((k, i) => [k, x[i]]))));
const Look = {
  ALL: ['star', 'moon', 'flower', 'falcon', 'pearl', 'coffee', 'palm'], SIZE: .95, DOWN: .06, img: {},
  get key() { const k = State.get()?.settings?.look; return this.ALL.includes(k) ? k : 'star'; },
  /** the picture for the grains, or null while it is loading */
  image(k) { const a = LOOK_ART[k]; if (!a) return null; let i = this.img[k]; if (!i) { i = this.img[k] = new Image(); i.onload = () => { i.ok = true; this.redraw(); }; i.src = a.body; } return i.ok && i.naturalWidth ? i : null; },
  redraw() { document.body.classList.toggle('look-own'); document.body.classList.toggle('look-own', this.key !== 'star'); },   // the page redraws when the class of the body changes, also when nothing may move
  face(k) { return k === 'star' ? '<i class="lkstar" aria-hidden="true"></i>' : `<img src="${LOOK_ART[k].pic}" alt="" aria-hidden="true">`; },
  paint() {
    const k = this.key, bar = $('.askstar'); if (bar && bar.dataset.k !== k) { bar.dataset.k = k; bar.innerHTML = k === 'star' ? '' : this.face(k); bar.classList.toggle('own', k !== 'star'); }
    const hero = $('#hmAgent .hm-hero'); if (!hero) return; let b = $('#lookBtn'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'lookBtn'; b.dataset.act = 'look-open'; hero.append(b); }
    if (b.dataset.k !== k) { b.dataset.k = k; b.innerHTML = this.face(k); } b.setAttribute('aria-label', `${t('lkB')}: ${t('lk_' + k)}`);
  },
  open() {
    if (window.Lock?.on) return; const now = this.key; Speech.stop();
    UI.sheet(t('lkT'), `<p class="muted">${h(t('lkS'))}</p><div class="lkgrid" role="group" aria-label="${h(t('lkT'))}">${this.ALL.map(k => `<button data-act="look-set" data-k="${k}" aria-pressed="${k === now}">${this.face(k)}<span>${h(t('lk_' + k))}</span>${k === now ? `<em aria-hidden="true">${ICON.check}</em>` : ''}</button>`).join('')}</div>`, [{ label: t('close') }]);
  },
  set(k) { if (!this.ALL.includes(k)) return; State.get().settings.look = k; State.save(); buzz(20); UI.closeSheet(); this.paint(); this.redraw(); HimmaFace.stir(); },
};
Act['look-open'] = () => Look.open(); Act['look-set'] = el => Look.set(el.dataset.k);
{ const r = UI.render, a = UI.renderAsk; UI.render = function () { const x = r.apply(this, arguments); Look.paint(); return x; }; UI.renderAsk = function () { const x = a.apply(this, arguments); Look.paint(); return x; }; }
