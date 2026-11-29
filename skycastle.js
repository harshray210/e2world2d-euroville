/* E2 World 2D - Sky Castle & Zelda Dungeon Adventure
   Features:
   - Interactive smashable ceramic clay pots with rupee / heart drops
   - Zelda treasure chests with iconic Web Audio fanfare (Master Sword, Heart Container, Golden Triforce)
   - Stone floor pressure plate switch with the classic 8-tone Zelda puzzle solved chime
   - The Royal Sky Throne
   - Wise Sky King / Sage Rauru with Zelda-inspired dialogue
   - Audio synthesizer for authentic 16-bit retro Zelda sound effects
*/
window.E2ZeldaCastle = (() => {
  let audioCtx = null;
  function getAudioContext() {
    if (window.E2Audio) return window.E2Audio.ctx();
    try { if (window.E2Game && window.E2Game.S && !window.E2Game.S.sound) return null; } catch (e) {}
    if (!audioCtx) { const AudioCtx = window.AudioContext || window.webkitAudioContext; if (AudioCtx) audioCtx = new AudioCtx(); }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  // Web Audio Synthesizer for Zelda SFX
  const SFX = {
    // Classic Zelda 8-tone puzzle solved secret chime: G5, F#5, D#5, A4, G#4, E5, G#5, C6
    secret() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const notes = [784, 740, 622, 440, 415, 659, 831, 1047];
      const now = ctx.currentTime;
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const t = now + i * 0.12;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.22, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.25);
      });
    },

    // Classic Zelda treasure chest fanfare (da-da-da-DAAA! 🎺)
    fanfare() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const notes = [
        { f: 392, d: 0.18, t: 0.00 }, // G4
        { f: 440, d: 0.18, t: 0.18 }, // A4
        { f: 494, d: 0.18, t: 0.36 }, // B4
        { f: 587, d: 0.75, t: 0.54 }  // D5 (held triumphantly)
      ];
      const now = ctx.currentTime;
      notes.forEach(n => {
        // Double oscillator for rich brass harmonics
        [1, 2].forEach(h => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = h === 1 ? 'sawtooth' : 'triangle';
          const t = now + n.t;
          osc.frequency.setValueAtTime(n.f * (h === 2 ? 1 : 1), t);
          gain.gain.setValueAtTime(0.001, t);
          gain.gain.linearRampToValueAtTime(0.18 / h, t + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + n.d);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + n.d + 0.05);
        });
      });
    },

    // Ceramic pot shatter
    shatter() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      // White noise burst
      const bufSize = Math.floor(ctx.sampleRate * 0.18);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * 0.25;
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1400, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.19);

      // Pitch crackle
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.15);
      og.gain.setValueAtTime(0.15, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(og);
      og.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    },

    // Rupee crystal chime (B5 -> E6)
    rupee() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [988, 1319].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const t = now + idx * 0.08;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.2, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    },

    // Recovery heart chime
    heart() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [659, 784, 988, 1319].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const t = now + idx * 0.06;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    },

    // Heavy stone switch click
    switchClick() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(50, now + 0.1);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    }
  };

  // State
  const state = {
    smashedPots: new Set(),
    openedChests: new Set(),
    switchPressed: false,
    swordClaimed: false,
    rupeesCollected: 0
  };

  function saveState() {
    try {
      localStorage.setItem('e2w2d-skycastle-v1', JSON.stringify({
        smashedPots: Array.from(state.smashedPots),
        openedChests: Array.from(state.openedChests),
        switchPressed: state.switchPressed,
        swordClaimed: state.swordClaimed,
        rupeesCollected: state.rupeesCollected
      }));
    } catch (e) {}
  }
  function loadState() {
    try {
      const raw = localStorage.getItem('e2w2d-skycastle-v1');
      if (!raw) return;
      const d = JSON.parse(raw);
      if (!d) return;
      if (Array.isArray(d.smashedPots)) state.smashedPots = new Set(d.smashedPots);
      if (Array.isArray(d.openedChests)) state.openedChests = new Set(d.openedChests);
      if (typeof d.switchPressed === 'boolean') state.switchPressed = d.switchPressed;
      if (typeof d.swordClaimed === 'boolean') state.swordClaimed = d.swordClaimed;
      if (typeof d.rupeesCollected === 'number') state.rupeesCollected = d.rupeesCollected;
    } catch (e) {}
  }
  loadState();
  try { syncVisuals(); } catch (e) {}

  function addRupees(amount) {
    state.rupeesCollected += amount;
    try {
      const cur = parseInt(localStorage.getItem('e2w2d-sky-wallet') || '50', 10);
      localStorage.setItem('e2w2d-sky-wallet', (cur + amount).toString());
    } catch (e) {}
    saveState();
  }

  function interact(id, sp) {
    const G = window.E2Game;
    if (!G) return;

    // --- Smash Pots ---
    if (id.startsWith('zelda_pot_')) {
      if (state.smashedPots.has(id)) {
        if (G.banner) G.banner('Shattered Ceramic', 'The pot has already been smashed into pieces', 1400);
        return;
      }
      state.smashedPots.add(id);
      saveState();
      SFX.shatter();

      // Drops based on pot
      const drops = {
        zelda_pot_1: { t: 'rupee', amt: 5, label: 'Green Rupee', sub: '+5 Sky Rupees' },
        zelda_pot_2: { t: 'rupee', amt: 20, label: 'Blue Rupee', sub: '+20 Sky Rupees, lucky find!' },
        zelda_pot_3: { t: 'heart', amt: 1, label: 'Recovery Heart', sub: 'Your life energy is fully restored! (+💖)' },
        zelda_pot_4: { t: 'rupee', amt: 50, label: 'Huge Red Rupee', sub: '+50 Sky Rupees, mega jackpot!' },
        zelda_pot_5: { t: 'rupee', amt: 5, label: 'Green Rupee', sub: '+5 Sky Rupees' },
        zelda_pot_6: { t: 'heart', amt: 1, label: 'Recovery Heart', sub: 'Warm healing energy surges through you (+💖)' }
      };
      const drop = drops[id] || { t: 'rupee', amt: 5, label: 'Green Rupee', sub: '+5 Sky Rupees' };

      setTimeout(() => {
        if (drop.t === 'rupee') {
          SFX.rupee();
          addRupees(drop.amt);
        } else {
          SFX.heart();
        }
        if (G.banner) G.banner(drop.label + '!', drop.sub, 2600);
      }, 150);

      // Update spot label to already smashed
      sp.label = 'Inspect broken';
      syncVisuals();
      return;
    }

    // --- Master Sword Chest ---
    if (id === 'zelda_chest_sword') {
      if (state.openedChests.has(id)) {
        if (G.banner) G.banner('Ancient Chest', 'You already claimed the legendary Master Sword from here', 2000);
        return;
      }
      state.openedChests.add(id);
      state.swordClaimed = true;
      saveState();
      SFX.fanfare();
      if (G.grantItem) G.grantItem('sword');
      if (G.banner) G.banner('⚔️ You found the Master Sword!', "The blade of evil's bane &bull; Added to your inventory!", 4500);
      sp.label = 'Inspect empty';
      syncVisuals();
      return;
    }

    // --- Heart Container Chest ---
    if (id === 'zelda_chest_heart') {
      if (state.openedChests.has(id)) {
        if (G.banner) G.banner('Royal Chest', 'You already received the Heart Container from here', 2000);
        return;
      }
      state.openedChests.add(id);
      saveState();
      SFX.fanfare();
      setTimeout(() => SFX.heart(), 600);
      if (G.banner) G.banner('💖 You got a Heart Container!', 'Your maximum life energy increased!', 4500);
      sp.label = 'Inspect empty';
      syncVisuals();
      return;
    }

    // --- Golden Triforce Chest ---
    if (id === 'zelda_chest_triforce') {
      if (state.openedChests.has(id)) {
        if (G.banner) G.banner('Golden Sanctum Chest', 'The sacred golden relic has already been claimed', 2000);
        return;
      }
      if (!state.switchPressed) {
        SFX.switchClick();
        if (G.banner) G.banner('Sanctum Chest is Locked!', 'A magical seal guards the chest. Find the floor switch nearby!', 3200);
        return;
      }
      state.openedChests.add(id);
      saveState();
      SFX.fanfare();
      addRupees(100);
      if (G.grantItem) G.grantItem('triforce');
      if (G.banner) G.banner('🔺 You found the Golden E2 Triforce!', 'Power, Wisdom & Courage united &bull; +🪙100 Rupees!', 5000);
      sp.label = 'Inspect empty';
      syncVisuals();
      return;
    }

    // --- Floor Switch (Pressure Plate) ---
    if (id === 'zelda_switch') {
      if (state.switchPressed) {
        if (G.banner) G.banner('Stone Switch', 'The pressure switch is locked down in place', 1600);
        return;
      }
      state.switchPressed = true;
      saveState();
      SFX.switchClick();
      setTimeout(() => SFX.secret(), 180);
      if (G.banner) G.banner('Secret Unlocked! 🎶', 'The magical seal broken! The Golden Sanctum Chest is now unlocked!', 3800);
      sp.label = 'Inspect pressed';
      syncVisuals();
      return;
    }

    // --- The Sky Throne ---
    if (id === 'zelda_throne') {
      SFX.fanfare();
      if (G.banner) G.banner('👑 You sit upon the Sky Throne!', 'All hail the King of E2 World &bull; Ruler of the Sky Islands', 4000);
      return;
    }
  }

  // Auto-trigger pressure switch when walking directly over it
  function checkStepOnSwitch(px, py) {
    if (state.switchPressed) return;
    let sx = 240, sy = 360;
    try {
      const rooms = window.E2World && window.E2World.ROOMS;
      const room = rooms && rooms.skycastle;
      const items = room && room.items;
      if (Array.isArray(items)) {
        const sw = items.find(it => it && it.name === 'zeldaSwitch');
        if (sw && typeof sw.x === 'number' && typeof sw.y === 'number') { sx = sw.x; sy = sw.y; }
      }
    } catch (e) {}
    if (Math.hypot(px - sx, py - sy) < 18) {
      interact('zelda_switch', { label: '' });
    }
  }

  // Update visual props in room items to reflect open/smashed states
  function syncVisuals() {
    const G = window.E2Game;
    if (!G || !G.room || !G.room()) return;
    const rm = G.room();
    if (rm.id !== 'skycastle' || !rm.items) return;

    rm.items.forEach(it => {
      if (it.name === 'zeldaPot' && it._potId) {
        if (state.smashedPots.has(it._potId)) it.spr = window.E2Art ? E2Art.prop('zeldaPot', 1) : it.spr;
      }
      if (it.name === 'zeldaChest' && it._chestId) {
        if (state.openedChests.has(it._chestId)) it.spr = window.E2Art ? E2Art.prop('zeldaChest', 1) : it.spr;
      }
      if (it.name === 'zeldaSwitch') {
        if (state.switchPressed) it.spr = window.E2Art ? E2Art.prop('zeldaSwitch', 1) : it.spr;
      }
    });
  }

  return {
    SFX,
    state,
    interact,
    checkStepOnSwitch,
    syncVisuals
  };
})();
