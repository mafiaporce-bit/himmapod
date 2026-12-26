/* Small offline illustrations for the picture library. Keys select fixed artwork only.
   Keep the original emoji in saved routines so older installations can still read them. */
const PaperDrawing = (() => {
  const ink = '#373f50', red = '#e95837', gold = '#ffbf32', blue = '#3276b9', teal = '#159988',
        leaf = '#76ab52', sky = '#9bdafa', sand = '#efbd7a', cream = '#fff4d9', white = '#fff',
        plum = '#604674', cocoa = '#794328', honey = '#d78c42', clear = 'none';
  const path = (d, fill = clear, stroke = ink, width = 2.8) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const paint = (d, c) => path(d, c, clear);
  const line = (d, c = ink, width = 2.8) => path(d, clear, c, width);
  const oval = (x, y, rx, ry, fill, stroke = ink, width = 2.8) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const dot = (x, y, r, c = ink) => oval(x, y, r, r, c, clear);
  const box = (x, y, w, h, r, fill, stroke = ink, width = 2.8) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
  const wheel = x => oval(x, 70, 10, 10, ink) + dot(x, 70, 4.5, white);
  const car = path('M7 53Q7 46 21 45L30 30Q33 24 41 24H56Q63 24 67 31L75 43Q92 44 93 56V65Q93 70 85 70H13Q6 70 6 64Z', red)
    + path('M29 44L36 31H47V44ZM53 31H58Q61 31 67 44H53Z', sky, ink, 2)
    + line('M12 60H89', '#c63e23', 5) + box(81, 51, 10, 7, 3, cream, clear) + wheel(25) + wheel(73);
  const globe = (x, y, r) => oval(x, y, r, r, '#d4f5f9', '#33869c', 2.2)
    + line(`M${x - r * .68} ${y - r * .22}q${r * .08} ${-r * .4} ${r * .5} ${-r * .5}`, white, Math.max(2, r * .18))
    + line(`M${x + r * .26} ${y + r * .73}q${r * .36} ${-r * .1} ${r * .46} ${-r * .49}`, '#89d2dd', Math.max(2, r * .16));
  const bowl = (filling, colour = teal) =>
    oval(49, 51, 42, 13, cream) + filling +
    path('M7 51C16 65 78 68 91 51Q87 78 63 84L61 88H37L35 84Q11 77 7 51Z', colour)
    + line('M14 62Q49 78 85 62', cream, 3.5);
  const fruit = (x, y, a) => group(`translate(${x} ${y}) rotate(${a})`, oval(0, 0, 10, 16, '#9c4a29', cocoa, 2)
    + line('M-4-9Q-8-2-4 6', '#f0aa69', 3) + line('M4-5Q1 3 4 9', cocoa, 2));
  const star = path('M50 6L63 34L94 38L71 60L77 91L50 76L23 91L29 60L6 38L37 34Z', gold, '#995420', 3)
    + line('M26 44L42 42L49 27', cream, 4);
  const crayon = (x, y, angle, c) => group(`translate(${x} ${y}) rotate(${angle})`,
    path('M0-40L8-24V29Q8 33 4 33H-4Q-8 33-8 29V-24Z', c)
    + box(-8, -19, 16, 39, 1, cream, ink, 2.2) + box(-7, -12, 14, 25, 0, c, clear));
  const steam = line('M27 37C33 29 21 26 28 17M48 35C54 25 39 22 48 10M69 36Q73 31 69 26T69 16', '#7597aa', 4);
  const apple = path('M49 34C25 14 2 38 15 67Q26 96 48 86C68 98 88 73 87 50Q87 18 49 34Z', red, '#973f2b')
    + paint('M47 82Q75 75 82 46Q89 73 62 85Z', '#c13528') + line('M49 34Q48 20 39 13', cocoa, 5)
    + path('M51 25Q52 7 76 10Q71 29 51 25Z', leaf, '#346c43') + line('M23 51Q24 41 33 39', '#ffdfb6', 5);
  const spoon = group('rotate(31 66 42)', box(61, 6, 9, 54, 4, '#c4d7e1') + oval(65, 67, 10, 15, '#bed7e7'));
  const heart = c => path('M50 87C27 68 7 52 7 33C7 10 36 6 50 27C63 6 93 11 93 33C93 53 73 69 50 87Z', c)
    + line('M17 34Q17 24 28 23', cream, 5);
  const sun = line('M50 7V17M21 17L28 25M7 42L17 45M79 17L72 25M93 42L83 45', '#ee9921', 5)
    + path('M22 60A28 28 0 0 1 78 60Z', gold, '#c47c20')
    + line('M11 60H89M20 71H43M57 71H80M34 82H65', blue, 5);
  const soap = group('rotate(-13 49 62)', box(13, 45, 72, 39, 16, '#e97769')
    + box(13, 38, 72, 33, 15, '#ffb8a7') + line('M22 54Q23 45 34 45H51', cream, 4))
    + globe(55, 23, 13) + globe(78, 29, 8) + globe(29, 31, 6);
  const art = Object.create(null);
  function add(keys, body) { for (const k of keys.split(' ')) art[k] = body; }

  // Home activities
  add('dates 🫘', bowl(fruit(48, 30, -60) + fruit(25, 45, 31) + fruit(70, 43, -41) + fruit(48, 50, 77)));
  add('texture 🧺', group('rotate(-28 34 40)', box(22, 12, 26, 56, 9, gold) + dot(29, 23, 3, honey) + dot(40, 30, 4, honey))
    + group('rotate(25 68 42)', box(65, 27, 7, 42, 3, honey) + oval(68, 20, 10, 15, sand))
    + path('M11 44L19 82Q20 88 29 88H72Q80 88 81 82L89 44Z', sand)
    + line('M17 60H83M21 74H79M32 49L36 85M50 49V85M68 49L64 85', honey, 4)
    + box(7, 40, 86, 11, 5, '#ffd184') + path('M26 51Q32 24 50 34L62 49L54 78L28 73L34 50Z', teal)
    + line('M32 64L54 68', cream, 4));
  add('pour', path('M52 54L57 90H84L90 54Z', '#dcf3fa') + paint('M56 69Q65 72 85 67L83 88H59Z', '#3daada')
    + line('M45 37Q73 39 72 72', '#3daada', 6) + dot(82, 43, 3.6, blue)
    + path('M10 36L34 8L60 33L33 64Z', teal)
    + line('M18 38L34 55M36 13L54 30', '#8ddfc7', 4) + line('M30 66L62 30', ink, 4));
  add('camel 🐪', path('M11 56Q1 59 6 73M13 54Q13 40 26 39C36 38 33 21 44 22C56 22 53 40 63 38Q67 38 67 24Q66 14 72 12L70 6L78 11Q86 11 87 17L96 22Q98 30 89 30L80 29Q82 51 71 60L75 86L65 86L57 63H32L27 86H16L20 64Q12 60 13 54Z', '#eab26a', cocoa)
    + path('M27 64L34 65L38 82H31ZM54 64H58L60 71L53 84H45Z', honey, cocoa, 2.3)
    + dot(81, 18, 2.2) + line('M86 25Q91 26 93 24M22 55Q39 61 54 56', cocoa, 2.3)
    + paint('M28 46Q44 49 58 44L57 36L52 34L31 35Z', teal) + line('M30 42Q46 45 57 40', cream, 2.5));
  add('scarf 🧣', line('M14 77L12 88M22 78L20 89M30 79L28 90M69 64L74 75M76 61L82 71M83 58L89 67', cocoa, 3)
    + path('M8 78C8 39 33 64 38 23C43 9 68 12 75 28L86 57L64 68Q60 36 43 52Q34 61 34 82Z', red)
    + path('M59 17C46 6 18 16 25 39Q32 59 66 43Q80 37 74 24Q67 11 59 17Z', '#ff8c52')
    + line('M32 26Q49 37 67 25M14 68L32 72M66 57L79 51', '#ffdd95', 5));
  add('bag 🎒', path('M37 23V12C38 2 63 2 63 12V23', clear, cocoa, 6)
    + box(10, 51, 80, 35, 9, teal) + box(17, 17, 66, 74, 19, blue)
    + path('M25 49V39Q25 24 43 24H57Q74 24 75 39V49', clear, '#b7eafa', 3)
    + line('M74 41V51', gold, 5) + box(26, 54, 48, 29, 8, red) + line('M28 65H72', ink)
    + box(36, 65, 6, 10, 2, gold, ink, 2) + box(39, 30, 21, 12, 4, cream, ink, 2));
  add('bubbles 🫧', globe(29, 38, 22) + globe(69, 21, 12) + globe(23, 79, 9)
    + line('M62 60L84 91', ink, 11) + line('M62 60L84 91', red, 6)
    + oval(57, 55, 18, 18, white, ink, 10) + oval(57, 55, 18, 18, '#d4f5f9', gold, 5)
    + line('M47 52Q48 47 54 45', white, 4));
  add('colour 🔍', line('M61 60L87 87', ink, 16) + line('M61 60L87 87', '#ed7c36', 10)
    + oval(40, 39, 31, 31, teal) + oval(40, 39, 24, 24, white, ink, 2)
    + dot(40, 29, 9, gold) + dot(29, 46, 9, blue) + dot(50, 46, 9, red));
  add('draw 🖍', crayon(26, 54, -16, blue) + crayon(50, 44, 0, gold) + crayon(74, 54, 16, red));
  add('road', path('M4 96C4 33 64 55 50 4H79Q92 55 63 66Q40 81 41 96Z', '#657281', clear)
    + line('M23 88Q26 79 33 74M61 46L64 37M66 23L65 11', cream, 4)
    + group('translate(11 15) scale(.81)', car));
  add('🚗', car);

  // Routines and My day
  add('🌅 ☀', sun);
  add('⭐ 🌟', star);
  add('🧼', soap);
  add('🛁', line('M23 84L19 92M76 84L80 92M16 53V25Q16 9 30 14Q37 16 36 24', ink, 6)
    + path('M9 54Q11 86 30 86H68Q87 86 91 54Z', '#a7dbed')
    + globe(72, 24, 10) + globe(48, 42, 12) + globe(69, 47, 9) + globe(29, 45, 7)
    + box(5, 48, 90, 11, 5, white) + line('M21 66Q24 76 32 76', white, 4));
  add('🚿', line('M19 89V23Q30 1 48 20L54 26', ink, 10) + line('M19 89V23Q30 1 48 20L54 26', '#9cb5bf', 5)
    + path('M43 50Q32 28 51 20Q65 14 75 31Z', '#a7dbed')
    + line('M40 51L78 29', ink, 5) + line('M47 57L51 66M57 76L61 85M58 51L63 60M69 70L73 79M70 46L75 55M81 64L85 72', blue, 5));
  add('🍳', oval(50, 56, 44, 32, sky) + oval(50, 56, 38, 26, white, '#447a99', 2)
    + path('M16 51C12 35 29 11 49 29C67 22 80 38 71 49Q98 64 73 77Q62 81 51 74Q20 82 25 64Z', cream, '#c29158')
    + oval(45, 49, 17, 16, gold, '#d3891c') + line('M36 45L41 41', '#ffe8a3', 4));
  add('🍎', apple);
  add('👟', path('M11 41Q12 35 16 35Q31 48 43 28L52 25Q58 46 85 55Q95 59 94 72L9 73Z', blue)
    + path('M9 65Q48 70 93 64L94 74Q65 81 8 76Z', white) + line('M39 45L53 37M48 53L60 45M59 58L69 52', cream, 4)
    + path('M12 48L32 58L28 65L10 60Z', gold));
  add('🚌', box(6, 22, 88, 50, 10, gold) + line('M9 57H91', honey, 4)
    + [13,31,49,69].map((x, n) => box(x, 30, n === 3 ? 17 : 13, n === 3 ? 28 : 18, 3, '#c2ebf4', ink, 2)).join('')
    + box(86, 59, 8, 6, 2, white, ink, 2) + wheel(24) + wheel(71));
  add('✏', box(11, 11, 56, 79, 5, cream) + line('M22 29H55M22 43H55M22 57H40M22 71H32', '#85a8bd', 4)
    + group('translate(65 54) rotate(35)', box(-9, -39, 18, 61, 3, gold)
      + box(-9, -39, 18, 13, 3, red) + path('M-9 22L0 39L9 22Z', sand) + paint('M-4 31H4L0 39Z', ink)));
  add('🩳', path('M20 21H80L91 77L58 83L50 51L42 83L9 77Z', '#599ed2')
    + box(19, 13, 62, 15, 4, blue) + line('M17 68L41 73M60 73L85 68M49 28L44 41M51 28L56 41', white, 4)
    + group('translate(16 28) scale(.30)', star));
  add('📖', path('M7 26L50 31L93 26V81L50 87L7 81Z', teal)
    + path('M12 18Q32 12 50 25Q68 12 88 18V71Q68 66 50 78Q32 66 12 71Z', cream)
    + line('M50 26V76', '#a77b4b') + line('M59 35Q67 29 80 30M59 47Q67 41 80 42M59 59Q67 53 80 54', '#aa8862', 3)
    + group('translate(16 27) scale(.30)', star) + line('M21 59L39 62', '#aa8862', 3));
  add('🌙', path('M51 8A41 41 0 1 0 91 65C51 74 30 36 51 8Z', gold, '#a06327')
    + line('M24 32Q13 55 30 69', '#ffe6a3', 5) + group('translate(55 8) scale(.33)', star)
    + group('translate(72 42) scale(.16)', star));
  add('🧹', line('M43 58L78 9', ink, 11) + line('M43 58L78 9', honey, 6)
    + path('M37 44Q31 58 7 63L52 93Q53 72 62 61Z', gold) + line('M36 47L60 63', red, 6)
    + line('M19 70L34 60M30 78L42 65M41 85L48 71', '#ae611c', 3));
  add('💊', box(22, 20, 56, 71, 12, '#b26630', cocoa)
    + box(22, 35, 56, 40, 1, '#fffdf1', cocoa) + box(19, 8, 62, 18, 4, '#f2f6fa')
    + line('M30 13V20M40 13V20M50 13V20M60 13V20M70 13V20', '#8ca3b0')
    + line('M50 44V66M39 55H61', teal, 8));
  add('🏠', path('M16 44V89H85V44L50 19Z', cream) + path('M5 45L50 8L95 45L87 53L50 23L13 53Z', red)
    + path('M27 88V65A11 11 0 0 1 49 65V88Z', teal) + dot(43, 72, 2.5, gold)
    + box(59, 55, 17, 19, 2, sky) + line('M67 56V73M60 64H75', white, 2));
  add('🏥', box(9, 36, 82, 51, 3, sky) + box(28, 10, 44, 77, 4, white)
    + line('M50 20V42M39 31H61', teal, 8) + box(38, 60, 24, 27, 1, '#95d4ec')
    + line('M50 61V86M16 51H21M16 62H21M79 51H84M79 62H84', ink, 3));
  add('📄', path('M21 7H61L81 27V93H21Z', white) + path('M61 7V28H81Z', sky)
    + line('M34 42H66M34 55H66M34 68H56', blue, 4));
  add('🛏', path('M9 23H19V59H83V40H92V86H84V75H18V86H9Z', honey)
    + box(18, 37, 64, 20, 9, cream) + box(19, 30, 28, 16, 7, '#addde6')
    + path('M41 36Q78 32 83 43V65L42 64Z', blue) + line('M52 40V60', sky, 5)
    + group('translate(59 39) scale(.21)', star));
  add('🛒', line('M6 12H17L31 65Q31 71 37 71H82', ink, 6)
    + path('M23 31H92L83 61H30Z', sky) + line('M28 45H87M40 32L43 60M57 32V60M73 32L70 60', blue)
    + line('M6 12H16', red, 8) + oval(39, 84, 7, 7, teal) + oval(77, 84, 7, 7, teal));
  add('🛋', box(12, 19, 76, 50, 17, teal) + box(18, 43, 64, 23, 8, '#72c5af')
    + line('M21 75V85M78 75V85', cocoa, 8)
    + path('M10 72L5 49Q5 35 17 39Q23 39 25 61H75Q76 36 88 39Q99 39 90 72Q89 79 80 79H20Q11 79 10 72Z', teal)
    + group('rotate(14 62 37)', box(49, 26, 27, 25, 5, gold)));
  add('💬 🗣', path('M12 22C21 2 85 5 92 32Q101 76 46 75L15 91L20 70Q-2 59 12 22Z', blue)
    + [29,50,71].map(x => dot(x, 43, 5.5, white)).join(''));

  // Food and drink
  add('🥤', line('M51 32L61 11L76 8', teal, 7)
    + path('M18 33L27 90H73L82 33Z', red) + path('M22 54H78L75 72H25Z', cream, clear)
    + box(13, 26, 74, 12, 5, '#f6e8c6') + dot(50, 62, 9, gold));
  add('🥛', path('M21 19L28 86Q49 96 72 86L79 19Z', '#d5ecf5')
    + paint('M26 35L31 84Q49 91 69 84L74 35Z', '#fff4d9')
    + oval(50, 36, 24, 5, '#fffdf6', '#dfc795', 1.8)
    + oval(50, 19, 29, 7, clear) + line('M33 47L35 70', white, 4));
  add('🧃', path('M24 31L36 19H76V83L64 92H24Z', gold)
    + path('M64 31L76 19V83L64 92Z', '#f19b2d') + line('M25 31H63', ink)
    + line('M49 25V10L33 6', teal, 6)
    + oval(44, 62, 15, 15, '#f28624', cream, 3) + path('M44 49Q45 38 57 41Q55 49 44 49Z', leaf, '#527333', 1.8));
  add('🍚', bowl(path('M11 53Q10 40 22 39Q22 26 36 27Q41 14 58 23Q69 20 72 33Q84 32 87 53Q56 68 11 53Z', '#fffdf7')
    + line('M22 47L27 45M34 35L38 38M52 31L57 32M68 42L74 46M44 50L49 48', '#c5b897', 3), blue));
  add('🍞', path('M26 42Q9 24 29 15Q56 2 84 18Q102 27 85 45V76L72 86H26Z', honey)
    + path('M15 52Q-2 35 15 25Q42 11 73 26Q89 35 72 52V86H15Z', sand)
    + paint('M22 48Q1 28 40 27Q81 27 65 48V78H22Z', cream)
    + dot(31, 42, 3, '#e7c688') + dot(54, 54, 4, '#e7c688') + dot(35, 68, 2, '#e7c688'));
  add('🍗', path('M54 57L74 76C85 72 95 82 84 88Q80 99 71 89Q66 84 68 81L46 65Z', cream)
    + path('M61 70C47 66 7 64 8 39Q6 12 31 9Q64 4 68 53Q82 67 61 70Z', '#c36d32', cocoa)
    + line('M17 36Q15 21 33 18', '#ffc278', 5) + line('M35 54Q52 54 60 62', cocoa, 3)
    + dot(48, 39, 2.2, cocoa) + dot(39, 36, 2, cocoa));
  add('🍌', path('M8 64Q5 57 12 57C47 59 76 36 76 19L72 10L81 8L84 19C100 68 39 106 8 64Z', gold, cocoa)
    + line('M20 65Q58 70 78 34', '#ffec91', 6) + line('M25 78Q52 89 78 57', '#cd8016', 3)
    + line('M8 59L11 63M73 10L80 8', cocoa, 5));
  add('🥣', spoon + bowl(oval(49, 51, 35, 9, '#fffbef', '#c5b897', 1.6)
    + dot(43, 49, 5, '#c34545') + dot(57, 51, 5, plum) + dot(31, 53, 4, plum), blue));
  add('🍪', path('M63 13Q57 26 70 29Q71 43 88 43C95 72 75 91 47 91Q9 86 9 50Q14 5 63 13Z', '#efb962', cocoa)
    + line('M18 42Q21 25 40 21', '#ffe49e', 4)
    + [[32,38],[51,27],[72,57],[43,55],[24,64],[54,75]].map(([x,y])=>dot(x,y,5.3,cocoa)).join(''));
  add('🍝', bowl(path('M12 52C12 21 80 11 87 51Z', gold, honey, 3)
    + line('M17 53Q24 30 54 27M34 51Q41 37 65 33M51 56Q67 40 78 45', honey, 4)
    + line('M23 54Q30 38 45 38M62 55Q72 48 82 51', '#ffec9a', 3)
    + path('M27 38Q42 10 70 27L73 40Q52 30 47 44Q34 34 27 38Z', red, '#ac3e24')
    + path('M54 27Q47 11 34 15Q38 27 54 27Q69 22 67 10Q57 9 54 27Z', leaf, '#466e43', 2), '#db6652'));
  add('🥚', path('M19 59C19 37 36 8 50 8C66 8 82 40 82 59C82 103 19 103 19 59Z', '#efbe8e', cocoa)
    + line('M29 53Q31 37 42 26', cream, 6) + line('M53 83Q72 80 74 62', '#c38651', 4));
  add('🍲', steam + bowl(oval(49, 51, 37, 9, '#ed9c37', honey)
    + dot(31, 51, 5, '#70a14e') + dot(47, 48, 5, red) + dot(64, 53, 5, gold), red));

  // Play and choices
  add('🧸', oval(25, 21, 13, 13, honey) + oval(74, 21, 13, 13, honey)
    + dot(25, 21, 7, sand) + dot(74, 21, 7, sand) + oval(49, 64, 28, 26, honey)
    + oval(49, 71, 17, 17, sand, clear)
    + group('rotate(30 23 62)', oval(23, 62, 11, 18, honey)) + group('rotate(-30 76 62)', oval(76, 62, 11, 18, honey))
    + [28,72].map(x=>oval(x, 79, 13, 14, honey) + dot(x, 80, 8, sand)).join('')
    + oval(50, 34, 29, 25, '#de9652') + dot(38, 30, 3.4) + dot(62, 30, 3.4)
    + oval(50, 43, 15, 11, cream, clear) + oval(50, 39, 6, 4, cocoa, clear)
    + line('M50 42V46M44 46Q50 51 56 46', cocoa, 2.2)
    + path('M50 60L34 55V68L50 63L66 68V55Z', teal, ink, 2));
  add('🌳', oval(50, 87, 40, 6, '#bcd9a4', clear)
    + path('M27 65Q2 63 10 39Q12 28 24 27C30 4 60 0 70 22Q90 19 89 40Q99 67 72 69Z', leaf, '#396948')
    + path('M40 89L45 62L28 44L47 53L50 31L55 54L74 39L56 64L62 89Z', honey, cocoa, 2)
    + line('M20 42Q22 35 32 34M35 24Q41 15 53 16', '#c6e283', 4));
  add('🛝', line('M13 83V26Q14 15 23 15H41M35 83V28M13 68H35M13 51H35M13 35H35', ink, 6)
    + line('M13 83V26Q14 15 23 15H41M35 83V28M13 68H35M13 51H35M13 35H35', blue, 3)
    + path('M28 32V17H44C66 17 57 70 91 70L93 84C50 90 53 33 39 32Z', gold)
    + line('M34 22C60 16 54 77 87 76', '#ffe5aa', 3));
  const screen = (x,y,w,h) => box(x,y,w,h,5,sky,clear)
    + dot(x+w*.68,y+h*.29,w*.12,gold)
    + paint(`M${x} ${y+h*.77}l${w*.41} ${-h*.32}l${w*.25} ${h*.28}l${w*.19} ${-h*.16}L${x+w} ${y+h*.77}v${h*.23}h${-w}Z`, teal);
  add('📺', line('M33 72L23 85M67 72L77 85', ink, 6)
    + box(6, 17, 88, 57, 7, '#53677a') + screen(12,23,76,43) + dot(84, 70, 1.8, white));
  add('📱', group('rotate(7 50 50)', box(17, 8, 66, 84, 9, blue)
    + box(21, 12, 58, 76, 7, ink) + screen(24,17,52,60) + dot(50, 82.5, 3, white)));
  add('🎵', path('M30 69V22L82 9V67H74V35L38 44V76Z', teal)
    + group('rotate(-17 23 78)', oval(23, 78, 15, 11, blue)) + group('rotate(-17 67 67)', oval(67, 67, 15, 11, blue))
    + line('M38 28L73 19', '#8edeca', 3));
  add('⚽', oval(50, 50, 42, 42, white)
    + path('M50 33L67 45L60 64H40L33 45ZM34 11L50 20L66 11Q50 4 34 11ZM8 43L19 34L15 25Q9 33 8 43ZM92 43L81 34L85 25Q91 33 92 43ZM10 59L25 66L28 83Q14 74 10 59ZM90 59L75 66L72 83Q86 74 90 59ZM36 89L50 79L64 89Q51 95 36 89Z', '#304d69')
    + line('M50 20V33M18 34L33 45M82 34L67 45M26 67L40 62M74 67L60 62M50 80V64', ink, 2.5));
  add('🏊', line('M15 72V25Q15 10 30 15Q33 16 34 24M49 70V25Q49 11 63 15Q68 16 68 24M15 33H49M15 48H49', '#567080', 5)
    + path('M5 63Q15 74 26 63Q38 74 50 63Q60 74 72 63Q84 74 95 63V84Q75 91 50 84Q28 92 5 84Z', '#50b3d3', '#176697')
    + line('M12 75Q20 81 28 75Q38 81 46 75M63 75Q70 81 78 75', white, 3));
  add('❤', heart(red));
  add('💙', heart(blue));
  add('⏳', path('M24 18Q22 37 44 50Q22 63 24 82H76Q78 63 56 50Q77 37 76 18Z', '#d0edf4')
    + paint('M31 30Q50 63 69 30ZM31 78L50 62L69 78Z', gold)
    + box(17, 9, 66, 11, 4, honey) + box(17, 80, 66, 11, 4, honey));
  add('🔁', line('M16 46Q14 27 33 27H81M63 10L82 27L63 44M84 54Q86 73 67 73H19M37 90L18 73L37 56', blue, 10));
  add('❓', line('M25 33C26 1 80 4 76 36Q75 46 60 53Q50 58 50 65', blue, 14) + dot(50, 85, 8, blue));
  // Gestures. Always show the word beside the picture.
  const skin = '#eba163', light = '#ffc17c', hair = '#382720';
  const pair = side => side + group('translate(100 0) scale(-1 1)', side);
  const hand = path('M28 84Q26 73 18 65L6 46C2 37 12 33 19 40L26 48V21C26 13 36 12 37 20V39V12C38 4 48 5 49 12V38V15C49 8 60 8 60 16V41V25C62 18 71 19 71 26L70 53Q70 70 61 81V86Z', light, cocoa)
    + line('M26 48Q41 49 40 64M42 45L56 45', '#bd6e40', 2.7)
    + box(24, 77, 42, 15, 4, blue) + dot(57, 84, 2.8, cream);
  add('👋', group('translate(13 0) rotate(-13 40 50)', hand)
    + line('M13 12Q8 15 6 23M92 48Q96 59 91 67M10 64Q11 72 19 77', blue, 4));
  add('🙋', group('translate(0 13) scale(.83)', hand)
    + line('M59 24H91L78 11M91 24L78 37', teal, 7)
    + line('M68 60Q70 67 65 74M78 57Q82 70 72 80', blue, 3));
  add('🤲', pair(path('M25 82Q12 72 11 59L5 35C4 29 9 27 13 31L9 23C8 17 14 15 17 20L16 14C16 8 22 8 25 13L28 20Q30 11 36 20L45 40C52 58 50 70 42 79Z', light, cocoa)
    + line('M13 31L23 49M17 20L30 45M28 20L36 39', '#bd6e40')
    + path('M31 68L23 50Q18 40 26 41L43 56Q51 66 44 75', skin, cocoa)
    + path('M17 82L44 72L49 87L23 94Z', teal)));
  add('🙏', pair(path('M12 79L25 59L38 17Q43 5 49 15V56Q49 70 32 86Z', light, cocoa)
    + line('M33 64L40 51L45 33', '#bd6e40', 3)
    + path('M5 80L19 60L39 78L29 94Z', blue)));
  add('👍', path('M25 45Q40 34 46 13Q47 4 56 8Q66 14 57 36H81C95 36 94 48 86 49Q95 57 85 63Q90 69 81 76Q84 86 72 87H46Q33 86 24 80Z', light, cocoa)
    + line('M86 49H74M85 63H72M81 76H69M55 36Q55 45 45 50', '#ae5f33')
    + box(6, 39, 24, 49, 5, teal) + dot(18, 77, 4, white));
  const head = oval(15, 55, 10, 11, skin, cocoa) + oval(85, 55, 10, 11, skin, cocoa)
    + oval(50, 50, 35, 37, light, cocoa)
    + path('M14 51Q2 25 21 18L17 15Q28 6 44 9Q58 2 70 8Q77 11 79 18Q95 26 86 51L78 43Q76 29 68 27Q46 39 36 33L41 28Q23 33 21 41Z', hair, hair)
    + line('M29 20Q37 15 48 16', cocoa, 4);
  add('😔', head + pair(line('M27 56Q34 60 41 56M28 47Q35 47 40 42', hair, 3.8))
    + line('M42 72Q50 66 58 72', cocoa, 3.7) + group('translate(64 65) scale(.33)', heart(red)));
  add('🤷', group('translate(3 13) scale(.76)', head
    + dot(34, 54, 4, hair) + dot(66, 54, 4, hair)
    + line('M26 44L39 47M60 42Q68 37 73 43M43 72L57 68', hair, 4))
    + group('translate(59 0) scale(.39)', art['❓'])
    + pair(path('M10 85L5 77Q4 72 10 73L25 78L32 74Q37 72 39 77L25 89L17 90Z', skin, cocoa)));
  add('🤒', head + pair(dot(30, 64, 7, '#eb8061') + line('M27 55Q34 59 41 55M29 46L39 43', hair, 3.7))
    + line('M43 71Q51 66 59 71', cocoa, 3.8)
    + group('rotate(21 54 70)', box(52, 65, 35, 9, 4, white) + line('M63 69H82', red, 3.4) + oval(88, 69.5, 7, 7, red)));
  add('🥵', oval(50, 38, 22, 22, gold, '#cf6722')
    + line('M50 4V9M23 13L29 18M77 13L71 18M13 38H20M80 38H87M22 61L28 55M78 61L72 55', '#e0861c', 5)
    + line('M35 34Q38 26 45 24', cream, 4)
    + line('M19 73Q26 67 34 73T50 73T66 73T82 73M19 87Q26 81 34 87T50 87T66 87T82 87', '#db5524', 5));
  add('🥶', [0,60,120,180,240,300].map(a => group(`rotate(${a} 50 50)`,
    line('M50 50V8M39 16L50 27L61 16', blue, 6))).join('') + oval(50, 50, 10, 10, sky, blue, 5));
  add('😮‍💨', path('M39 15H47V34L36 47H29L39 31ZM47 30L57 40L54 47L44 35Z', '#8bb0bd')
    + path('M34 36C23 29 6 54 7 76Q9 92 34 76Q40 72 39 53Q39 39 34 36ZM51 36C61 29 77 54 76 76Q74 92 51 76Q45 72 46 53Q46 39 51 36Z', '#ef9788', '#9c493b')
    + line('M35 45L25 58L24 65M25 58L19 59M49 45L59 58L60 65M59 58L65 59', '#ad4b40', 3.7)
    + line('M64 15H74Q82 15 82 9M65 25H94M71 35H80Q88 35 88 41', blue, 4));
  // One still picture for each activity prompt. Direction cues always point at a
  // pictured object, so the pictures stay the same in both reading directions.
  const place = (drawing, x, y, s) => group(`translate(${x} ${y}) scale(${s})`, drawing);
  const flip = drawing => group('translate(100 0) scale(-1 1)', drawing);
  const again = drawing => place(drawing, 10, 17, .8)
    + line('M18 33Q34 5 67 13L79 20M76 7L80 20L66 23', teal, 5);
  const arrow = (x, y, a = 0, size = 1) => group(`translate(${x} ${y}) rotate(${a}) scale(${size})`,
    line('M0 0V26M-9 17L0 26L9 17', blue, 5));
  const tray = box(5, 66, 90, 22, 8, '#f3d699', cocoa)
    + box(10, 70, 80, 13, 6, '#cf9b56', cocoa, 1.6);
  const cup = (x, y, c, upside = false, s = 1) => group(`translate(${x} ${y}) scale(${s}) rotate(${upside ? 180 : 0})`,
    path('M-18-19L-12 21H12L18-19Z', c) + line('M-11-11L-8 11', white, 2.3)
    + box(-20, -23, 40, 6, 3, c, ink, 2.5));
  add('cups-0', line('M6 76H94', '#b88755', 4)
    + cup(19, 59, blue, false, .7) + cup(50, 59, gold, false, .7) + cup(81, 59, red, false, .7));
  add('cups-1', cup(28, 62, blue, true) + cup(72, 62, gold, true)
    + line('M31 26Q50-7 69 26M57 24L70 27L72 13', teal, 4.5));
  // cups-2 and socks-1 have full painted pictures.
  add('cups-3', again(cup(28, 66, blue, true) + cup(72, 66, gold, true) + cup(50, 22, red, true)));

  const seated = (shirt, size, x) => place(
    path('M8 87Q9 56 21 50Q41 39 58 50Q69 53 71 88Z', shirt)
    + group('translate(3 0) scale(.73)', head + dot(34, 51, 3.7) + dot(66, 51, 3.7) + line('M42 65Q50 72 58 65', cocoa, 3.4)),
    x, 80 - size * 85, size);
  add('dates-0', seated(teal, .83, 1) + seated(gold, .65, 46)
    + box(6, 75, 88, 13, 4, sand, cocoa) + place(art.dates, 30, 44, .42));
  add('dates-1', place(bowl(''), 10, 23, .8) + fruit(49, 24, 30) + arrow(69, 27, 0, .92));
  add('dates-2', fruit(20, 48, 15) + fruit(50, 48, 15) + fruit(80, 48, 15)
    + line('M16 74L20 71V84M45 74C46 68 58 69 54 76L45 84H55M75 72Q84 68 84 74Q84 77 79 77Q86 77 85 82Q83 87 75 83', ink, 3.1));
  add('dates-3', again(art.dates));

  const basket = path('M10 56L18 88H82L90 56Z', sand, cocoa)
    + line('M15 68H85M18 79H82M32 60L35 86M50 60V86M68 60L65 86', honey, 3)
    + box(6, 49, 88, 11, 5, '#ffd184', cocoa);
  const sponge = box(10, 31, 80, 46, 12, '#d68c25', cocoa)
    + box(10, 23, 80, 42, 12, gold, cocoa)
    + [[20,39,3.1],[40,34,4],[34,53,5],[62,49,4],[72,32,3],[79,55,4]].map(([x,y,r])=>dot(x,y,r,'#cb7715')).join('');
  const point = group('translate(65 64) rotate(-26)',
    path('M-9 22Q-17 18-20 6L-26-4Q-27-14-18-9L-13-4V-34Q-12-42-3-36V-13Q2-20 7-13Q13-16 17-9Q26-10 26-1L24 13L18 22Z', light, cocoa)
    + line('M-3-13V-5M7-13V-4M17-9V-2', cocoa, 2.3) + box(-11, 21, 31, 13, 3, blue));
  add('texture-0', place(art.texture, 0, 15, .86) + arrow(89, 24, 0, .97));
  add('texture-1', place(art.texture, 0, 27, .72) + place(sponge, 49, -4, .52) + arrow(67, 64, 210, .91));
  add('texture-2', place(sponge, 0, 4, .83) + place(point, 18, 13, .87)
    + line('M37 35L32 30M45 32V24M52 37L57 31', teal, 3.2));
  add('texture-3', place(sponge, 12, 1, .56) + basket + arrow(77, 13, 8));

  add('pour-0', tray + cup(30, 56, teal, false, .91) + cup(70, 56, sky, false, .91));
  add('pour-1', art.pour);
  add('pour-2', flip(art.pour) + arrow(16, 21, 0, .91));
  add('pour-3', tray + paint('M17 75Q22 70 29 72T44 71Q56 77 43 79L21 80Q12 79 17 75', sky)
    + path('M39 72L49 40L85 46L77 80Z', teal)
    + line('M47 64L76 71M51 54L79 60', '#89e2ca', 3)
    + line('M25 27H76M33 19L24 27L33 35M68 19L77 27L68 35', blue, 4.2)
    + dot(29, 59, 5, '#58b9ef') + dot(18, 64, 3, sky));

  add('camel-0', art.camel);
  add('camel-1', path('M29 58Q5 51 14 23', clear, cocoa, 10) + line('M29 58Q5 51 14 23', sand, 6)
    + path('M26 58Q29 40 53 43L72 46L73 69L85 74Q89 80 70 81L62 64L55 66L58 81H48L44 67L38 67L30 81H18L26 64Z', sand, cocoa)
    + path('M51 37L50 16L64 25Q71 22 78 25L90 14L89 41Q86 56 70 57Q52 57 51 37Z', sand, cocoa)
    + dot(62, 37, 2.6) + dot(78, 37, 2.6) + dot(70, 43, 2.6, cocoa)
    + line('M55 44L44 42M55 48L46 51M85 44L95 42M84 48L94 51M68 26L68 30M74 26L74 29', cocoa, 2.3)
    + line('M21 87H29M47 87H55M73 87H82', teal, 3));
  add('camel-2', path('M32 6H68L94 32V68L68 94H32L6 68V32Z', '#c64f41', '#943628')
    + place(hand, 21, 14, .79));
  add('camel-3', again(art.camel));

  const palm = path('M9 79L23 65H52Q60 69 53 73H41L54 74L82 60Q91 58 89 66L62 85L41 87L23 94Z', light, cocoa)
    + path('M17 67L32 88L21 96L5 75Z', blue);
  const cloth = (x,y,s) => place(
    line('M11 58L13 74M19 58L21 73M28 57L30 71M70 49L66 62M79 51L75 65M89 55L85 68', cocoa, 4)
    + path('M6 31C35 37 38 7 69 12Q80 13 96 26L90 58C57 24 52 64 9 62Z', red)
    + line('M14 48C51 48 53 10 89 40', '#ffb269', 8)
    + line('M12 38Q35 37 47 23M65 19Q80 19 90 31', '#ffe3ac', 3), x, y, s);
  add('scarf-0', palm + cloth(7, 0, .58) + arrow(81, 45, 180, 1.2));
  add('scarf-1', palm + cloth(6, 11, .62) + arrow(83, 13, 0, 1.22));
  add('scarf-2', place(palm, 2, 40, .53) + flip(place(palm, 2, 40, .53))
    + cloth(23, 5, .54) + arrow(15, 58, 194) + arrow(78, 29, -12));
  add('scarf-3', flip(art['scarf-1']));

  const sock = (x,y,s,angle,c) => group(`translate(${x} ${y}) rotate(${angle}) scale(${s})`,
    path('M-10-23H10V8Q9 18-11 24Q-25 24-24 15Q-24 10-10 4Z', c)
    + line('M-8-18H8M-8-12H8', blue, 3)
    + paint('M-17 10L-12 23Q-29 20-17 10M1 8H9L8 1Q1 1 1 8Z', blue));
  const two = sock(38, 37, 1.2, 8, gold) + sock(80, 37, 1.2, 8, gold);
  add('socks-0', sock(44, 34, 1.05, -24, red) + sock(27, 55, .9, -32, gold)
    + sock(72, 45, 1.12, 37, teal) + sock(56, 69, 1.2, 60, gold));
  add('socks-2', two + dot(27, 78, 8, gold) + dot(71, 78, 8, gold)
    + line('M43 75H55M43 82H55', ink, 4));
  add('socks-3', place(two, 3, 4, .75) + basket + arrow(87, 11));

  const note = box(10, 9, 39, 50, 4, teal) + line('M17 11V57', '#076450', 3)
    + box(23, 20, 20, 11, 2, cream, ink, 2);
  const bottle = box(33, 9, 34, 20, 5, blue, ink, 4)
    + path('M34 29H66Q78 33 78 48V82Q78 91 68 91H32Q22 91 22 82V48Q22 33 34 29Z', sky, ink, 4)
    + box(22, 48, 56, 27, 2, teal, ink, 4) + place(star, 37, 49, .25);
  const lunch = box(8, 30, 84, 55, 8, gold, ink, 4) + box(6, 18, 88, 25, 9, red, ink, 4)
    + box(39, 34, 22, 17, 3, cream, ink, 4) + line('M20 66H36', cream, 5);
  add('bag-0', note + place(bottle, 51, 2, .55) + place(lunch, 24, 55, .49));
  add('bag-1', place(note, 13, 0, .65) + arrow(68, 6) + place(art.bag, 13, 28, .74));
  add('bag-2', place(art.bag, -4, 20, .76) + place(art['❓'], 56, 1, .42) + place(bottle, 58, 48, .47));
  add('bag-3', box(10, 7, 57, 81, 2, '#ad6438', cocoa) + box(16, 13, 45, 75, 2, sand, cocoa)
    + box(22, 20, 33, 28, 1, '#ffd695', honey, 2.3) + dot(50, 56, 3.8, cocoa)
    + line('M6 89H92', cocoa, 4) + place(art.bag, 43, 38, .58));

  const wind = line('M8 40Q25 40 31 34M8 48H38M8 56Q21 55 27 60', blue, 4);
  add('bubbles-0', globe(61, 43, 30) + line('M34 51L22 88', ink, 9)
    + line('M34 51L22 88', red, 5) + oval(38, 41, 10, 13, clear, gold, 4)
    + place(wind, 1, 10, .64));
  add('bubbles-1', globe(47, 32, 26) + arrow(82, 66, 180)
    + line('M56 75Q53 69 47 66M47 87Q34 82 35 65', '#69b8c9', 3));
  add('bubbles-2', place(art.bubbles, 1, 28, .71) + globe(40, 19, 10) + globe(79, 29, 12)
    + globe(81, 55, 8) + globe(14, 27, 6));
  // The pretend candles in this activity are fingers. No real flames.
  add('bubbles-3', place(wind, 1, -3, .93) + place(hand, 29, 21, .8)
    + line('M58 24Q54 17 58 11M68 20Q64 13 68 6M77 23Q73 16 77 10', '#7698ac', 2.8));

  const swatches = [red, gold, blue].map((c, n) => oval(20 + n * 30, 37, 13, 13, c)).join('');
  add('colour-0', swatches + arrow(20, 82, 180, .92));
  add('colour-1', place(apple, 1, 3, .47) + place(art['🚌'], 49, 5, .5)
    + place(art['⚽'], 4, 51, .43) + place(art.colour, 33, 27, .7));
  add('colour-2', oval(19, 32, 13, 13, red) + place(apple, 30, -2, .64)
    + place(point, 14, 32, .74));
  add('colour-3', swatches + arrow(80, 82, 180, .92));

  const paper = box(8, 15, 84, 71, 5, white, '#7892a0');
  const baseline = line('M17 73Q37 68 80 74', teal, 4);
  const square = line('M38 71V45H64V72', blue, 4);
  const roof = line('M29 48L50 28L72 48', red, 4);
  const pencil = (x,y,c,a) => group(`translate(${x} ${y}) rotate(${a}) scale(.67)`, crayon(0,0,0,c));
  add('draw-0', paper + baseline + pencil(83, 49, teal, -155));
  add('draw-1', paper + baseline + square + pencil(76, 25, blue, -147));
  add('draw-2', paper + baseline + square + roof + pencil(15, 32, red, 146)
    + pencil(83, 54, gold, -136));
  add('draw-3', paper + baseline + square + roof + line('M48 70V59H56V70', '#bd651f', 3)
    + dot(20, 28, 6, gold) + place(art['❓'], 62, 0, .38));

  add('road-0', [blue, red, teal, gold].map((c, n) => group(`translate(${6 + 17 * n} ${71 - 18 * n})`,
    path('M0 4L15-12H38L23 4Z', c, ink, 2.3) + path('M0 4H23V12H0Z', cream, ink, 2.3)
    + path('M23 4L38-12V-4L23 12Z', c, ink, 2.3))).join('') + arrow(82, 69, 137, .8));
  add('road-1', box(13, 42, 18, 43, 3, red) + box(69, 42, 18, 43, 3, blue)
    + box(6, 29, 88, 14, 3, gold)
    + line('M14 54H30M70 54H86M14 69H30M70 69H86', ink, 2.3)
    + arrow(51, 5, 0, .7));
  add('road-2', art['road-0'] + place(car, 10, 15, .78));
  add('road-3', place(art['🏠'], 0, 2, .47) + place(art['🛝'], 52, 1, .49)
    + place(car, 19, 42, .62) + place(art['❓'], 75, 50, .25));

  return key => {
    const picture = typeof key === 'string' && art[key.replace(/[\uFE0E\uFE0F]/g, '')];
    return picture ? `<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">${picture}</svg>` : '';
  };
})();
