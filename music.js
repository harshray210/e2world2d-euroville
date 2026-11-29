'use strict';
/* E2 World 2D music: an original Nintendo style (NES) chiptune soundtrack,
   composed and rendered in house Nov 16 2026 (Dave asked for the Nintendo
   style). Pulse wave lead and arps, triangle bass, noise drums. Five loops,
   one per corner of the island:
     title screen        nes-title
     the island (town)   nes-town
     Chateau, La Oficina nes-inn   (any interior)
     beach and lake      nes-water
     cars, train, boats  nes-ride  (boats keep the water track)
     the Arcade          nes-arcade
     at Raj's Burritos   nes-raj (Mexican style)
   Entering the game plays Dave's Nintendo style Find Your Island once
   (music/findisland-nes.mp3), and about four minutes in G Love comes
   on the mic (music/glove-line.mp3) and hands over to a downtempo song.
   (The earlier CC0 RPG chiptune MP3s are still in music/ if Dave wants them
   back; it is a one-line swap in TRACKS below.)
   It drives the game's own #music element, so the sound button, the saved
   sound setting and the piano ducking in game.js all keep working exactly
   as Claude built them; this layer only chooses WHAT is playing and fades
   between tracks as you move around. */
(function () {
  const TRACKS = {
    title: 'music/nes-title.mp3',
    town: 'music/nes-town.mp3',
    pavane: 'music/nes-inn.mp3',
    fountain: 'music/nes-water.mp3',
    airship: 'music/nes-ride.mp3',
    arcade: 'music/nes-arcade.mp3',
    raj: 'music/nes-raj.mp3',
    rtown: 'music/rpgchip03_town.mp3',
    rpavane: 'music/rpgchip05_pavane.mp3',
    rfountain: 'music/rpgchip10_fountain_of_the_fairies.mp3',
    rairship: 'music/rpgchip11_airship.mp3',
    findisle: 'music/findisland-nes.mp3',
    pixelland: 'music/pixelland.mp3',
    ittybitty: 'music/ittybitty8bit.mp3',
    bitquest: 'music/bitquest.mp3',
    glove: 'music/glove-line.mp3',
    island: '../findyourisland.mp3',
    chillclub: 'https://e2.life/radio/find-your-island-chill-club.mp3',
    flyfree: 'https://e2.life/radio/fly-free.mp3',
    gotta: 'https://e2.life/radio/gotta-believe.mp3',
    happy: 'https://e2.life/radio/happy-to-be-alive.mp3',
    strive: 'https://e2.life/radio/strive.mp3',
    justdance: 'https://e2.life/radio/just-dance-sola-baila.mp3',
    liftme: 'https://e2.life/radio/lift-me-higher.mp3',
    leadme: 'https://e2.life/radio/lead-me-lord.mp3',
    ohmylord: 'https://e2.life/radio/oh-my-lord.mp3',
    makemusic: 'https://e2.life/radio/make-music-yours.mp3',
    'st-ragga': 'https://stream.epik.com/proxy/raggakingradio?mp=/stream',
    'st-kexp': 'https://kexp.streamguys1.com/kexp160.aac',
    'st-breeze': 'https://breezeeasyhigh.stream.publicradio.org/breezeeasyhigh/mp3',
    'st-chill': 'https://streams.ilovemusic.de/iloveradio17.mp3',
    'st-groove': 'https://ice1.somafm.com/groovesalad-128-mp3',
    'st-defcon': 'https://ice1.somafm.com/defcon-128-mp3',
    'st-vapor': 'https://ice1.somafm.com/vaporwaves-128-mp3',
    'st-jazz': 'https://jazzhigh.stream.publicradio.org/jazzhigh/mp3',
    'st-classical': 'https://classicalhigh.stream.publicradio.org/classicalhigh/mp3'
  };
  const LIVE = { 'st-ragga': 1, 'st-kexp': 1, 'st-breeze': 1, 'st-chill': 1, 'st-groove': 1, 'st-defcon': 1, 'st-vapor': 1, 'st-jazz': 1, 'st-classical': 1 };
  /* The E2 Radio request crate: what G Love can play for the whole island. */
  window.E2Songs = [
    { key: 'island', title: 'Find Your Island', by: 'Dlaney', grp: 'E2 songs' },
    { key: 'chillclub', title: 'Find Your Island (Chill Club Mix)', by: 'Dlaney', grp: 'E2 songs' },
    { key: 'flyfree', title: 'Fly Free', by: 'Dlaney', grp: 'E2 songs' },
    { key: 'gotta', title: 'Gotta Believe', by: 'Dlaney', grp: 'E2 songs' },
    { key: 'happy', title: 'Happy to Be Alive', by: 'Dlaney', grp: 'E2 songs' },
    { key: 'strive', title: 'Strive', by: 'Dlaney', grp: 'E2 songs' },
    { key: 'justdance', title: 'Just Dance (Sola Baila)', by: 'Dlaney', grp: 'E2 songs' },
    { key: 'liftme', title: 'Lift Me Higher', by: 'Dlaney', grp: 'E2 songs' },
    { key: 'leadme', title: 'Lead Me Lord', by: 'Dlaney', grp: 'E2 songs' },
    { key: 'ohmylord', title: 'Oh My Lord', by: 'Dlaney', grp: 'E2 songs' },
    { key: 'makemusic', title: 'Make Music Yours', by: 'Dlaney', grp: 'E2 songs' },
    { key: 'findisle', title: 'Find Your Island (Nintendo Style)', by: 'Dlaney', grp: 'E2 songs' },
    { key: 'st-ragga', title: 'Ragga King Radio', by: 'Live radio, reggae (the Bob Marley sound)', grp: 'Live radio' },
    { key: 'st-kexp', title: 'KEXP 90.3 Seattle', by: 'Live radio', grp: 'Live radio' },
    { key: 'st-breeze', title: 'Breeze Easy', by: 'Live radio, easy listening', grp: 'Live radio' },
    { key: 'st-chill', title: 'iloveradio Chill', by: 'Live radio, chill', grp: 'Live radio' },
    { key: 'st-groove', title: 'Groove Salad (SomaFM)', by: 'Live radio, chill electronica', grp: 'Live radio' },
    { key: 'st-defcon', title: 'DEF CON Radio (SomaFM)', by: 'Live radio, electronic', grp: 'Live radio' },
    { key: 'st-vapor', title: 'Vaporwaves (SomaFM)', by: 'Live radio, electronic vaporwave', grp: 'Live radio' },
    { key: 'st-jazz', title: 'Jazz High', by: 'Live radio, jazz', grp: 'Live radio' },
    { key: 'st-classical', title: 'Classical High', by: 'Live radio, classical', grp: 'Live radio' },
    { key: 'town', title: 'Island Town', by: 'NES soundtrack', grp: 'Island soundtrack' },
    { key: 'pavane', title: 'The Inn Pavane', by: 'NES soundtrack', grp: 'Island soundtrack' },
    { key: 'fountain', title: 'Fountain of the Fairies', by: 'NES soundtrack', grp: 'Island soundtrack' },
    { key: 'airship', title: 'Airship Ride', by: 'NES soundtrack', grp: 'Island soundtrack' },
    { key: 'title', title: 'Title Theme', by: 'NES soundtrack', grp: 'Island soundtrack' },
    { key: 'arcade', title: 'Arcade Fever', by: 'NES soundtrack', grp: 'Island soundtrack' },
    { key: 'raj', title: "Raj's Mariachi", by: 'NES soundtrack', grp: 'Island soundtrack' },
    { key: 'pixelland', title: 'Pixelland', by: 'Kevin MacLeod', grp: '8-Bit Island' },
    { key: 'ittybitty', title: 'Itty Bitty 8 Bit', by: 'Kevin MacLeod', grp: '8-Bit Island' },
    { key: 'bitquest', title: 'Bit Quest', by: 'Kevin MacLeod', grp: '8-Bit Island' }
  ];
  /* Playlists (Dave's order, Nov 18 2026): G Love can start a whole list
     instead of one song. A playlist request rides the same radio override:
     E2RadioPlay('pl:<id>') plays the first key, and each time a track ends
     the next one starts. A live station key never ends, so Island Vibes
     parks on its reggae station tail. When the LAST song of a list ends,
     the playlist is over and the island goes back to its normal context
     soundtrack, exactly like a single song request ending. */
  window.E2Playlists = [
    { id: 'e2', name: 'E2 Music', keys: ['island', 'chillclub', 'flyfree', 'gotta', 'happy', 'strive', 'justdance', 'liftme', 'leadme', 'ohmylord', 'makemusic'] },
    { id: '8bit', name: '8-Bit Island', keys: ['pixelland', 'ittybitty', 'bitquest', 'title', 'town', 'pavane', 'fountain', 'airship'] },
    { id: 'island', name: 'Island Vibes', keys: ['island', 'chillclub', 'flyfree', 'st-ragga'] },
    { id: 'chill', name: 'Chill Electronica', keys: ['chillclub', 'st-groove'] },
    { id: 'electronic', name: 'Electronic', keys: ['st-defcon', 'st-vapor', 'st-groove'] }
  ];
  /* A radio request overrides the context music everywhere until the song
     ends, then the island goes back to its normal soundtrack. Requests
     arrive from net.js (rd in the presence) or straight from talk.js. */
  let radio = null, playlist = null, gloveNext = false, enteredAt = 0, lastRemoteAt = 0;
  function soundOff() { return !!(window.E2Game && window.E2Game.S && !window.E2Game.S.sound); }
  /* The island soundtrack (Dave, Nov 19 2026; rebuilt Nov 23 2026): Find Your Island
     (Nintendo style) plays first, then a rotation of long, non-vocal, chill 8-bit songs
     loops for as long as you play: the Kevin MacLeod trio (Pixelland, Itty Bitty 8 Bit,
     Bit Quest) interleaved with the in-house NES tracks. The old CC0 RPG chiptunes
     (rtown, rpavane, rfountain, rairship) left the rotation on Dave's call, Nov 23 2026:
     the second track sounded bad. About fifteen minutes per cycle. */
  const ROT = ['findisle', 'pixelland', 'town', 'ittybitty', 'pavane', 'bitquest', 'fountain', 'airship'];
  let rotI = 0, rotOn = false;
  function playSingle(key, from) {
    if (!TRACKS[key]) return;
    radio = { key, from: from || '', at: Date.now(), until: Date.now() + (LIVE[key] ? 3600000 : 240000) };
    el.loop = false;
    if (cur !== key) apply(key);
    else if (el.paused && !soundOff()) el.play().catch(() => {});
  }
  window.E2RadioStop = () => {
    radio = null; playlist = null; gloveNext = false;
    el.loop = !rotOn;
    const d = desired();
    if (d !== cur) apply(d);
    else if (el.paused) el.play().catch(() => {});
  };
  window.E2RadioPlay = (key, from) => {
    if (key === 'stop') { window.E2RadioStop(); return; }
    const isRemote = typeof from === 'string' && from.indexOf('remote:') === 0;
    if (isRemote && Date.now() - lastRemoteAt < 10000) return;
    if (typeof key === 'string' && key.slice(0, 3) === 'pl:') {
      const pl = (window.E2Playlists || []).find(p => p.id === key.slice(3));
      if (!pl || !pl.keys.length) return;
      if (isRemote) lastRemoteAt = Date.now();
      playlist = { id: pl.id, name: pl.name, keys: pl.keys.slice(), i: 0 };
      playSingle(pl.keys[0], from);
      return;
    }
    if (isRemote && TRACKS[key]) lastRemoteAt = Date.now();
    playlist = null;
    playSingle(key, from);
  };
  /* Prev / next song (Dave, Nov 22 2026; rotation-aware Nov 23 2026): while the
     island rotation is playing, the < > buttons beside Mute in the pause menu
     step the rotation itself. (Dave, Nov 23 2026: no music buttons on the main
     screen; controls stay in the menu.) While a radio
     request is playing they step through the whole song catalogue from
     whatever is playing now, as a radio override; when that song ends the
     island's own context music takes over again. */
  window.E2Skip = (dir) => {
    if (rotOn && !radio && !playlist) {   // the island rotation is playing: step the rotation itself, so Next always lands on the next game song
      rotI = (rotI + dir + ROT.length) % ROT.length;
      el.loop = false;
      apply(ROT[rotI]);
      return;
    }
    const list = window.E2Songs || [];
    if (!list.length) return;
    let i = list.findIndex(s => s.key === cur);
    if (i < 0) i = dir > 0 ? -1 : 0;
    const n = list[(i + dir + list.length) % list.length];
    if (n) window.E2RadioPlay(n.key, 'skip');
  };
  const WATER = [['lake', 2830, 860, 420], ['beach', 1600, 2240, 0], ['marina', 1740, 2360, 90]];
  const el = document.querySelector('#music');
  if (!el) return;
  el.loop = true;
  el.addEventListener('loadedmetadata', () => {
    if (radio && cur === radio.key && isFinite(el.duration) && el.duration > 5) radio.until = Date.now() + el.duration * 1000 + 1200;
  });
  el.addEventListener('ended', () => {
    if (rotOn && !radio && !playlist && cur === ROT[rotI]) { rotI = (rotI + 1) % ROT.length; el.loop = false; apply(ROT[rotI]); return; }
    if (playlist && radio && cur === radio.key) {
      if (playlist.i < playlist.keys.length - 1) {
        playlist.i += 1;
        const nk = playlist.keys[playlist.i];
        radio = { key: nk, from: radio.from, at: Date.now(), until: Date.now() + (LIVE[nk] ? 3600000 : 240000) };
        el.loop = false;
        apply(nk);
        return;
      }
      playlist = null;   // last track ended: fall through and hand the island back to its soundtrack
    }
    if (gloveNext && radio && cur === 'glove') {   // G Love's intro line just ended: he plays a downtempo song
      gloveNext = false;
      radio = { key: 'chillclub', from: 'G Love', at: Date.now(), until: Date.now() + 240000 };
      el.loop = false;
      apply('chillclub');
      return;
    }
    if (radio && cur === radio.key) radio.until = 0;
  });
  let cur = '', fadeTimer = 0, token = 0;

  function desired() {
    if (radio) {
      if (Date.now() < radio.until) return radio.key;
      radio = null; el.loop = !rotOn;   // the song ended: back to the island soundtrack
    }
    const G = window.E2Game, W = window.E2World;
    if (!G || !W) return 'title';
    if (document.body.classList.contains('titleOn')) return 'title';
    const P = G.P;
    if (rotOn) return ROT[rotI];   // the chill rotation is the soundtrack now, everywhere on the island
    const rm = G.room && G.room();
    if (rm) return rm.id === 'arcade' ? 'arcade' : 'pavane';
    if (Math.hypot(P.x - 2334, P.y - 1480) < 190) return 'raj';   // Raj's Burritos gets its Mexican song
    if (P.train) return 'airship';
    if (P.car) return P.car.boat ? 'fountain' : 'airship';
    for (const q of WATER) { if (Math.hypot(P.x - q[1], P.y - q[2]) < Math.max(q[3], 250)) return 'fountain'; }
    return 'town';
  }
  function fadeTo(vol, done) {
    clearInterval(fadeTimer);
    const step = (el.volume - vol) / 6;
    if (Math.abs(step) < 0.005) { el.volume = vol; if (done) done(); return; }
    fadeTimer = setInterval(() => {
      el.volume = Math.max(0, Math.min(1, el.volume - step));
      if ((step > 0 && el.volume <= vol) || (step < 0 && el.volume >= vol)) { clearInterval(fadeTimer); el.volume = vol; if (done) done(); }
    }, 45);
  }
  function apply(key) {
    const my = ++token;
    fadeTo(0, () => {
      if (my !== token) return;
      try { el.src = TRACKS[key]; el.load(); } catch (e) {}
      cur = key;
      if (soundOff()) return;
      el.play().then(() => { if (my === token) fadeTo(0.32); }).catch(() => {});
    });
  }
  function tick() {
    const G = window.E2Game;
    if (!G) return;
    if (G.piano && G.piano()) return;              // the piano owns the volume while you play it
    if (!G.S.sound) { if (!el.paused) el.pause(); return; }
    if (!document.body.classList.contains('titleOn') && !enteredAt) {   // just stepped onto the island: Find Your Island (Nintendo style) plays once
      enteredAt = Date.now();
      if (!radio && !playlist) { rotOn = true; rotI = 0; el.loop = false; apply('findisle'); }
    }
    if (radio && el.readyState < 2 && !el.paused && Date.now() - (radio.at || 0) > 7000 && !radio.retried) { radio.retried = true; try { el.load(); el.play().catch(() => {}); } catch (e) {} }
    const d = desired();
    if (d !== cur) { apply(d); return; }
    if (el.paused) el.play().then(() => fadeTo(0.32)).catch(() => {});   // title screen before the first tap lands here; retried until a gesture unlocks audio
  }
  setInterval(tick, 400);
  const unlock = () => { const G = window.E2Game; if (G && G.S.sound && el.paused && cur) { el.play().then(() => fadeTo(0.32)).catch(() => {}); } };
  addEventListener('pointerdown', unlock);
  addEventListener('keydown', unlock);
  window.E2MusicDbg = { track: () => cur, desired, el, radio: () => radio, playlist: () => (playlist ? playlist.id : null), rot: () => (rotOn ? ROT[rotI] : null) };
})();
