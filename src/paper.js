/* Local illustrations and shared controls. No family identifiers, stored images or network requests. */
const Paper = (() => {
  const paths={
   back:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',go:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',yes:'M4 12l5 5L20 6',no:'M5 5l14 14M5 19 19 5',add:'M4 12h16M12 4v16',
   lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
   talk:'M21 10.8c0 5.2-4.5 8.4-9.1 8.4-1.3 0-2.7-.2-3.7-.6L3 21l1-5a8 8 0 0 1-1.5-5.2C2.5 6 6.6 3 12 3s9 3 9 7.8zM8 11h.05M12 11h.05M16 11h.05',
   people:'M13.5 7.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2.5 20c0-4 3-6 7-6s7 2 7 6M16.3 4c4.5 1 4.5 6.2 0 7.1m2 3c2 1 3.2 2.7 3.2 5.8',
   sound:'M3 9h4l5-4v14l-5-4H3zM16 8a5 5 0 0 1 0 8M19 5a9.5 9.5 0 0 1 0 14',
   pause:'M8 5v14M16 5v14',skip:'M18 5v14M5 5l10 7-10 7z',
   tune:'M4 7h6m5 0h5M4 17h4m5 0h7M15 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M13 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
   undo:'M10 6H21v12H10l-7-6 7-6zM13 10l4 4m0-4-4 4',
   stop:'M6.5 12V5.7a1.5 1.5 0 0 1 3 0V10 3.7a1.5 1.5 0 0 1 3 0v6-5a1.5 1.5 0 0 1 3 0V10 7a1.5 1.5 0 0 1 3 0v7c0 10-11 9-13 4L2.7 13.5C2 11 4 10 6.5 13z',
   flag:'M5 21V4m0 1c5-5 9 3 15-1v10c-6 4-10-4-15 0',help:'M12 20C10 18 2.5 13 2.5 8a5 5 0 0 1 9.5-2 5 5 0 0 1 9.5 2c0 5-7.5 10-9.5 12M8 12h2l1.3-3 1.4 6 1.3-3h2',
   all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
   calendar:'M7 3v4M17 3v4M3 10h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm2 10h2m4 0h2',
   home:'M4 20V9l8-6 8 6v11h-5v-6H9v6z',phone:'M5 3h4l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v4c0 5-19-2-18-14z',file:'M5 3h10l4 4v14H5zM9 11h6M9 15h6M14 3v5h5',heart:'M12 20C10 18 2.5 13 2.5 8a5 5 0 0 1 9.5-2 5 5 0 0 1 9.5 2c0 5-7.5 10-9.5 12Z',share:'M18 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M9 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 19a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M9 10l4-3m-4 7 4 3',pin:'M12 21s-7-7-7-11a7 7 0 1 1 14 0c0 4-7 11-7 11M14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',card:'M2 5h20v14H2zM6 12h5M8.5 9.5v5M15 10h3M15 14h3'
  };
  paths.sun = 'M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0';
  const icon = name => Object.hasOwn(paths, name)
    ? `<svg class="paper-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${paths[name]}"/></svg>` : '';
  const cells = new Map();
  function sheet(name, keys) {
    const n = Math.sqrt(keys.length);
    keys.forEach((key, i) => cells.set(key, `pa-${name} pa-${n} pa-x${i % n} pa-y${Math.floor(i / n)}`));
  }
  sheet('routine', ['school','teeth','cups','rest']);
  sheet('needs', ['toilet','water','food','tired','loud','hand','shirt','socks','phones']);
  sheet('day', ['wake','wash','breakfast','shoes','pack','homework','play','book','sleep']);
  sheet('feelings', ['😊','😢','😠','😨','😟','🤩','😐','😌','🤗']);
  sheet('hurt', ['🤕','🤢','🦷','👂','😮','🫁','💪','🦵','😵']);
  sheet('people', ['👩','👨','👦','👧','👵','👴','🧑‍🏫','🧑‍⚕','🧑‍🤝‍🧑']);
  const aliases = new Map(Object.entries({
    '🏫':'school','🪥':'teeth','🚽':'toilet','💧':'water','🍽':'food','😴':'tired','🙉':'loud',
    '👕':'shirt','🎧':'phones','🌅':'wake','🧼':'wash','🍳':'breakfast','👟':'shoes','🎒':'pack',
    '✏':'homework','🧸':'play','📖':'book','🌙':'sleep','🛏':'sleep','🛋':'rest','⏸':'rest',
    '🙂':'😊','😣':'😢','🤔':'❓', moon:'sleep',sun:'wake',soap:'wash',brush:'teeth',dress:'shirt',
    eat:'breakfast',bag:'pack',bath:'🛁',happy:'😊',calm:'😌',excited:'🤩',worried:'😟',upset:'😢'
  }));
  function art(key, size = 60, step) {
    const raw = String(key || '⭐').replace(/[\uFE0E\uFE0F]/g,'');
    const name = aliases.get(raw) || raw;
    const specific = Number.isInteger(step) && PaperDrawing(raw + '-' + step);
    const cell = !specific && cells.get(name);
    const value = typeof size === 'number' ? size + 'px' : size;
    const drawing = cell ? '' : specific || PaperDrawing(name);
    return `<span aria-hidden="true" class="paper-art ${cell || (drawing ? 'pa-vector' : 'pa-alt')}" style="--art-size:${h(value)}">${cell ? '' : drawing || h(raw)}</span>`;
  }
  // Open a second overlay. Family Support remains at the exact step underneath.
  function openTalk() {
    if (!FS.isOpen() || Board.isOpen()) return;
    Board.open('talk');
    FS.el.inert = true;
  }
  return {art, icon, openTalk};
})();

/** a long note: one clear line, the rest opens with a tap */
const noteBox = (title, text, icon = 'lock') => `<details class="notebox"><summary>${Paper.icon(icon)}<span>${h(title)}</span></summary><p>${text}</p></details>`;
