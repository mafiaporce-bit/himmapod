/* Himmapod: less memory while nobody looks at the app. Android closes the apps that hold the most.
   After 40 seconds in the background, or at once when the phone asks (MainActivity.onTrimMemory → HimmaNative.onTrim), the page gives back what it can make again:
   the grains and the orb (WebGL), and the hand finder of "Sign language" (when its page is closed). Nothing of the person is touched. */
Object.assign(STR.en, { crOpen: 'The app was open.', crBack: 'The app was in the background.', crCalm: 'The app was in the background. This is normal: the phone needed the memory.' });
const Rest = {
  timer: 0, n: 0,
  now() { let hit = 0; for (const f of [() => grainSky.free(), () => orbSky.free(), () => typeof Sign !== 'undefined' && Sign.free()]) try { if (f()) hit++; } catch (e) { } this.n += hit; return hit; },
  watch() { clearTimeout(this.timer); this.timer = document.hidden ? setTimeout(() => { if (document.hidden) this.now(); }, 40000) : 0; },
};
document.addEventListener('visibilitychange', () => Rest.watch());
HimmaNative.onTrim = () => { if (document.hidden) Rest.now(); };
