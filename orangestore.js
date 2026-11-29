/* E2 World 2D - The Orange Store (Main Street Flagship)
   Official Technology Store, 3D Animations, Cart, Animated Card Checkout & Invoice System
   Created for Harsh & E2 World Team.

   Cool Animations Included:
   - 3D Gyroscope Hover Tilt & Specular Light Glare Sheen on device hardware
   - Smooth 3D Flip Card Animation when toggling Front / Back views
   - Parabolic "Fly to Cart" Arc with elastic Cart Bag Bounce & Sparkle Particle Bursts
   - Holographic Rainbow Sheen on the Titanium Card
   - Concentric Electromagnetic NFC Pulse Waves during Contactless Card Tap
   - Celebratory Confetti Particle Explosion on Payment Approval
   - 3D Unrolling Tax Invoice Paper with Rubber Stamp Slam Animation & Sound
   - Interactive Watch Dial, Heart Rate ECG Pulse, Terminal & Drawing Canvas
*/

window.OrangeStore = (() => {
  let audioCtx = null;
  let startupChordPlayed = false;
  function getAudioContext() {
    if (window.E2Audio) return window.E2Audio.ctx();
    try { if (window.E2Game && window.E2Game.S && !window.E2Game.S.sound) return null; } catch (e) {}
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audioCtx = new AudioCtx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  // Web Audio Synthesizer
  const SFX = {
    applePay() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [
        { f: 1046.5, t: 0, d: 0.11, g: 0.24 },
        { f: 1318.5, t: 0.105, d: 0.38, g: 0.28 }
      ].forEach(n => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const st = now + n.t;
        osc.frequency.setValueAtTime(n.f, st);
        gain.gain.setValueAtTime(0.0001, st);
        gain.gain.linearRampToValueAtTime(n.g, st + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, st + n.d);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(st);
        osc.stop(st + n.d + 0.05);
      });
    },

    nfcBeep() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1760, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    },

    faceIdScan() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1100, now);
      osc.frequency.exponentialRampToValueAtTime(1750, now + 0.12);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    },

    macStartup() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const freqs = [92.5, 138.6, 185.0, 233.1, 277.2, 370.0, 466.2, 554.4];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx < 3 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((idx % 2 === 0 ? 3 : -3) * idx, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.05 / Math.sqrt(idx + 1), now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.6);
      });
    },

    cameraSnap() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.06);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    },

    keyClick() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.03);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.035);
    },

    spatialSweep() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(960, now + 0.45);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      if (panner) {
        panner.pan.setValueAtTime(-0.85, now);
        panner.pan.linearRampToValueAtTime(0.85, now + 0.55);
        osc.connect(gain);
        gain.connect(panner);
        panner.connect(ctx.destination);
      } else {
        osc.connect(gain);
        gain.connect(ctx.destination);
      }
      osc.start(now);
      osc.stop(now + 0.7);
    },

    cartAdd() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [
        { f: 587.33, t: 0, d: 0.08 },
        { f: 880.00, t: 0.07, d: 0.16 }
      ].forEach(n => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const st = now + n.t;
        osc.frequency.setValueAtTime(n.f, st);
        gain.gain.setValueAtTime(0.001, st);
        gain.gain.linearRampToValueAtTime(0.14, st + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, st + n.d);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(st);
        osc.stop(st + n.d + 0.02);
      });
    },

    stampThud() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.08);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    }
  };

  const PROD_IMAGES = {
    macbook_air: 'prod-macbook-air.png',
    ipad: 'prod-ipad.png',
    phone_mini: 'prod-phone-mini.png',
    macbook: 'prod-macbook.png',
    watch: 'prod-watch.png',
    airpods: 'prod-airpods.png',
    phone: 'prod-phone.png',
  };


  // Products Catalog with distinct categories and explicit icons
  const PRODUCTS = [
    {
      id: 'orangephone_promax',
      itemId: 'orangephone',
      category: 'phones',
      icon: '📱',
      image: PROD_IMAGES.phone,
      name: 'OrangePhone 18 Pro Max',
      tagline: 'Titanium. So strong. So light. So Pro.',
      headline: 'The Ultimate Orange Experience',
      usdPrice: 1199,
      coinPrice: 140,
      badge: 'NEW FLAGSHIP',
      hasBackView: true,
      colors: [
        { name: 'Desert Orange Titanium', hex: '#c2783d', borderHex: '#8e4d1f' },
        { name: 'Natural Titanium', hex: '#9ca3af', borderHex: '#6b7280' },
        { name: 'Black Titanium', hex: '#262626', borderHex: '#171717' },
        { name: 'White Titanium', hex: '#f8fafc', borderHex: '#cbd5e1' }
      ],
      storages: [
        { label: '256GB', usdMod: 0, coinMod: 0 },
        { label: '512GB', usdMod: 100, coinMod: 20 },
        { label: '1TB', usdMod: 200, coinMod: 40 }
      ],
      specs: [
        { k: 'Processor', v: 'A18 Pro Bionic with 16-Core Neural Engine' },
        { k: 'Display', v: '6.9" Super Retina XDR with Dynamic Slice (120Hz)' },
        { k: 'Camera', v: '48MP Fusion + 48MP Ultra-Wide + 5x Telephoto' },
        { k: 'Button', v: 'Action Button + Dedicated Camera Control Key' },
        { k: 'Build', v: 'Grade 5 Aerospace Titanium with Ceramic Shield' }
      ]
    },
    {
      id: 'orangewatch_ultra',
      itemId: 'orangewatch',
      category: 'watch',
      icon: '⌚',
      image: PROD_IMAGES.watch,
      name: 'OrangeWatch Ultra 3',
      tagline: 'Adventure awaits. Titanium built.',
      headline: 'The Toughest Watch on E2 Island.',
      usdPrice: 799,
      coinPrice: 110,
      badge: 'TITANIUM RUGGED',
      hasBackView: false,
      colors: [
        { name: 'Desert Titanium', hex: '#c2783d', borderHex: '#8e4d1f' },
        { name: 'Natural Titanium', hex: '#94a3b8', borderHex: '#64748b' },
        { name: 'Black Titanium', hex: '#1e293b', borderHex: '#0f172a' }
      ],
      storages: [
        { label: 'GPS + Cellular 49mm', usdMod: 0, coinMod: 0 }
      ],
      specs: [
        { k: 'Case', v: '49mm Aerospace-grade Titanium with Sapphire crystal' },
        { k: 'Display', v: '3000 nits Always-On Retina display' },
        { k: 'Battery', v: 'Up to 72 hours in Low Power mode' },
        { k: 'Sensors', v: 'Depth gauge, water temperature, Dual-frequency GPS, ECG' },
        { k: 'Strap', v: 'High-strength Orange Alpine Loop with G-hook' }
      ]
    },
    {
      id: 'orangebook_pro',
      itemId: 'orangebook',
      category: 'books',
      icon: '💻',
      image: PROD_IMAGES.macbook,
      name: 'OrangeBook Pro 16"',
      tagline: 'Mind-blowing. Head-turning.',
      headline: 'M4 Ultra. Pure Muscle.',
      usdPrice: 2499,
      coinPrice: 250,
      badge: 'M4 ULTRA CHIP',
      hasBackView: false,
      colors: [
        { name: 'Space Orange', hex: '#ea580c', borderHex: '#c2410c' },
        { name: 'Liquid Silver', hex: '#e2e8f0', borderHex: '#94a3b8' },
        { name: 'Midnight Black', hex: '#0f172a', borderHex: '#020617' },
        { name: 'Citrus Gold', hex: '#ca8a04', borderHex: '#a16207' }
      ],
      storages: [
        { label: '512GB', usdMod: 0, coinMod: 0 },
        { label: '1TB', usdMod: 200, coinMod: 30 },
        { label: '2TB', usdMod: 400, coinMod: 60 }
      ],
      specs: [
        { k: 'Processor', v: 'Apple / Orange M4 Ultra (24-Core CPU, 60-Core GPU)' },
        { k: 'Memory', v: '48GB Unified Memory (300 GB/s bandwidth)' },
        { k: 'Display', v: '16.2" Liquid Citrus XDR (120Hz ProMotion, 1600 nits)' },
        { k: 'Battery', v: 'Up to 22 hours all-day battery life' },
        { k: 'Ports', v: '3x Thunderbolt 5, HDMI 2.1, SDXC slot, MagJuice 3' }
      ]
    },
    {
      id: 'orangepad_pro',
      itemId: 'orangepad',
      category: 'pads',
      icon: '📟',
      image: PROD_IMAGES.ipad,
      name: 'OrangePad Pro 13"',
      tagline: 'Thinpossible. Unbelievably capable.',
      headline: 'Tandem OLED. The Impossible Display.',
      usdPrice: 999,
      coinPrice: 150,
      badge: 'TANDEM OLED',
      hasBackView: true,
      colors: [
        { name: 'Space Orange', hex: '#ea580c', borderHex: '#c2410c' },
        { name: 'Silver Slate', hex: '#cbd5e1', borderHex: '#94a3b8' },
        { name: 'Space Black', hex: '#1e293b', borderHex: '#0f172a' }
      ],
      storages: [
        { label: '256GB', usdMod: 0, coinMod: 0 },
        { label: '512GB', usdMod: 100, coinMod: 25 },
        { label: '1TB', usdMod: 200, coinMod: 50 }
      ],
      specs: [
        { k: 'Processor', v: 'Orange M4 Next-Gen Silicon' },
        { k: 'Display', v: '13.0" Tandem OLED Ultra Retina XDR (1000 nits)' },
        { k: 'Thickness', v: '5.1mm - Thinnest Orange product ever created' },
        { k: 'Pencil', v: 'Supports Orange Pencil Pro with Haptic squeeze' }
      ]
    },
    {
      id: 'orangephone_mini',
      itemId: 'orangephone',
      category: 'phones',
      icon: '📱',
      image: PROD_IMAGES.phone_mini,
      name: 'OrangePhone 18 Mini',
      tagline: 'Massive power. Pocket size.',
      headline: 'Pure citrus energy in your palm.',
      usdPrice: 699,
      coinPrice: 90,
      badge: 'POCKET SIZED',
      hasBackView: true,
      colors: [
        { name: 'Juicy Tangerine', hex: '#ea580c', borderHex: '#9a3412' },
        { name: 'Ultramarine Blue', hex: '#2563eb', borderHex: '#1e40af' },
        { name: 'Teal Green', hex: '#0d9488', borderHex: '#115e59' },
        { name: 'Blush Pink', hex: '#db2777', borderHex: '#9d174d' }
      ],
      storages: [
        { label: '128GB', usdMod: 0, coinMod: 0 },
        { label: '256GB', usdMod: 100, coinMod: 15 }
      ],
      specs: [
        { k: 'Processor', v: 'A18 Bionic Chip' },
        { k: 'Display', v: '5.4" Super Retina OLED Ceramic Shield' },
        { k: 'Camera', v: 'Dual 48MP Advanced Fusion Camera' }
      ]
    },
    {
      id: 'orangebook_air',
      itemId: 'orangebook',
      category: 'books',
      icon: '💻',
      image: PROD_IMAGES.macbook_air,
      name: 'OrangeBook Air 13"',
      tagline: 'Lean. Mean. M3 machine.',
      headline: 'Strikingly thin and fast.',
      usdPrice: 1099,
      coinPrice: 160,
      badge: 'FEATHERWEIGHT',
      hasBackView: false,
      colors: [
        { name: 'Starlight Silver', hex: '#f1f5f9', borderHex: '#cbd5e1' },
        { name: 'Space Orange', hex: '#ea580c', borderHex: '#c2410c' },
        { name: 'Midnight', hex: '#1e293b', borderHex: '#0f172a' }
      ],
      storages: [
        { label: '256GB', usdMod: 0, coinMod: 0 },
        { label: '512GB', usdMod: 150, coinMod: 25 }
      ],
      specs: [
        { k: 'Processor', v: 'Orange M3 8-Core CPU & 10-Core GPU' },
        { k: 'Memory', v: '24GB Unified Memory' },
        { k: 'Design', v: 'Fanless silent operation, 0.44" thin, 2.7 lbs' },
        { k: 'Battery', v: 'Up to 18 hours battery life' }
      ]
    },
    {
      id: 'orangepods_max',
      itemId: 'orangepods',
      category: 'audio',
      icon: '🎧',
      image: PROD_IMAGES.airpods,
      name: 'OrangePods Max',
      tagline: 'Symphonic purity. Active Noise Cancellation.',
      headline: 'High-Fidelity Sound Engineered by Orange.',
      usdPrice: 549,
      coinPrice: 80,
      badge: 'HI-FI AUDIO',
      hasBackView: false,
      colors: [
        { name: 'Sunset Orange', hex: '#ea580c', borderHex: '#9a3412' },
        { name: 'Space Gray', hex: '#334155', borderHex: '#1e293b' },
        { name: 'Sky Blue', hex: '#0284c7', borderHex: '#0369a1' },
        { name: 'Starlight', hex: '#f8fafc', borderHex: '#cbd5e1' }
      ],
      storages: [
        { label: 'Standard Case', usdMod: 0, coinMod: 0 }
      ],
      specs: [
        { k: 'Acoustics', v: 'Custom 40mm dynamic driver designed by Orange' },
        { k: 'Cancellation', v: 'Pro-level Active Citrus Cancellation (2x sound silenced)' },
        { k: 'Audio', v: 'Personalized Spatial Audio with dynamic head tracking' },
        { k: 'Charging', v: 'USB-C Fast Charging & Smart Sleep Case' }
      ]
    }
  ];

  // State
  let currentCategory = 'all';
  let selectedProduct = PRODUCTS[0];
  let selectedColor = PRODUCTS[0].colors[0];
  let selectedStorage = PRODUCTS[0].storages[0];
  let customEngraving = '';
  let showBackView = false;
  let cart = [];

  // Wallet coins
  function getWalletCoins() {
    try {
      const v = localStorage.getItem('e2w2d-wallet-coins');
      if (v !== null) return parseInt(v, 10) || 0;
      localStorage.setItem('e2w2d-wallet-coins', '500');
      return 500;
    } catch (e) {
      return 500;
    }
  }

  function setWalletCoins(amount) {
    try {
      localStorage.setItem('e2w2d-wallet-coins', String(amount));
    } catch (e) {}
    updateWalletDisplay();
  }

  function updateWalletDisplay() {
    const balEl = document.getElementById('orange-wallet-bal');
    if (balEl) balEl.textContent = getWalletCoins();
    const payBalEl = document.getElementById('opay-card-balance');
    if (payBalEl) payBalEl.textContent = getWalletCoins();
    const bagBadge = document.getElementById('bag-count-badge');
    if (bagBadge) bagBadge.textContent = cart.length;
  }

  function getEffectiveUsd() {
    return (selectedProduct ? selectedProduct.usdPrice : 0) + (selectedStorage ? selectedStorage.usdMod : 0);
  }

  function getEffectiveCoins() {
    return (selectedProduct ? selectedProduct.coinPrice : 0) + (selectedStorage ? selectedStorage.coinMod : 0);
  }

  // ==========================================================
  // PHOTOREALISTIC HIGH-DEFINITION VECTOR DEVICE GRAPHICS
  // ==========================================================
  function renderDeviceGraphic(p, color, isBack, engraving) {
    const hex = color.hex;
    const borderHex = color.borderHex || '#444';

    // If front view, render crisp photorealistic product image with ambient color lighting aura
    if (!isBack && p.image) {
      return `
        <div class="product-preview-image-wrap" style="min-height:400px;height:400px;display:flex;align-items:center;justify-content:center;width:100%;position:relative;">
          <img src="${p.image}" class="main-stage-product-img" alt="${escapeHtml(p.name)}" style="max-width:380px;max-height:400px;width:auto;height:100%;object-fit:contain;display:block;margin:0 auto;filter:drop-shadow(0 25px 50px rgba(0,0,0,0.95)) drop-shadow(0 0 50px ${hex}55);">
        </div>
      `;
    }

    if (p.category === 'watch' || p.id === 'orangewatch_ultra') {
      return `
        <svg viewBox="0 0 190 270" width="180" height="250" style="filter: drop-shadow(0 20px 35px rgba(0,0,0,0.6));">
          <!-- Woven Alpine Loop Strap in selected color -->
          <rect x="62" y="5" width="66" height="55" rx="6" fill="${hex}" stroke="${borderHex}" stroke-width="2" />
          <line x1="62" y1="20" x2="128" y2="20" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-dasharray="4,2" />
          <line x1="62" y1="35" x2="128" y2="35" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-dasharray="4,2" />

          <rect x="62" y="210" width="66" height="55" rx="6" fill="${hex}" stroke="${borderHex}" stroke-width="2" />
          <line x1="62" y1="225" x2="128" y2="225" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-dasharray="4,2" />
          <line x1="62" y1="240" x2="128" y2="240" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-dasharray="4,2" />

          <!-- Digital Crown on Right with Orange Accent Ring -->
          <rect x="156" y="90" width="12" height="34" rx="4" fill="#333" stroke="${hex}" stroke-width="1.5" />
          <rect x="159" y="96" width="6" height="22" rx="2" fill="#ea580c" />

          <!-- Orange Action Button on Left -->
          <rect x="22" y="95" width="8" height="38" rx="3" fill="#ea580c" stroke="#c2410c" stroke-width="1.5" />

          <!-- 49mm Titanium Watch Case -->
          <rect x="28" y="52" width="134" height="166" rx="32" fill="${hex}" stroke="${borderHex}" stroke-width="3" />
          <rect x="33" y="57" width="124" height="156" rx="28" fill="#000" />

          <!-- Always-On Retina Display with Wayfinder Dial -->
          <circle cx="95" cy="135" r="54" fill="#09090b" stroke="#ea580c" stroke-width="2" stroke-dasharray="6,4" />
          <circle cx="95" cy="135" r="42" fill="#18181b" />

          <text x="95" y="128" text-anchor="middle" fill="#ffffff" font-size="24" font-weight="800" font-family="-apple-system, sans-serif">09:41</text>
          <text x="95" y="145" text-anchor="middle" fill="#ea580c" font-size="10" font-weight="700">72 BPM • 49m</text>
          
          <text x="95" y="96" text-anchor="middle" fill="#f97316" font-size="8" font-weight="800">N</text>
          <text x="95" y="180" text-anchor="middle" fill="#94a3b8" font-size="8">S</text>
          <text x="142" y="138" text-anchor="middle" fill="#94a3b8" font-size="8">E</text>
          <text x="48" y="138" text-anchor="middle" fill="#94a3b8" font-size="8">W</text>
        </svg>
      `;
    }

    if (p.category === 'phones') {
      if (isBack) {
        return `
          <svg viewBox="0 0 190 360" width="180" height="340" style="filter: drop-shadow(0 20px 35px rgba(0,0,0,0.6));">
            <defs>
              <linearGradient id="titaniumGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="${hex}" stop-opacity="0.95" />
                <stop offset="50%" stop-color="${borderHex}" />
                <stop offset="100%" stop-color="${hex}" stop-opacity="0.85" />
              </linearGradient>
              <linearGradient id="lensGlass" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.6" />
                <stop offset="50%" stop-color="#1e1b4b" stop-opacity="0.9" />
                <stop offset="100%" stop-color="#0284c7" stop-opacity="0.7" />
              </linearGradient>
            </defs>
            <rect x="5" y="5" width="180" height="350" rx="34" fill="url(#titaniumGrad)" stroke="${borderHex}" stroke-width="2.5" />
            <rect x="8" y="8" width="174" height="344" rx="31" fill="${hex}" opacity="0.9" />
            
            <rect x="16" y="16" width="76" height="76" rx="20" fill="${borderHex}" opacity="0.7" stroke="rgba(255,255,255,0.2)" stroke-width="1.5" />
            <circle cx="38" cy="38" r="14" fill="#111" stroke="#333" stroke-width="2" />
            <circle cx="38" cy="38" r="10" fill="url(#lensGlass)" />
            <circle cx="36" cy="36" r="3.5" fill="#fff" opacity="0.6" />

            <circle cx="38" cy="70" r="14" fill="#111" stroke="#333" stroke-width="2" />
            <circle cx="38" cy="70" r="10" fill="url(#lensGlass)" />
            <circle cx="36" cy="68" r="3.5" fill="#fff" opacity="0.6" />

            <circle cx="70" cy="54" r="14" fill="#111" stroke="#333" stroke-width="2" />
            <circle cx="70" cy="54" r="10" fill="url(#lensGlass)" />
            <circle cx="68" cy="52" r="3.5" fill="#fff" opacity="0.6" />

            <circle cx="70" cy="28" r="5" fill="#fef08a" stroke="#ca8a04" stroke-width="1" />
            <circle cx="70" cy="78" r="4" fill="#1c1917" stroke="#444" stroke-width="1" />

            <g transform="translate(75, 155) scale(0.8)">
              <circle cx="25" cy="25" r="18" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="3" />
              <path d="M25 7 L25 43 M7 25 L43 25 M12 12 L38 38 M12 38 L38 12" stroke="rgba(255,255,255,0.3)" stroke-width="1.5" />
              <path d="M25 7 Q28 0 35 2 Q33 8 25 7" fill="#84cc16" opacity="0.8" />
            </g>

            ${engraving ? `
              <rect x="25" y="275" width="140" height="26" rx="6" fill="rgba(0,0,0,0.3)" stroke="rgba(255,255,255,0.15)" />
              <text x="95" y="292" text-anchor="middle" fill="#f1f5f9" font-size="11" font-weight="600" letter-spacing="1" font-family="-apple-system, sans-serif">${escapeHtml(engraving)}</text>
            ` : ''}
          </svg>
        `;
      } else {
        return `
          <svg viewBox="0 0 190 360" width="180" height="340" style="filter: drop-shadow(0 20px 35px rgba(0,0,0,0.6));">
            <defs>
              <linearGradient id="phoneScreenGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#ea580c" />
                <stop offset="40%" stop-color="#c2410c" />
                <stop offset="70%" stop-color="#431407" />
                <stop offset="100%" stop-color="#09090b" />
              </linearGradient>
            </defs>
            <rect x="5" y="5" width="180" height="350" rx="34" fill="${borderHex}" stroke="${hex}" stroke-width="2" />
            <rect x="8" y="8" width="174" height="344" rx="31" fill="#000" />
            <rect x="12" y="12" width="166" height="336" rx="28" fill="url(#phoneScreenGrad)" />

            <text x="32" y="32" fill="#fff" font-size="10.5" font-weight="700" font-family="-apple-system, sans-serif">9:41</text>
            <g transform="translate(142, 23)">
              <rect x="0" y="2" width="18" height="9" rx="2.5" fill="none" stroke="#fff" stroke-width="1.2" />
              <rect x="2" y="4" width="12" height="5" rx="1" fill="#22c55e" />
              <rect x="19" y="5" width="1.5" height="3" rx="0.5" fill="#fff" />
            </g>

            <!-- Dynamic Island -->
            <rect x="62" y="22" width="66" height="18" rx="9" fill="#000" />
            <circle cx="116" cy="31" r="3.5" fill="#1e1e1e" stroke="#059669" stroke-width="1" />
            <circle cx="74" cy="31" r="2.5" fill="#0284c7" opacity="0.6" />

            <text x="95" y="125" text-anchor="middle" fill="#ffffff" font-size="38" font-weight="800" letter-spacing="-1" font-family="-apple-system, sans-serif">9:41</text>
            <text x="95" y="148" text-anchor="middle" fill="rgba(255,255,255,0.85)" font-size="12" font-weight="600" font-family="-apple-system, sans-serif">Wednesday, October 23</text>

            <g transform="translate(28, 175)">
              <rect x="0" y="0" width="134" height="64" rx="16" fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.15)" />
              <text x="14" y="25" fill="#f97316" font-size="11" font-weight="700">🍊 Orange Music</text>
              <text x="14" y="42" fill="#ffffff" font-size="12" font-weight="600">Citrus Waves (Pro)</text>
              <text x="14" y="54" fill="rgba(255,255,255,0.5)" font-size="9">E2 World Live</text>
              <circle cx="114" cy="32" r="14" fill="#ea580c" />
              <polygon points="111,26 121,32 111,38" fill="#fff" />
            </g>

            <rect x="65" y="338" width="60" height="4" rx="2" fill="#ffffff" opacity="0.8" />
          </svg>
        `;
      }
    } else if (p.category === 'books') {
      return `
        <svg viewBox="0 0 320 220" width="290" height="200" style="filter: drop-shadow(0 22px 36px rgba(0,0,0,0.65));">
          <defs>
            <linearGradient id="macWallGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ea580c" />
              <stop offset="50%" stop-color="#431407" />
              <stop offset="100%" stop-color="#0f172a" />
            </linearGradient>
            <linearGradient id="macMetal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${hex}" />
              <stop offset="100%" stop-color="${borderHex}" />
            </linearGradient>
          </defs>
          <rect x="30" y="10" width="260" height="155" rx="10" fill="#000" stroke="${hex}" stroke-width="2.5" />
          <rect x="34" y="14" width="252" height="147" rx="8" fill="url(#macWallGrad)" />
          
          <path d="M150 14 H170 V20 Q170 23 167 23 H153 Q150 23 150 20 Z" fill="#000" />
          <circle cx="160" cy="18" r="1.5" fill="#22c55e" />

          <rect x="34" y="14" width="252" height="11" fill="rgba(0,0,0,0.3)" />
          <text x="40" y="22" fill="#fff" font-size="7.5" font-family="-apple-system, sans-serif">🍊 File Edit View Go Window Help</text>
          <text x="264" y="22" fill="#fff" font-size="7" font-family="-apple-system, sans-serif">100% 🔋 9:41</text>

          <rect x="90" y="142" width="140" height="15" rx="5" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.3)" stroke-width="0.5" />
          <g transform="translate(96, 144)">
            <rect x="0" y="0" width="11" height="11" rx="2.5" fill="#0284c7" />
            <rect x="16" y="0" width="11" height="11" rx="2.5" fill="#ea580c" />
            <rect x="32" y="0" width="11" height="11" rx="2.5" fill="#10b981" />
            <rect x="48" y="0" width="11" height="11" rx="2.5" fill="#8b5cf6" />
            <rect x="64" y="0" width="11" height="11" rx="2.5" fill="#f59e0b" />
            <rect x="80" y="0" width="11" height="11" rx="2.5" fill="#ec4899" />
          </g>

          <polygon points="10,165 310,165 295,212 25,212" fill="url(#macMetal)" stroke="${borderHex}" stroke-width="1.5" />
          <rect x="145" y="165" width="30" height="4" rx="2" fill="#1c1917" opacity="0.6" />

          <polygon points="50,170 270,170 260,198 60,198" fill="#18181b" />
          <line x1="60" y1="176" x2="260" y2="176" stroke="rgba(255,255,255,0.2)" stroke-width="1.5" stroke-dasharray="4,2" />
          <line x1="58" y1="183" x2="262" y2="183" stroke="rgba(255,255,255,0.2)" stroke-width="1.5" stroke-dasharray="4,2" />
          <line x1="56" y1="190" x2="264" y2="190" stroke="rgba(255,255,255,0.2)" stroke-width="1.5" stroke-dasharray="4,2" />

          <rect x="130" y="200" width="60" height="10" rx="2" fill="${borderHex}" stroke="rgba(255,255,255,0.2)" stroke-width="0.8" />
        </svg>
      `;
    } else if (p.category === 'pads') {
      return `
        <svg viewBox="0 0 240 310" width="200" height="260" style="filter: drop-shadow(0 20px 35px rgba(0,0,0,0.6));">
          <defs>
            <linearGradient id="padWallGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ea580c" />
              <stop offset="50%" stop-color="#7c2d12" />
              <stop offset="100%" stop-color="#18181b" />
            </linearGradient>
          </defs>
          <g transform="translate(45, 4)">
            <rect x="0" y="0" width="150" height="7" rx="3.5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.8" />
            <polygon points="0,3.5 6,0 6,7" fill="#ea580c" />
            <rect x="130" y="1" width="12" height="5" rx="1" fill="#e2e8f0" />
            <text x="75" y="5.5" text-anchor="middle" font-size="4.5" fill="#94a3b8" font-family="-apple-system, sans-serif">🍊 Pencil Pro</text>
          </g>

          <rect x="10" y="16" width="220" height="286" rx="20" fill="${hex}" stroke="${borderHex}" stroke-width="2.5" />
          <rect x="14" y="20" width="212" height="278" rx="17" fill="#000" />
          <rect x="18" y="24" width="204" height="270" rx="14" fill="url(#padWallGrad)" />

          <text x="120" y="80" text-anchor="middle" fill="#ffffff" font-size="34" font-weight="800" font-family="-apple-system, sans-serif">9:41</text>
          <text x="120" y="100" text-anchor="middle" fill="#f97316" font-size="12" font-weight="600" font-family="-apple-system, sans-serif">OrangePad Pro • M4 Silicon</text>

          <g transform="translate(35, 125)">
            <rect x="0" y="0" width="170" height="100" rx="12" fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.15)" />
            <path d="M20 70 Q 50 10, 85 45 T 150 25" fill="none" stroke="#ea580c" stroke-width="4" stroke-linecap="round" />
            <circle cx="150" cy="25" r="5" fill="#38bdf8" />
            <text x="85" y="85" text-anchor="middle" fill="#94a3b8" font-size="10.5">Ready for Orange Pencil Pro</text>
          </g>

          <rect x="90" y="286" width="60" height="3" rx="1.5" fill="#fff" opacity="0.8" />
        </svg>
      `;
    } else {
      // AirPods Max
      return `
        <svg viewBox="0 0 220 230" width="200" height="210" style="filter: drop-shadow(0 20px 35px rgba(0,0,0,0.6));">
          <path d="M40 120 C 40 30, 180 30, 180 120" fill="none" stroke="${hex}" stroke-width="12" stroke-linecap="round" />
          <path d="M50 115 C 50 45, 170 45, 170 115" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="4" stroke-dasharray="3,2" />

          <rect x="36" y="110" width="8" height="30" rx="3" fill="#cbd5e1" stroke="#64748b" stroke-width="1" />
          <rect x="176" y="110" width="8" height="30" rx="3" fill="#cbd5e1" stroke="#64748b" stroke-width="1" />

          <rect x="20" y="125" width="40" height="75" rx="20" fill="${hex}" stroke="${borderHex}" stroke-width="2.5" />
          <rect x="48" y="130" width="14" height="65" rx="7" fill="#1e293b" />

          <rect x="160" y="125" width="40" height="75" rx="20" fill="${hex}" stroke="${borderHex}" stroke-width="2.5" />
          <rect x="158" y="130" width="14" height="65" rx="7" fill="#1e293b" />
          <rect x="170" y="120" width="8" height="6" rx="2" fill="#e2e8f0" stroke="#333" stroke-width="0.8" />

          <g transform="translate(90, 140)">
            <circle cx="20" cy="20" r="14" fill="none" stroke="#ea580c" stroke-width="2" opacity="0.6" />
            <circle cx="20" cy="20" r="24" fill="none" stroke="#ea580c" stroke-width="1.5" opacity="0.4" />
            <text x="20" y="24" text-anchor="middle" fill="#f97316" font-size="11" font-weight="700">Hi-Fi</text>
          </g>
        </svg>
      `;
    }
  }

  function escapeHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ==========================================================
  // INJECT CSS STYLES WITH COOL ANIMATIONS
  // ==========================================================
  function ensureStyles() {
    const existing = document.getElementById('orange-store-styles');
    if (existing) existing.remove();
    const style = document.createElement('style');
    style.id = 'orange-store-styles';
    style.textContent = `
      #orange-store-overlay {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.88);
        backdrop-filter: blur(28px);
        -webkit-backdrop-filter: blur(28px);
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif;
        color: #f5f5f7;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      }
      #orange-store-overlay.active {
        opacity: 1;
        pointer-events: auto;
      }
      .orange-window {
        width: min(96vw, 1160px);
        height: min(95vh, 850px);
        background: #141416;
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 24px;
        box-shadow: 0 32px 90px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(255, 255, 255, 0.08);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        animation: orange-scale-in 0.35s cubic-bezier(0.16, 1, 0.3, 1);
        position: relative;
      }
      @keyframes orange-scale-in {
        from { transform: scale(0.96); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
      }

      /* Global Header */
      .apple-global-nav {
        height: 52px;
        background: rgba(22, 22, 24, 0.95);
        backdrop-filter: blur(20px);
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 24px;
        user-select: none;
        flex-shrink: 0;
      }
      .apple-nav-items {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      .apple-nav-item {
        background: none;
        border: none;
        color: #a1a1a6;
        font-size: 13.5px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s ease;
        padding: 5px 10px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .apple-nav-item:hover {
        color: #f5f5f7;
        background: rgba(255, 255, 255, 0.05);
      }
      .apple-nav-item.active {
        color: #ea580c;
        font-weight: 700;
        background: rgba(234, 88, 12, 0.14);
      }
      .apple-brand-logo {
        font-size: 20px;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      /* Top Cart Button with Elastic Bump Animation */
      .apple-bag-btn {
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.14);
        color: #fff;
        border-radius: 999px;
        padding: 5px 12px;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 6px;
        transition: all 0.2s;
        position: relative;
      }
      .apple-bag-btn:hover {
        background: rgba(255, 255, 255, 0.15);
      }
      .apple-bag-btn.bag-bump {
        animation: bag-elastic-bump 0.45s cubic-bezier(0.16, 1, 0.3, 1);
      }
      @keyframes bag-elastic-bump {
        0% { transform: scale(1); }
        35% { transform: scale(1.3) rotate(-8deg); }
        70% { transform: scale(0.92) rotate(4deg); }
        100% { transform: scale(1) rotate(0deg); }
      }
      .bag-count {
        background: #ea580c;
        color: #fff;
        font-size: 11px;
        font-weight: 800;
        border-radius: 50%;
        min-width: 18px;
        height: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0 4px;
        transition: transform 0.2s;
      }

      /* Parabolic Flying Cart Element */
      .flying-cart-item {
        position: fixed;
        z-index: 10005;
        pointer-events: none;
        transition: transform 0.75s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.75s;
        filter: drop-shadow(0 10px 25px rgba(234, 88, 12, 0.7));
      }
      @keyframes flyer-spin {
        0% { transform: rotate(0deg) scale(1); }
        100% { transform: rotate(360deg) scale(0.4); }
      }

      /* Sparkle Burst Particles */
      .sparkle-particle {
        position: fixed;
        z-index: 10006;
        pointer-events: none;
        border-radius: 50%;
        animation: sparkle-pop 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes sparkle-pop {
        0% { opacity: 1; transform: translate(0, 0) scale(1); }
        100% { opacity: 0; transform: translate(var(--tx), var(--ty)) scale(0.2); }
      }

      /* Ribbon */
      .apple-sub-ribbon {
        background: #1c1c1e;
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        padding: 8px 20px;
        font-size: 12.5px;
        color: #a1a1a6;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        flex-shrink: 0;
      }

      /* Body Layout */
      .orange-body {
        flex: 1;
        display: grid;
        grid-template-columns: 340px 1fr;
        overflow: hidden;
      }

      /* Sidebar */
      .orange-sidebar {
        border-right: 1px solid rgba(255, 255, 255, 0.08);
        background: rgba(18, 18, 20, 0.7);
        overflow-y: auto;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .orange-prod-card {
        padding: 14px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 16px;
        cursor: pointer;
        transition: all 0.2s ease;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .orange-prod-card:hover {
        background: rgba(255, 255, 255, 0.06);
        border-color: rgba(255, 255, 255, 0.2);
        transform: translateY(-2px);
      }
      .orange-prod-card.selected {
        background: rgba(234, 88, 12, 0.12);
        border-color: #ea580c;
        box-shadow: 0 4px 20px rgba(234, 88, 12, 0.2);
      }
      .prod-card-top {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .prod-card-media {
        width: 52px;
        height: 52px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        flex-shrink: 0;
        overflow: hidden;
      }
      .prod-card-thumb-img {
        max-width: 88%;
        max-height: 88%;
        object-fit: contain;
        filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.5));
        transition: transform 0.25s ease;
      }
      .orange-prod-card:hover .prod-card-thumb-img {
        transform: scale(1.12);
      }
      .prod-card-badge-icon {
        position: absolute;
        bottom: 2px;
        right: 2px;
        font-size: 11px;
        background: rgba(0, 0, 0, 0.75);
        border-radius: 4px;
        padding: 0 2px;
        line-height: 1;
      }
      .product-preview-image-wrap {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        min-height: 400px;
        height: 400px;
        padding: 10px;
        perspective: 1000px;
        position: relative;
      }
      .main-stage-product-img {
        max-width: 380px;
        max-height: 400px;
        width: auto;
        height: 100%;
        object-fit: contain;
        display: block;
        margin: 0 auto;
        filter: drop-shadow(0 25px 50px rgba(0, 0, 0, 0.95));
        transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), filter 0.3s ease;
      }
      .main-stage-product-img:hover {
        transform: scale(1.04);
      }
      .prod-card-info {
        flex: 1;
        min-width: 0;
      }
      .prod-card-title {
        font-size: 14px;
        font-weight: 700;
        color: #fff;
        margin-bottom: 2px;
      }
      .prod-card-tag {
        font-size: 11px;
        color: #8e8e93;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .prod-card-price-row {
        display: flex;
        align-items: baseline;
        gap: 8px;
        margin-top: 4px;
      }
      .prod-usd-price {
        font-size: 15px;
        font-weight: 800;
        color: #22c55e;
      }
      .prod-coin-price {
        font-size: 11px;
        color: #f97316;
        font-weight: 600;
      }
      .prod-card-actions {
        display: flex;
        gap: 8px;
        margin-top: 4px;
      }
      .btn-card-try {
        flex: 1;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.15);
        color: #f1f5f9;
        font-size: 11.5px;
        font-weight: 600;
        padding: 6px;
        border-radius: 8px;
        cursor: pointer;
        transition: background 0.15s;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
      }
      .btn-card-try:hover {
        background: rgba(255, 255, 255, 0.16);
      }
      .btn-card-buy {
        flex: 1.2;
        background: #0284c7;
        border: none;
        color: #fff;
        font-size: 11.5px;
        font-weight: 700;
        padding: 6px;
        border-radius: 8px;
        cursor: pointer;
        transition: background 0.15s;
      }
      .btn-card-buy:hover {
        background: #0369a1;
      }

      /* Main Configurator Area */
      .orange-main-view {
        overflow-y: auto;
        padding: 24px 28px 105px 28px;
        display: flex;
        flex-direction: column;
        gap: 24px;
        background: radial-gradient(circle at 60% 15%, rgba(234, 88, 12, 0.07), transparent 75%);
        position: relative;
      }

      /* Top Hero Bar */
      .main-hero-bar {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        padding-bottom: 16px;
      }
      .hero-title-col {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .hero-badge {
        font-size: 11px;
        font-weight: 800;
        color: #ea580c;
        letter-spacing: 0.1em;
        text-transform: uppercase;
      }
      .hero-name {
        font-size: 28px;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: #ffffff;
      }
      .hero-headline {
        font-size: 15px;
        font-weight: 600;
        color: #f97316;
      }
      .hero-pricing-box {
        text-align: right;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 4px;
      }
      .hero-usd-tag {
        font-size: 26px;
        font-weight: 900;
        color: #22c55e;
        letter-spacing: -0.02em;
      }
      .hero-coin-tag {
        font-size: 12px;
        color: #f97316;
        font-weight: 600;
      }

      /* Stage: 3D Perspective Device Box with Specular Glare */
      .device-stage-box {
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.01) 100%);
        border: 1px solid rgba(255, 255, 255, 0.09);
        border-radius: 24px;
        padding: 24px;
        min-height: 480px;
        height: 480px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        position: relative;
        perspective: 1200px;
        transform-style: preserve-3d;
        overflow: hidden;
        cursor: crosshair;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 20px 40px rgba(0, 0, 0, 0.4);
      }
      .device-light-glare {
        position: absolute;
        inset: 0;
        pointer-events: none;
        background: radial-gradient(circle at var(--gx, 50%) var(--gy, 50%), rgba(255, 255, 255, 0.18) 0%, transparent 60%);
        border-radius: 20px;
        opacity: 0;
        transition: opacity 0.3s;
        mix-blend-mode: overlay;
      }
      #device-svg-container {
        width: 100%;
        min-height: 400px;
        height: 400px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.15s ease-out;
        transform-style: preserve-3d;
      }
      #device-svg-container.flip-3d {
        animation: flip-3d-anim 0.55s cubic-bezier(0.16, 1, 0.3, 1);
      }
      @keyframes flip-3d-anim {
        0% { transform: rotateY(0deg) scale(1); }
        50% { transform: rotateY(90deg) scale(0.88); }
        100% { transform: rotateY(0deg) scale(1); }
      }

      .view-toggle-pills {
        position: absolute;
        top: 16px;
        z-index: 10;
        display: flex;
        gap: 6px;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 20px;
        padding: 4px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      }
      .btn-view-toggle {
        background: none;
        border: none;
        color: #a1a1a6;
        font-size: 12px;
        font-weight: 600;
        padding: 4px 14px;
        border-radius: 16px;
        cursor: pointer;
        transition: all 0.2s;
      }
      .btn-view-toggle.active {
        background: #ffffff;
        color: #000;
      }

      /* Color Selection Group */
      .config-section {
        background: rgba(255, 255, 255, 0.02);
        border: 1px solid rgba(255, 255, 255, 0.06);
        border-radius: 18px;
        padding: 18px 20px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .config-header {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
      }
      .config-title {
        font-size: 13.5px;
        font-weight: 700;
        color: #a1a1a6;
      }
      .config-val {
        font-size: 13.5px;
        font-weight: 700;
        color: #ffffff;
      }
      .color-swatches-row {
        display: flex;
        gap: 14px;
        align-items: center;
      }
      .swatch-btn {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        cursor: pointer;
        border: 3px solid transparent;
        box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.15);
        transition: transform 0.2s, box-shadow 0.2s;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .swatch-btn:hover {
        transform: scale(1.15);
      }
      .swatch-btn.active {
        box-shadow: 0 0 0 3px #ea580c, 0 0 16px rgba(234, 88, 12, 0.6);
        transform: scale(1.1);
      }
      .swatch-btn.active::after {
        content: '✓';
        font-size: 14px;
        color: #fff;
        text-shadow: 0 1px 3px rgba(0,0,0,0.8);
      }

      /* Storage Grid */
      .storage-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
        gap: 10px;
      }
      .storage-card {
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 12px;
        padding: 12px;
        cursor: pointer;
        text-align: center;
        transition: all 0.2s;
      }
      .storage-card:hover {
        background: rgba(255, 255, 255, 0.08);
      }
      .storage-card.active {
        border-color: #ea580c;
        background: rgba(234, 88, 12, 0.12);
      }
      .storage-label {
        font-size: 14px;
        font-weight: 700;
        color: #fff;
      }
      .storage-cost {
        font-size: 11px;
        color: #22c55e;
        margin-top: 3px;
        font-weight: 600;
      }

      /* Engraving */
      .engrave-box {
        display: flex;
        gap: 8px;
      }
      .engrave-input {
        flex: 1;
        background: rgba(0, 0, 0, 0.5);
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 10px;
        color: #fff;
        padding: 8px 14px;
        font-size: 13px;
        outline: none;
      }
      .engrave-input:focus {
        border-color: #ea580c;
      }
      .btn-engrave-apply {
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.2);
        color: #fff;
        border-radius: 10px;
        padding: 0 16px;
        cursor: pointer;
        font-size: 12px;
        font-weight: 600;
      }

      /* STICKY BOTTOM ACTION BAR (Clean 2-Button Purchase Flow) */
      .sticky-buy-bar {
        position: absolute;
        bottom: 0;
        left: 340px;
        right: 0;
        background: rgba(18, 18, 20, 0.96);
        backdrop-filter: blur(24px);
        -webkit-backdrop-filter: blur(24px);
        border-top: 1px solid rgba(255, 255, 255, 0.12);
        padding: 14px 28px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        z-index: 10;
        box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.6);
      }
      .sticky-summary {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .sticky-product-name {
        font-size: 14px;
        font-weight: 700;
        color: #ffffff;
      }
      .sticky-product-config {
        font-size: 11px;
        color: #a1a1a6;
      }
      .sticky-pricing {
        display: flex;
        align-items: baseline;
        gap: 6px;
      }
      .sticky-usd {
        font-size: 20px;
        font-weight: 900;
        color: #22c55e;
      }
      .sticky-coins {
        font-size: 11.5px;
        color: #f97316;
        font-weight: 600;
      }
      .sticky-actions-row {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .btn-sticky-try {
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.16);
        color: #fff;
        border-radius: 999px;
        padding: 9px 16px;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 5px;
        transition: all 0.2s;
      }
      .btn-sticky-try:hover {
        background: rgba(255, 255, 255, 0.16);
      }
      .btn-sticky-add-cart {
        background: rgba(255, 255, 255, 0.12);
        border: 1px solid rgba(255, 255, 255, 0.22);
        color: #ffffff;
        border-radius: 999px;
        padding: 10px 20px;
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 6px;
        transition: all 0.2s;
      }
      .btn-sticky-add-cart:hover {
        background: rgba(255, 255, 255, 0.2);
        transform: scale(1.02);
      }
      .btn-sticky-buy-now {
        background: #0284c7;
        color: #ffffff;
        border: none;
        border-radius: 999px;
        padding: 10px 24px;
        font-size: 14px;
        font-weight: 800;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 6px;
        box-shadow: 0 4px 18px rgba(2, 132, 199, 0.4);
        transition: all 0.2s;
      }
      .btn-sticky-buy-now:hover {
        background: #0369a1;
        transform: scale(1.03);
      }

      /* Modal Backdrop */
      .orange-modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.85);
        backdrop-filter: blur(24px);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: orange-fade 0.25s ease;
      }
      @keyframes orange-fade {
        from { opacity: 0; }
        to { opacity: 1; }
      }

      /* STEP 1: BILL REVIEW SHEET ("Bill first then we pay") */
      .order-bill-sheet {
        width: min(92vw, 500px);
        background: #1c1c1e;
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 28px;
        padding: 26px;
        box-shadow: 0 35px 90px rgba(0, 0, 0, 0.9);
        display: flex;
        flex-direction: column;
        gap: 16px;
        animation: opay-slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        position: relative;
        overflow: hidden;
      }
      @keyframes opay-slide-up {
        from { transform: translateY(40px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
      .bill-sheet-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .bill-title {
        font-size: 18px;
        font-weight: 800;
        color: #fff;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .opay-close {
        background: rgba(255, 255, 255, 0.1);
        border: none;
        color: #a1a1a6;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        font-size: 18px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .opay-close:hover {
        background: rgba(255, 255, 255, 0.2);
        color: #fff;
      }

      /* Bill Breakdown Table */
      .bill-table {
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 16px;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .bill-row {
        display: flex;
        justify-content: space-between;
        font-size: 13px;
        color: #a1a1a6;
      }
      .bill-row.main {
        font-size: 14.5px;
        font-weight: 700;
        color: #ffffff;
      }
      .bill-row.total {
        border-top: 1px solid rgba(255, 255, 255, 0.12);
        padding-top: 10px;
        margin-top: 4px;
        font-size: 17px;
        font-weight: 900;
        color: #22c55e;
      }

      /* STEP 2: SMOOTH CARD ANIMATION & TAP CONTAINER */
      .card-payment-stage {
        perspective: 1000px;
        position: relative;
        width: 100%;
        height: 170px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 6px 0;
      }
      .animated-titanium-card {
        width: 300px;
        height: 160px;
        background: linear-gradient(135deg, #374151 0%, #111827 50%, #1f2937 100%);
        border: 1.5px solid rgba(255, 255, 255, 0.25);
        border-radius: 16px;
        padding: 16px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        box-shadow: 0 16px 40px rgba(0, 0, 0, 0.7);
        transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.6s;
        position: relative;
        z-index: 2;
        overflow: hidden;
      }
      /* Holographic Rainbow Gleam */
      .animated-titanium-card::before {
        content: "";
        position: absolute;
        inset: -50%;
        background: linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.2) 48%, rgba(234,88,12,0.3) 50%, rgba(56,189,248,0.25) 52%, transparent 65%);
        transform: translateX(-100%);
        animation: holo-gleam 3s ease-in-out infinite;
        pointer-events: none;
      }
      @keyframes holo-gleam {
        0% { transform: translateX(-100%); }
        40%, 100% { transform: translateX(100%); }
      }
      .animated-titanium-card.tap-nfc {
        transform: translateY(-16px) scale(1.05) rotateX(10deg);
        box-shadow: 0 0 35px rgba(234, 88, 12, 0.6), 0 25px 50px rgba(0,0,0,0.8);
        border-color: #ea580c;
      }
      /* Concentric NFC Waves */
      .nfc-wave-ring {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 80px;
        height: 80px;
        border: 2px solid #ea580c;
        border-radius: 50%;
        opacity: 0;
        pointer-events: none;
      }
      .nfc-wave-ring.pulsing {
        animation: nfc-wave 0.8s ease-out infinite;
      }
      @keyframes nfc-wave {
        0% { width: 40px; height: 40px; opacity: 1; border-color: #38bdf8; }
        100% { width: 230px; height: 230px; opacity: 0; border-color: #ea580c; }
      }

      /* Confetti Burst Flakes */
      .confetti-flake {
        position: absolute;
        pointer-events: none;
        z-index: 20;
        border-radius: 2px;
        animation: confetti-burst 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes confetti-burst {
        0% { opacity: 1; transform: translate(0, 0) scale(1) rotate(0deg); }
        100% { opacity: 0; transform: translate(var(--cx), var(--cy)) scale(0.3) rotate(var(--crot)); }
      }

      /* STEP 3: OFFICIAL TAX INVOICE BILL IN SCREEN */
      .official-invoice-sheet {
        width: min(94vw, 560px);
        max-height: min(92vh, 720px);
        overflow-y: auto;
        background: #ffffff;
        color: #111827;
        border-radius: 22px;
        padding: 32px;
        box-shadow: 0 40px 100px rgba(0, 0, 0, 0.85);
        display: flex;
        flex-direction: column;
        gap: 18px;
        animation: invoice-unroll 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        transform-origin: top center;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      @keyframes invoice-unroll {
        0% { opacity: 0; transform: translateY(-40px) scaleY(0.7) rotateX(15deg); }
        100% { opacity: 1; transform: translateY(0) scaleY(1) rotateX(0deg); }
      }
      .invoice-header-row {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        border-bottom: 2px solid #f3f4f6;
        padding-bottom: 16px;
      }
      .invoice-brand {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 20px;
        font-weight: 900;
        color: #111827;
      }
      /* Rubber Stamp Slam Animation */
      .invoice-stamp {
        display: inline-block;
        border: 2px dashed #16a34a;
        color: #16a34a;
        padding: 4px 12px;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 900;
        text-transform: uppercase;
        transform: rotate(-3deg);
        opacity: 0;
      }
      .invoice-stamp.stamped {
        animation: stamp-slam 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes stamp-slam {
        0% { opacity: 0; transform: scale(3) rotate(-25deg); filter: blur(4px); }
        60% { opacity: 1; transform: scale(0.92) rotate(-2deg); filter: blur(0); }
        100% { opacity: 1; transform: scale(1) rotate(-3deg); }
      }

      .invoice-meta-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
        font-size: 12px;
        color: #4b5563;
      }
      .invoice-items-table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 6px;
      }
      .invoice-items-table th {
        background: #f9fafb;
        color: #374151;
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        text-align: left;
        padding: 8px 12px;
        border-bottom: 1px solid #e5e7eb;
      }
      .invoice-items-table td {
        padding: 12px;
        font-size: 13px;
        color: #1f2937;
        border-bottom: 1px solid #f3f4f6;
      }
      .invoice-totals-box {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 6px;
        border-top: 2px solid #e5e7eb;
        padding-top: 12px;
        font-size: 13px;
      }
      .invoice-barcode {
        background: repeating-linear-gradient(90deg, #111, #111 2px, transparent 2px, transparent 4px, #111 4px, #111 7px, transparent 7px, transparent 9px);
        width: 220px;
        height: 38px;
        margin: 0 auto;
      }

      /* Cart Sheet */
      .cart-sheet {
        width: min(92vw, 480px);
        max-height: min(88vh, 660px);
        overflow-y: auto;
        background: #1c1c1e;
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 26px;
        padding: 24px;
        box-shadow: 0 35px 90px rgba(0, 0, 0, 0.9);
        display: flex;
        flex-direction: column;
        gap: 16px;
        animation: opay-slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      }
    `;
    document.head.appendChild(style);
  }

  // Ensure DOM container
  function ensureUI() {
    ensureStyles();
    let ov = document.getElementById('orange-store-overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'orange-store-overlay';
      ov.innerHTML = `
        <div class="orange-window">
          <!-- Global Apple Nav -->
          <div class="apple-global-nav">
            <div class="apple-brand-logo" id="apple-home-btn" title="Orange Flagship Store">
              <span>🍊</span>
              <span style="font-weight:800;letter-spacing:-0.03em;color:#fff;">Orange Store</span>
            </div>
            
            <div class="apple-nav-items" id="apple-nav-items">
              <button type="button" class="apple-nav-item active" data-cat="all">All</button>
              <button type="button" class="apple-nav-item" data-cat="phones">iPhone</button>
              <button type="button" class="apple-nav-item" data-cat="books">Mac</button>
              <button type="button" class="apple-nav-item" data-cat="pads">iPad</button>
              <button type="button" class="apple-nav-item" data-cat="watch">⌚ Watch</button>
              <button type="button" class="apple-nav-item" data-cat="audio">🎧 AirPods</button>
            </div>

            <div style="display:flex;align-items:center;gap:12px;">
              <!-- Shopping Bag Cart Button -->
              <button type="button" class="apple-bag-btn" id="apple-bag-btn" title="View Shopping Bag">
                <span>🛍️ Bag</span>
                <span class="bag-count" id="bag-count-badge">0</span>
              </button>

              <div style="display:flex;align-items:center;gap:6px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);border-radius:999px;padding:4px 12px;font-size:12.5px;">
                <span>🪙</span>
                <span id="orange-wallet-bal" style="font-weight:700;color:#f97316;">500</span>
                <button type="button" id="orange-topup-btn" style="background:#ea580c;border:none;color:#fff;border-radius:8px;padding:1px 6px;font-size:10px;font-weight:700;cursor:pointer;margin-left:4px;">+100</button>
              </div>
              <button type="button" class="opay-close" id="orange-close-btn">&times;</button>
            </div>
          </div>

          <!-- Promo Ribbon -->
          <div class="apple-sub-ribbon">
            <span>✨ Get up to <b>$200 trade-in credit</b> or 🪙50 in Orange Coin rebates when buying any new Orange device.</span>
          </div>

          <div class="orange-body">
            <div class="orange-sidebar" id="orange-sidebar"></div>
            <div class="orange-main-view" id="orange-main-view"></div>
          </div>

          <!-- STICKY BOTTOM ACTION BAR (Clean 2-Button Purchase Flow) -->
          <div class="sticky-buy-bar" id="sticky-buy-bar">
            <div class="sticky-summary">
              <div class="sticky-product-name" id="sticky-prod-name">OrangePhone 18 Pro Max</div>
              <div class="sticky-product-config" id="sticky-prod-desc">Desert Orange Titanium • 256GB</div>
            </div>
            <div class="sticky-pricing">
              <span class="sticky-usd" id="sticky-usd-price">$1,199</span>
              <span class="sticky-coins" id="sticky-coin-price">(🪙 140 Coins)</span>
            </div>
            <div class="sticky-actions-row">
              <button type="button" class="btn-sticky-try" id="sticky-try-btn">⚡ Try / Test</button>
              <!-- 2 MAIN BUTTONS: ADD TO CART & BUY NOW -->
              <button type="button" class="btn-sticky-add-cart" id="sticky-add-cart-btn">
                <span>🛍️</span>
                <span>Add to Cart</span>
              </button>
              <button type="button" class="btn-sticky-buy-now" id="sticky-buy-now-btn">
                <span>💳</span>
                <span>Buy Now</span>
              </button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(ov);

      // Listeners
      document.getElementById('orange-close-btn').onclick = close;
      document.getElementById('orange-topup-btn').onclick = () => {
        const cur = getWalletCoins();
        setWalletCoins(cur + 100);
        SFX.applePay();
        if (window.E2Game && window.E2Game.banner) {
          window.E2Game.banner('+100 Orange Coins', 'Orange Coins are play money for the Orange Store', 1800);
        }
      };

      // Cart bag open
      document.getElementById('apple-bag-btn').onclick = openCartSheet;

      // Sticky Bar Buttons
      document.getElementById('sticky-try-btn').onclick = () => {
        openTestDrive(selectedProduct, selectedColor);
      };
      document.getElementById('sticky-add-cart-btn').onclick = e => {
        addToCart(selectedProduct, selectedColor, selectedStorage, customEngraving, e.currentTarget);
      };
      document.getElementById('sticky-buy-now-btn').onclick = () => {
        openOrderBillSheet([createCartItem(selectedProduct, selectedColor, selectedStorage, customEngraving)]);
      };

      // Navigation Category Filter
      const nav = document.getElementById('apple-nav-items');
      nav.addEventListener('click', e => {
        const btn = e.target.closest('.apple-nav-item');
        if (!btn) return;
        nav.querySelectorAll('.apple-nav-item').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCategory = btn.dataset.cat;
        SFX.keyClick();
        renderSidebar();
      });

      // Escape key
      window.addEventListener('keydown', e => {
        if (e.key === 'Escape' && ov.classList.contains('active')) {
          close();
        }
      });
    }
    updateWalletDisplay();
  }

  // ==========================================================
  // CART & FLYING ANIMATION HELPERS
  // ==========================================================
  function createCartItem(product, color, storage, engraving) {
    const usd = product.usdPrice + (storage ? storage.usdMod : 0);
    const coins = product.coinPrice + (storage ? storage.coinMod : 0);
    return {
      product,
      color,
      storage,
      engraving,
      usd,
      coins,
      timestamp: Date.now()
    };
  }

  function addToCart(product, color, storage, engraving, originEl) {
    const item = createCartItem(product, color, storage, engraving);
    cart.push(item);
    SFX.cartAdd();
    updateWalletDisplay();

    // Trigger cool parabolic fly-to-cart animation!
    if (originEl) {
      animateFlyToCart(originEl, product.icon);
    } else {
      showToast(`✓ Added ${product.name} to your Bag!`);
    }
  }

  function animateFlyToCart(originEl, icon) {
    const bagBtn = document.getElementById('apple-bag-btn');
    if (!bagBtn || !originEl) return;

    const startRect = originEl.getBoundingClientRect();
    const endRect = bagBtn.getBoundingClientRect();

    const flyer = document.createElement('div');
    flyer.className = 'flying-cart-item';
    flyer.style.left = `${startRect.left + startRect.width / 2 - 20}px`;
    flyer.style.top = `${startRect.top + startRect.height / 2 - 20}px`;
    flyer.innerHTML = `
      <div style="font-size:32px;filter:drop-shadow(0 0 16px rgba(234,88,12,0.9));animation:flyer-spin 0.75s ease-in-out;">
        ${icon}
      </div>
    `;
    document.body.appendChild(flyer);

    // Force reflow
    flyer.getBoundingClientRect();

    // Parabolic arc translation
    const dx = endRect.left + endRect.width / 2 - (startRect.left + startRect.width / 2);
    const dy = endRect.top + endRect.height / 2 - (startRect.top + startRect.height / 2);

    flyer.style.transform = `translate(${dx}px, ${dy}px) scale(0.2)`;
    flyer.style.opacity = '0.3';

    setTimeout(() => {
      flyer.remove();
      // Elastic squash & bounce on Bag
      bagBtn.classList.add('bag-bump');
      spawnSparkleBurst(endRect.left + endRect.width / 2, endRect.top + endRect.height / 2);
      showToast(`✓ Added to your Bag!`);
      setTimeout(() => bagBtn.classList.remove('bag-bump'), 450);
    }, 750);
  }

  function spawnSparkleBurst(x, y) {
    const colors = ['#ea580c', '#f59e0b', '#38bdf8', '#22c55e', '#ffffff'];
    for (let i = 0; i < 10; i++) {
      const p = document.createElement('div');
      p.className = 'sparkle-particle';
      const angle = (i / 10) * Math.PI * 2;
      const dist = 24 + Math.random() * 20;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist;
      const size = 4 + Math.random() * 4;

      p.style.cssText = `
        left: ${x}px;
        top: ${y}px;
        width: ${size}px;
        height: ${size}px;
        background: ${colors[i % colors.length]};
        box-shadow: 0 0 8px ${colors[i % colors.length]};
        --tx: ${tx}px;
        --ty: ${ty}px;
      `;
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 600);
    }
  }

  function spawnConfetti(parentEl) {
    if (!parentEl) return;
    const colors = ['#ea580c', '#38bdf8', '#22c55e', '#f59e0b', '#ec4899', '#ffffff'];
    const rect = parentEl.getBoundingClientRect();
    const originX = rect.width / 2;
    const originY = rect.height / 2;

    for (let i = 0; i < 30; i++) {
      const flake = document.createElement('div');
      flake.className = 'confetti-flake';
      const angle = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * 140;
      const cx = Math.cos(angle) * dist;
      const cy = Math.sin(angle) * dist - 20;
      const rot = Math.random() * 720 - 360;
      const w = 6 + Math.random() * 6;
      const h = 4 + Math.random() * 6;

      flake.style.cssText = `
        left: ${originX}px;
        top: ${originY}px;
        width: ${w}px;
        height: ${h}px;
        background: ${colors[i % colors.length]};
        --cx: ${cx}px;
        --cy: ${cy}px;
        --crot: ${rot}deg;
      `;
      parentEl.appendChild(flake);
      setTimeout(() => flake.remove(), 1200);
    }
  }

  function showToast(msg) {
    const t = document.createElement('div');
    t.style.cssText = `
      position: fixed;
      top: 24px;
      left: 50%;
      transform: translateX(-50%);
      background: #ea580c;
      color: #fff;
      font-weight: 700;
      font-size: 13.5px;
      padding: 10px 22px;
      border-radius: 999px;
      box-shadow: 0 10px 30px rgba(234, 88, 12, 0.5);
      z-index: 10001;
      display: flex;
      align-items: center;
      gap: 8px;
      animation: opay-slide-up 0.25s ease;
    `;
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => {
      t.style.transition = 'opacity 0.3s, transform 0.3s';
      t.style.opacity = '0';
      t.style.transform = 'translateX(-50%) translateY(-10px)';
      setTimeout(() => t.remove(), 350);
    }, 2200);
  }

  // ==========================================================
  // RENDER SIDEBAR PRODUCT CATALOG
  // ==========================================================
  function renderSidebar() {
    const sidebar = document.getElementById('orange-sidebar');
    if (!sidebar) return;
    sidebar.innerHTML = '';

    const list = currentCategory === 'all'
      ? PRODUCTS
      : PRODUCTS.filter(p => p.category === currentCategory);

    list.forEach(p => {
      const card = document.createElement('div');
      card.className = 'orange-prod-card' + (p.id === selectedProduct.id ? ' selected' : '');
      card.innerHTML = `
        <div class="prod-card-top">
          <div class="prod-card-media" style="width:52px;height:52px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:12px;display:flex;align-items:center;justify-content:center;position:relative;flex-shrink:0;overflow:hidden;">
            <img src="${p.image}" class="prod-card-thumb-img" alt="${escapeHtml(p.name)}" style="max-width:88%;max-height:88%;object-fit:contain;display:block;">
            <span class="prod-card-badge-icon">${p.icon}</span>
          </div>
          <div class="prod-card-info">
            <div class="prod-card-title">${escapeHtml(p.name)}</div>
            <div class="prod-card-tag">${escapeHtml(p.tagline)}</div>
            <div class="prod-card-price-row">
              <span class="prod-usd-price">$${p.usdPrice.toLocaleString()}</span>
              <span class="prod-coin-price">or 🪙 ${p.coinPrice} Coins</span>
            </div>
          </div>
        </div>
        <div class="prod-card-actions">
          <button type="button" class="btn-card-try" data-pid="${p.id}">⚡ Try</button>
          <button type="button" class="btn-card-buy" data-pid="${p.id}">Buy $${p.usdPrice}</button>
        </div>
      `;

      card.onclick = e => {
        if (e.target.classList.contains('btn-card-try')) {
          e.stopPropagation();
          selectedProduct = p;
          selectedColor = p.colors[0];
          selectedStorage = p.storages[0];
          renderSidebar();
          openTestDrive(p, selectedColor);
          return;
        }
        if (e.target.classList.contains('btn-card-buy')) {
          e.stopPropagation();
          selectedProduct = p;
          selectedColor = p.colors[0];
          selectedStorage = p.storages[0];
          renderSidebar();
          openOrderBillSheet([createCartItem(p, selectedColor, selectedStorage, customEngraving)]);
          return;
        }
        selectedProduct = p;
        selectedColor = p.colors[0];
        selectedStorage = p.storages[0];
        showBackView = false;
        SFX.keyClick();
        sidebar.querySelectorAll('.orange-prod-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        renderMainView();
      };

      sidebar.appendChild(card);
    });

    if (!list.some(p => p.id === selectedProduct.id) && list.length > 0) {
      selectedProduct = list[0];
      selectedColor = selectedProduct.colors[0];
      selectedStorage = selectedProduct.storages[0];
      showBackView = false;
    }
    renderMainView();
  }

  // ==========================================================
  // RENDER MAIN CONFIGURATOR STAGE WITH 3D HOVER TILT & GLARE
  // ==========================================================
  function renderMainView() {
    const view = document.getElementById('orange-main-view');
    if (!view || !selectedProduct) return;

    const p = selectedProduct;
    const finalUsd = getEffectiveUsd();
    const finalCoins = getEffectiveCoins();

    // Update Sticky Bottom Bar
    const stName = document.getElementById('sticky-prod-name');
    const stDesc = document.getElementById('sticky-prod-desc');
    const stUsd = document.getElementById('sticky-usd-price');
    const stCoins = document.getElementById('sticky-coin-price');
    if (stName) stName.textContent = p.name;
    if (stDesc) stDesc.textContent = `${selectedColor.name} • ${selectedStorage.label}`;
    if (stUsd) stUsd.textContent = `$${finalUsd.toLocaleString()}`;
    if (stCoins) stCoins.textContent = `(🪙 ${finalCoins} Coins)`;

    view.innerHTML = `
      <!-- Top Hero Header -->
      <div class="main-hero-bar">
        <div class="hero-title-col">
          <span class="hero-badge">${escapeHtml(p.badge)}</span>
          <span class="hero-name">${escapeHtml(p.name)}</span>
          <span class="hero-headline">${escapeHtml(p.headline)}</span>
        </div>
        <div class="hero-pricing-box">
          <span class="hero-usd-tag">$${finalUsd.toLocaleString()}</span>
          <span class="hero-coin-tag">or 🪙 ${finalCoins} Orange Coins</span>
        </div>
      </div>

      <!-- Photorealistic Device Stage Viewport with 3D Tilt & Glare -->
      <div class="device-stage-box" id="device-stage-box" style="min-height:480px;height:480px;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;">
        <div class="device-light-glare" id="device-light-glare"></div>

        ${p.hasBackView ? `
          <div class="view-toggle-pills" style="position:absolute;top:16px;z-index:10;display:flex;gap:6px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.1);border-radius:20px;padding:4px;box-shadow:0 4px 12px rgba(0,0,0,0.3);">
            <button type="button" class="btn-view-toggle ${!showBackView ? 'active' : ''}" id="toggle-front-view">Front Display</button>
            <button type="button" class="btn-view-toggle ${showBackView ? 'active' : ''}" id="toggle-back-view">Back &amp; Camera</button>
          </div>
        ` : ''}
        
        <div id="device-svg-container" style="width:100%;min-height:400px;height:400px;display:flex;align-items:center;justify-content:center;">
          ${renderDeviceGraphic(p, selectedColor, showBackView, customEngraving)}
        </div>
      </div>

      <!-- Color Options Section -->
      <div class="config-section">
        <div class="config-header">
          <span class="config-title">COLOR FINISH</span>
          <span class="config-val" id="color-name-display">${escapeHtml(selectedColor.name)}</span>
        </div>
        <div class="color-swatches-row">
          ${p.colors.map((c, i) => `
            <div class="swatch-btn ${c.name === selectedColor.name ? 'active' : ''}" 
                 style="background:${c.hex}" 
                 title="${escapeHtml(c.name)}" 
                 data-idx="${i}"></div>
          `).join('')}
        </div>
      </div>

      <!-- Storage Capacity Tiers -->
      <div class="config-section">
        <div class="config-header">
          <span class="config-title">STORAGE CAPACITY</span>
          <span class="config-val">${escapeHtml(selectedStorage.label)}</span>
        </div>
        <div class="storage-grid">
          ${p.storages.map((s, i) => `
            <div class="storage-card ${s.label === selectedStorage.label ? 'active' : ''}" data-idx="${i}">
              <div class="storage-label">${escapeHtml(s.label)}</div>
              <div class="storage-cost">${s.usdMod > 0 ? '+$' + s.usdMod : 'Included'}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Free Laser Engraving -->
      <div class="config-section">
        <div class="config-header">
          <span class="config-title">PERSONALIZED LASER ENGRAVING</span>
          <span style="font-size:12px;color:#22c55e;font-weight:700;">FREE</span>
        </div>
        <div class="engrave-box">
          <input type="text" 
                 class="engrave-input" 
                 id="engrave-input-el" 
                 placeholder="Type your name or clan (e.g. ⚡ HARSH ⚡)" 
                 maxlength="20"
                 value="${escapeHtml(customEngraving)}" />
          <button type="button" class="btn-engrave-apply" id="btn-apply-engrave">Preview</button>
        </div>
      </div>

      <!-- Technical Specifications -->
      <div class="config-section" style="margin-bottom:20px;">
        <div class="config-header">
          <span class="config-title">⚙️ TECHNICAL SPECIFICATIONS</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(220px, 1fr));gap:12px;margin-top:4px;">
          ${p.specs.map(s => `
            <div style="background:rgba(255,255,255,0.03);padding:10px 14px;border-radius:10px;border:1px solid rgba(255,255,255,0.06);">
              <div style="font-size:11px;color:#8e8e93;text-transform:uppercase;font-weight:700;margin-bottom:2px;">${escapeHtml(s.k)}</div>
              <div style="font-size:13px;color:#ffffff;font-weight:500;">${escapeHtml(s.v)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    // 3D Gyroscope Mouse Tilt on Stage
    const stage = view.querySelector('#device-stage-box');
    const container = view.querySelector('#device-svg-container');
    const glare = view.querySelector('#device-light-glare');
    if (stage && container) {
      stage.onmousemove = e => {
        const r = stage.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const cx = r.width / 2;
        const cy = r.height / 2;
        const rotX = -((y - cy) / cy) * 14;
        const rotY = ((x - cx) / cx) * 14;
        container.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.025)`;
        if (glare) {
          glare.style.setProperty('--gx', `${(x / r.width) * 100}%`);
          glare.style.setProperty('--gy', `${(y / r.height) * 100}%`);
          glare.style.opacity = '1';
        }
      };
      stage.onmouseleave = () => {
        container.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)';
        if (glare) glare.style.opacity = '0';
      };
    }

    // View toggles with 3D Flip
    const btnFront = document.getElementById('toggle-front-view');
    const btnBack = document.getElementById('toggle-back-view');
    if (btnFront) {
      btnFront.onclick = () => {
        if (!showBackView) return;
        if (container) container.classList.add('flip-3d');
        SFX.keyClick();
        setTimeout(() => {
          showBackView = false;
          renderMainView();
        }, 220);
      };
    }
    if (btnBack) {
      btnBack.onclick = () => {
        if (showBackView) return;
        if (container) container.classList.add('flip-3d');
        SFX.keyClick();
        setTimeout(() => {
          showBackView = true;
          renderMainView();
        }, 220);
      };
    }

    // Color swatches click
    view.querySelectorAll('.swatch-btn').forEach(btn => {
      btn.onclick = () => {
        const idx = parseInt(btn.dataset.idx, 10);
        selectedColor = p.colors[idx];
        SFX.keyClick();
        renderMainView();
      };
    });

    // Storage pills click
    view.querySelectorAll('.storage-card').forEach(card => {
      card.onclick = () => {
        const idx = parseInt(card.dataset.idx, 10);
        selectedStorage = p.storages[idx];
        SFX.keyClick();
        renderMainView();
      };
    });

    // Engraving preview with auto flip
    const engInput = document.getElementById('engrave-input-el');
    const engBtn = document.getElementById('btn-apply-engrave');
    if (engBtn && engInput) {
      const applyEng = () => {
        customEngraving = engInput.value.trim();
        showBackView = true;
        SFX.keyClick();
        renderMainView();
      };
      engBtn.onclick = applyEng;
      engInput.onkeydown = e => {
        if (e.key === 'Enter') applyEng();
      };
    }
  }

  // ==========================================================
  // SHOPPING BAG SHEET
  // ==========================================================
  function openCartSheet() {
    const sub = document.createElement('div');
    sub.className = 'orange-modal-backdrop';

    if (cart.length === 0) {
      sub.innerHTML = `
        <div class="cart-sheet" style="align-items:center;text-align:center;padding:40px 24px;">
          <div style="font-size:48px;margin-bottom:12px;">🛍️</div>
          <div style="font-size:20px;font-weight:800;color:#fff;">Your Bag is Empty</div>
          <div style="font-size:13px;color:#8e8e93;margin-top:6px;max-width:300px;">
            Explore our line of OrangePhones, Macs, Watches, and iPads to add items to your bag.
          </div>
          <button type="button" class="btn-sticky-buy-now" id="cart-continue-btn" style="margin-top:24px;">
            Continue Shopping
          </button>
        </div>
      `;
      document.body.appendChild(sub);
      sub.querySelector('#cart-continue-btn').onclick = () => sub.remove();
      return;
    }

    let totalUsd = cart.reduce((sum, item) => sum + item.usd, 0);
    let totalCoins = cart.reduce((sum, item) => sum + item.coins, 0);

    sub.innerHTML = `
      <div class="cart-sheet">
        <div class="bill-sheet-header">
          <div class="bill-title">
            <span>🛍️ Review your Bag</span>
            <span style="font-size:13px;color:#a1a1a6;">(${cart.length} item${cart.length > 1 ? 's' : ''})</span>
          </div>
          <button type="button" class="opay-close" id="cart-close-btn">&times;</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;max-height:300px;overflow-y:auto;">
          ${cart.map((item, idx) => `
            <div style="background:rgba(255,255,255,0.04);border-radius:14px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;">
              <div style="display:flex;align-items:center;gap:12px;">
                <img src="${item.product.image}" style="width:40px;height:40px;object-fit:contain;background:rgba(255,255,255,0.05);border-radius:8px;padding:2px;flex-shrink:0;">
                <div>
                  <div style="font-weight:700;color:#fff;font-size:14px;">${item.product.icon} ${escapeHtml(item.product.name)}</div>
                  <div style="font-size:11.5px;color:#8e8e93;">${escapeHtml(item.color.name)} • ${escapeHtml(item.storage.label)}</div>
                  ${item.engraving ? `<div style="font-size:11px;color:#ea580c;">Engraved: "${escapeHtml(item.engraving)}"</div>` : ''}
                </div>
              </div>
              <div style="text-align:right;">
                <div style="font-size:14px;font-weight:800;color:#22c55e;">$${item.usd.toLocaleString()}</div>
                <button type="button" data-del="${idx}" style="background:none;border:none;color:#ef4444;font-size:11px;cursor:pointer;padding:2px 0;">Remove</button>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="bill-table" style="margin-top:4px;">
          <div class="bill-row">
            <span>Bag Subtotal:</span>
            <span>$${totalUsd.toLocaleString()} USD</span>
          </div>
          <div class="bill-row">
            <span>OrangeCare+ Protection:</span>
            <span style="color:#22c55e;">FREE</span>
          </div>
          <div class="bill-row total">
            <span>Total Bill:</span>
            <span>$${totalUsd.toLocaleString()} USD</span>
          </div>
        </div>

        <button type="button" class="btn-sticky-buy-now" id="cart-checkout-btn" style="width:100%;padding:14px;justify-content:center;border-radius:16px;">
          Proceed to Order Bill &amp; Pay ($${totalUsd.toLocaleString()})
        </button>
      </div>
    `;
    document.body.appendChild(sub);

    sub.querySelector('#cart-close-btn').onclick = () => sub.remove();
    sub.querySelectorAll('[data-del]').forEach(btn => {
      btn.onclick = () => {
        const i = parseInt(btn.dataset.del, 10);
        cart.splice(i, 1);
        updateWalletDisplay();
        sub.remove();
        openCartSheet();
      };
    });

    sub.querySelector('#cart-checkout-btn').onclick = () => {
      sub.remove();
      openOrderBillSheet([...cart]);
    };
  }

  // ==========================================================
  // STEP 1: ITEM ORDER BILL & REVIEW SHEET
  // ==========================================================
  function openOrderBillSheet(itemsToBuy) {
    if (!itemsToBuy || itemsToBuy.length === 0) return;

    SFX.keyClick();

    const sub = document.createElement('div');
    sub.className = 'orange-modal-backdrop';

    const totalUsd = itemsToBuy.reduce((s, it) => s + it.usd, 0);
    const totalCoins = itemsToBuy.reduce((s, it) => s + it.coins, 0);
    const coins = getWalletCoins();

    let playerName = 'HARSH';
    try {
      if (window.E2Game && window.E2Game.S && window.E2Game.S.id) {
        playerName = window.E2Game.S.id.toUpperCase();
      }
    } catch (e) {}

    sub.innerHTML = `
      <div class="order-bill-sheet">
        <div class="bill-sheet-header">
          <div class="bill-title">
            <span>🧾 Review Order &amp; Bill</span>
          </div>
          <button type="button" class="opay-close" id="bill-close-btn">&times;</button>
        </div>

        <!-- Bill Breakdown Table -->
        <div class="bill-table">
          <div style="font-size:11px;font-weight:700;color:#ea580c;letter-spacing:1px;text-transform:uppercase;">Order Items (${itemsToBuy.length})</div>
          ${itemsToBuy.map(it => `
            <div class="bill-row main" style="align-items:center;">
              <div style="display:flex;align-items:center;gap:10px;">
                <img src="${it.product.image}" style="width:36px;height:36px;object-fit:contain;background:rgba(255,255,255,0.06);border-radius:8px;padding:2px;flex-shrink:0;">
                <span>${it.product.icon} ${escapeHtml(it.product.name)}</span>
              </div>
              <span style="color:#22c55e;">$${it.usd.toLocaleString()}</span>
            </div>
            <div class="bill-row" style="font-size:11.5px;margin-top:-6px;">
              <span>Finish: ${escapeHtml(it.color.name)} • ${escapeHtml(it.storage.label)}</span>
              <span>🪙 ${it.coins} Coins</span>
            </div>
            ${it.engraving ? `<div class="bill-row" style="font-size:11px;color:#f97316;"><span>Laser Engraving: "${escapeHtml(it.engraving)}"</span><span>$0.00</span></div>` : ''}
          `).join('')}

          <div style="border-top:1px solid rgba(255,255,255,0.08);margin-top:6px;padding-top:8px;"></div>
          
          <div class="bill-row">
            <span>Shipping &amp; Delivery:</span>
            <span style="color:#22c55e;">FREE Express Pickup</span>
          </div>
          <div class="bill-row">
            <span>OrangeCare+ Warranty (2 Years):</span>
            <span style="color:#22c55e;">Included ($0.00)</span>
          </div>
          <div class="bill-row">
            <span>Estimated Sales Tax:</span>
            <span>$0.00 (E2 Duty Free)</span>
          </div>
          <div class="bill-row total">
            <span>Total Bill:</span>
            <span>$${totalUsd.toLocaleString()} USD</span>
          </div>
        </div>

        <!-- Payment Method Preview Card -->
        <div style="display:flex;flex-direction:column;gap:6px;">
          <div style="display:flex;justify-content:space-between;font-size:12px;color:#a1a1a6;">
            <span>Payment Method</span>
            <span>Orange Coins: <b>🪙 ${coins}</b></span>
          </div>
          <div style="background:#27272a;border:1px solid #3f3f46;border-radius:14px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;">
            <div style="display:flex;align-items:center;gap:12px;">
              <span style="font-size:24px;">💳</span>
              <div>
                <div style="font-weight:700;color:#fff;font-size:13px;">Orange Titanium Card</div>
                <div style="font-size:11px;color:#a1a1a6;">${escapeHtml(playerName)} •••• 8492</div>
              </div>
            </div>
            <span style="font-size:12px;color:#22c55e;font-weight:700;">Ready to Pay</span>
          </div>
        </div>

        <button type="button" class="btn-sticky-buy-now" id="btn-proceed-card-pay" style="width:100%;padding:14px;justify-content:center;border-radius:16px;font-size:15px;">
          Pay Bill with Orange Card ($${totalUsd.toLocaleString()})
        </button>
      </div>
    `;
    document.body.appendChild(sub);

    sub.querySelector('#bill-close-btn').onclick = () => sub.remove();
    sub.querySelector('#btn-proceed-card-pay').onclick = () => {
      if (getWalletCoins() < totalCoins) {
        if (window.E2Game && window.E2Game.banner) {
          window.E2Game.banner('Not enough coins', 'This order costs 🪙 ' + totalCoins + ' Orange Coins. Tap +100 in the store header to top up.', 3200);
        }
        return;
      }
      sub.remove();
      openCardPaymentAnimationStage(itemsToBuy, totalUsd, totalCoins, playerName);
    };
  }

  // ==========================================================
  // STEP 2: SMOOTH CARD ANIMATION & TAP CONTAINER
  // ==========================================================
  function openCardPaymentAnimationStage(itemsToBuy, totalUsd, totalCoins, playerName) {
    const sub = document.createElement('div');
    sub.className = 'orange-modal-backdrop';

    sub.innerHTML = `
      <div class="order-bill-sheet" style="align-items:center;text-align:center;">
        <div style="font-size:13px;font-weight:800;color:#ea580c;letter-spacing:1px;text-transform:uppercase;">
          ORANGE PAY TERMINAL
        </div>
        <div style="font-size:24px;font-weight:900;color:#fff;letter-spacing:-0.02em;">
          $${totalUsd.toLocaleString()} USD
        </div>
        <div id="anim-status-text" style="font-size:12px;color:#94a3b8;">
          Holding card near contactless reader...
        </div>

        <!-- Card Stage with Wave Ring -->
        <div class="card-payment-stage">
          <div class="nfc-wave-ring" id="nfc-wave-1"></div>
          <div class="nfc-wave-ring" id="nfc-wave-2" style="animation-delay: 0.3s;"></div>

          <!-- Titanium Card with Holographic Sheen -->
          <div class="animated-titanium-card" id="anim-card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div style="width:34px;height:24px;background:linear-gradient(135deg,#f59e0b,#d97706);border-radius:5px;"></div>
              <div style="font-size:18px;color:#cbd5e1;letter-spacing:2px;">)))</div>
            </div>
            <div>
              <div style="font-size:9px;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;">Cardholder</div>
              <div style="font-weight:800;font-size:14px;color:#fff;">${escapeHtml(playerName)} • E2 WORLD</div>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:flex-end;">
              <div style="font-family:monospace;font-size:13px;color:#e2e8f0;letter-spacing:2px;">•••• 8492</div>
              <div style="font-size:16px;">🍊Pay</div>
            </div>
          </div>
        </div>

        <div id="anim-bio-indicator" style="display:flex;align-items:center;gap:8px;font-size:13px;color:#f97316;font-weight:700;">
          <span style="font-size:20px;animation:opay-pulse 0.7s infinite alternate;">🍊</span>
          <span>Authenticating Citrus ID...</span>
        </div>
      </div>
    `;
    document.body.appendChild(sub);

    const card = sub.querySelector('#anim-card');
    const wave1 = sub.querySelector('#nfc-wave-1');
    const wave2 = sub.querySelector('#nfc-wave-2');
    const statusText = sub.querySelector('#anim-status-text');
    const bioIndicator = sub.querySelector('#anim-bio-indicator');
    const sheetBox = sub.querySelector('.order-bill-sheet');

    // Trigger smooth 3D tilt tap animation
    setTimeout(() => {
      card.classList.add('tap-nfc');
      wave1.classList.add('pulsing');
      wave2.classList.add('pulsing');
      SFX.nfcBeep();
      statusText.textContent = 'Card Detected. Authorizing Contactless Payment...';
    }, 400);

    // After 1.2s: Citrus ID / Biometric Success, Confetti Explosion & Apple Pay Chime
    setTimeout(() => {
      SFX.applePay();
      statusText.innerHTML = '<span style="color:#22c55e;font-weight:800;font-size:14px;">✔ Payment Approved!</span>';
      bioIndicator.innerHTML = '<span style="color:#22c55e;font-size:20px;">✔</span> <span style="color:#22c55e;">Citrus ID Verified • Paid</span>';

      // Confetti burst animation across sheet!
      spawnConfetti(sheetBox);

      // Deduct coins and grant only when the balance covers the bill
      const curCoins = getWalletCoins();
      if (curCoins < totalCoins) {
        if (window.E2Game && window.E2Game.banner) {
          window.E2Game.banner('Not enough coins', 'This order costs 🪙 ' + totalCoins + ' Orange Coins. Tap +100 in the store header to top up.', 3200);
        }
        return;
      }
      setWalletCoins(curCoins - totalCoins);

      // Grant all purchased items to Backpack
      itemsToBuy.forEach(it => {
        grantInventoryItem(it.product, it.color, it.storage);
      });

      // Clear purchased items from Cart
      cart = cart.filter(c => !itemsToBuy.includes(c));
      updateWalletDisplay();

      // Open Step 3 Official Invoice Bill!
      setTimeout(() => {
        sub.remove();
        openOfficialInvoiceSheet(itemsToBuy, totalUsd, totalCoins, playerName);
      }, 1100);
    }, 1500);
  }

  // ==========================================================
  // STEP 3: OFFICIAL TAX INVOICE BILL IN SCREEN WITH STAMP SLAM
  // ==========================================================
  function openOfficialInvoiceSheet(itemsBought, totalUsd, totalCoins, playerName) {
    const sub = document.createElement('div');
    sub.className = 'orange-modal-backdrop';

    const invoiceNum = 'INV-2026-' + Math.floor(100000 + Math.random() * 900000);
    const invoiceDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    sub.innerHTML = `
      <div class="official-invoice-sheet" id="print-invoice-area">
        <!-- Header -->
        <div class="invoice-header-row">
          <div>
            <div class="invoice-brand">
              <span style="font-size:26px;">🍊</span>
              <span>Orange Retail E2 Inc.</span>
            </div>
            <div style="font-size:11.5px;color:#6b7280;margin-top:4px;line-height:1.4;">
              Flagship Store #01 • Main Street, E2 Island<br>
              Tax Registration: E2-ORANGE-TAX-9981<br>
              Support: support@orange.e2
            </div>
          </div>
          <div style="text-align:right;">
            <div class="invoice-stamp" id="invoice-stamp">✔ PAID IN FULL</div>
            <div style="font-size:12px;font-weight:700;color:#111827;margin-top:8px;">INVOICE #${invoiceNum}</div>
            <div style="font-size:11px;color:#6b7280;">Date: ${invoiceDate}</div>
          </div>
        </div>

        <!-- Billed to Meta Grid -->
        <div class="invoice-meta-grid">
          <div>
            <b style="color:#111827;text-transform:uppercase;font-size:11px;letter-spacing:0.5px;">Billed To Customer:</b>
            <div style="font-size:13px;font-weight:700;color:#111827;margin-top:2px;">${escapeHtml(playerName)}</div>
            <div>E2 Citizen ID: #84920</div>
            <div>Payment: Contactless Orange Card (•••• 8492)</div>
          </div>
          <div>
            <b style="color:#111827;text-transform:uppercase;font-size:11px;letter-spacing:0.5px;">Fulfillment Status:</b>
            <div style="color:#16a34a;font-weight:700;font-size:13px;margin-top:2px;">✔ Placed in Backpack Inventory</div>
            <div>OrangeCare+ Active (2 Years Unlimited)</div>
            <div>Delivery Method: Instant Digital Sync</div>
          </div>
        </div>

        <!-- Itemized Table -->
        <table class="invoice-items-table">
          <thead>
            <tr>
              <th>Item Description</th>
              <th>Finish &amp; Specs</th>
              <th style="text-align:center;">Qty</th>
              <th style="text-align:right;">Amount (USD)</th>
            </tr>
          </thead>
          <tbody>
            ${itemsBought.map(it => `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:10px;">
                    <img src="${it.product.image}" style="width:36px;height:36px;object-fit:contain;background:#f8fafc;border-radius:6px;border:1px solid #e2e8f0;padding:2px;flex-shrink:0;">
                    <div>
                      <b>${it.product.icon} ${escapeHtml(it.product.name)}</b>
                      ${it.engraving ? `<div style="font-size:11px;color:#ea580c;">Laser Engraved: "${escapeHtml(it.engraving)}"</div>` : ''}
                    </div>
                  </div>
                </td>
                <td style="color:#6b7280;">${escapeHtml(it.color.name)} • ${escapeHtml(it.storage.label)}</td>
                <td style="text-align:center;">1</td>
                <td style="text-align:right;font-weight:700;">$${it.usd.toLocaleString()}.00</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <!-- Totals Box -->
        <div class="invoice-totals-box">
          <div style="display:flex;justify-content:space-between;width:240px;color:#4b5563;">
            <span>Subtotal:</span>
            <span>$${totalUsd.toLocaleString()}.00</span>
          </div>
          <div style="display:flex;justify-content:space-between;width:240px;color:#16a34a;">
            <span>OrangeCare+ Protection:</span>
            <span>FREE ($0.00)</span>
          </div>
          <div style="display:flex;justify-content:space-between;width:240px;color:#4b5563;">
            <span>Estimated Sales Tax:</span>
            <span>$0.00</span>
          </div>
          <div style="display:flex;justify-content:space-between;width:240px;border-top:1px solid #e5e7eb;padding-top:6px;font-size:16px;font-weight:900;color:#111827;">
            <span>Total Paid:</span>
            <span style="color:#16a34a;">$${totalUsd.toLocaleString()}.00 USD</span>
          </div>
          <div style="font-size:11px;color:#6b7280;width:240px;text-align:right;">(Equivalent: 🪙 ${totalCoins} Orange Coins)</div>
        </div>

        <!-- Security Barcode -->
        <div style="text-align:center;margin-top:8px;">
          <div class="invoice-barcode"></div>
          <div style="font-size:10px;color:#9ca3af;margin-top:4px;letter-spacing:2px;">* ${invoiceNum} *</div>
        </div>

        <!-- Action Buttons -->
        <div style="display:flex;gap:12px;margin-top:10px;">
          <button type="button" class="btn-sticky-try" id="btn-print-invoice" style="flex:1;background:#f3f4f6;color:#111827;border:1px solid #d1d5db;justify-content:center;padding:12px;">
            🖨️ Print / Save Invoice
          </button>
          <button type="button" class="btn-sticky-buy-now" id="btn-invoice-done" style="flex:1.5;justify-content:center;padding:12px;border-radius:14px;background:#16a34a;">
            🎒 Put in Backpack &amp; Keep Exploring
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(sub);

    // Rubber stamp slam animation with tactile sound!
    setTimeout(() => {
      const stamp = sub.querySelector('#invoice-stamp');
      if (stamp) {
        stamp.classList.add('stamped');
        SFX.stampThud();
      }
    }, 320);

    sub.querySelector('#btn-invoice-done').onclick = () => {
      sub.remove();
      close();
    };

    sub.querySelector('#btn-print-invoice').onclick = () => {
      window.print();
    };
  }

  // Grant Item to Game Inventory
  function grantInventoryItem(product, color, storage) {
    try {
      const itemKey = product.itemId || 'orangephone';
      let granted = false;
      if (window.E2Game && window.E2Game.grantItem) {
        granted = window.E2Game.grantItem(itemKey);
      }
      if (window.E2Game && window.E2Game.banner) {
        window.E2Game.banner(`${product.name} Purchased!`, granted ? 'Placed into your Backpack Inventory' : 'Already in your Backpack Inventory', 2800);
      }
    } catch (e) {
      console.warn('Inventory grant notice:', e);
    }
  }

  // ==========================================================
  // INTERACTIVE DEVICE SIMULATOR & TEST DRIVE
  // ==========================================================
  function openTestDrive(product, color) {
    const sub = document.createElement('div');
    sub.className = 'orange-modal-backdrop';

    let simHtml = '';

    if (product.category === 'watch' || product.id === 'orangewatch_ultra') {
      SFX.faceIdScan();
      simHtml = `
        <div style="background:#09090b;border:1px solid rgba(255,255,255,0.12);border-radius:18px;min-height:280px;padding:20px;display:flex;flex-direction:column;align-items:center;gap:16px;">
          <div style="position:relative;width:140px;height:140px;border-radius:50%;background:#18181b;border:3px solid #ea580c;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 0 25px rgba(234,88,12,0.4);">
            <div style="font-size:28px;font-weight:900;color:#fff;" id="watch-sim-clock">09:41</div>
            <div style="font-size:11px;color:#ea580c;font-weight:700;">❤️ 72 BPM</div>
            <div style="font-size:10px;color:#38bdf8;">🧭 340° NNW • 49m</div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:8px;width:100%;max-width:320px;">
            <button type="button" class="btn-card-try" id="watch-btn-hr" style="flex-direction:column;padding:8px;">
              <span style="font-size:20px;">❤️</span>
              <span style="font-size:10px;">ECG Pulse</span>
            </button>
            <button type="button" class="btn-card-try" id="watch-btn-sw" style="flex-direction:column;padding:8px;">
              <span style="font-size:20px;">⏱️</span>
              <span style="font-size:10px;">Stopwatch</span>
            </button>
            <button type="button" class="btn-card-try" id="watch-btn-depth" style="flex-direction:column;padding:8px;">
              <span style="font-size:20px;">🌊</span>
              <span style="font-size:10px;">Depth 40m</span>
            </button>
          </div>

          <div id="watch-app-result" style="font-size:12px;color:#22c55e;font-weight:700;text-align:center;">
            Always-On 3000 nits Retina Display Active
          </div>
        </div>
      `;
    } else if (product.category === 'phones') {
      SFX.faceIdScan();
      simHtml = `
        <div style="background:#09090b;border:1px solid rgba(255,255,255,0.12);border-radius:18px;min-height:280px;padding:16px;display:flex;flex-direction:column;align-items:center;gap:14px;">
          <div style="background:#000;border:1px solid #333;border-radius:14px;padding:6px 14px;display:flex;align-items:center;gap:8px;box-shadow:0 0 12px rgba(234,88,12,0.4);">
            <span style="font-size:12px;">🍊</span>
            <span style="font-size:11px;color:#f97316;font-weight:700;">OrangeOS 18 • Interactive</span>
          </div>

          <div style="display:grid;grid-template-columns:repeat(4, 1fr);gap:10px;width:100%;max-width:320px;margin-top:6px;">
            <button type="button" class="sim-app-btn" id="app-camera" style="background:#1c1917;border:1px solid #333;border-radius:14px;padding:12px;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;">
              <span style="font-size:26px;">📸</span>
              <span style="font-size:10px;font-weight:600;">Camera</span>
            </button>
            <button type="button" class="sim-app-btn" id="app-music" style="background:#1c1917;border:1px solid #333;border-radius:14px;padding:12px;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;">
              <span style="font-size:26px;">🎵</span>
              <span style="font-size:10px;font-weight:600;">Music</span>
            </button>
            <button type="button" class="sim-app-btn" id="app-calc" style="background:#1c1917;border:1px solid #333;border-radius:14px;padding:12px;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;">
              <span style="font-size:26px;">🔢</span>
              <span style="font-size:10px;font-weight:600;">Calculator</span>
            </button>
            <button type="button" class="sim-app-btn" id="app-citrus" style="background:#1c1917;border:1px solid #333;border-radius:14px;padding:12px;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;">
              <span style="font-size:26px;">🍊</span>
              <span style="font-size:10px;font-weight:600;">Citrus AI</span>
            </button>
          </div>

          <div id="sim-app-viewport" style="width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:14px;text-align:center;min-height:80px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;">
            <div style="font-size:13.5px;font-weight:700;color:#22c55e;">✨ Tap any app above to test drive!</div>
            <div style="font-size:11px;color:#8e8e93;">A18 Pro Silicon with Hardware-Accelerated Ray Tracing</div>
          </div>
        </div>
      `;
    } else if (product.category === 'books') {
      SFX.macStartup();
      simHtml = `
        <div style="background:#020617;font-family:monospace;padding:14px;border-radius:18px;min-height:260px;">
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:12px;">
            <span style="width:10px;height:10px;border-radius:50%;background:#ef4444;display:inline-block;"></span>
            <span style="width:10px;height:10px;border-radius:50%;background:#f59e0b;display:inline-block;"></span>
            <span style="width:10px;height:10px;border-radius:50%;background:#10b981;display:inline-block;"></span>
            <span style="color:#94a3b8;font-size:11px;margin-left:8px;">orange@e2-island ~ % Terminal</span>
          </div>
          <div id="terminal-log" style="font-size:12px;color:#38bdf8;line-height:1.6;max-height:160px;overflow-y:auto;">
            <div>[M4 Ultra] 24-Core CPU active. 60-Core GPU ready.</div>
            <div style="color:#22c55e;">✔ E2 World 2D Engine compiled in 0.14s</div>
            <div style="color:#f59e0b;">Tap buttons below to test performance!</div>
          </div>
          <div style="display:flex;gap:6px;margin-top:14px;">
            <button type="button" class="btn-card-try" id="btn-term-bench" style="flex:1;">⚡ Run Speed Benchmark</button>
            <button type="button" class="btn-card-try" id="btn-term-build" style="flex:1;">🔨 Compile Game Assets</button>
          </div>
        </div>
      `;
    } else if (product.category === 'pads') {
      SFX.keyClick();
      simHtml = `
        <div style="background:#09090b;padding:12px;border-radius:18px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span style="font-size:12px;font-weight:700;color:#fff;">✏️ Draw with Orange Pencil Pro</span>
            <div style="display:flex;gap:6px;">
              <span class="pencil-color-dot" data-col="#ea580c" style="width:18px;height:18px;border-radius:50%;background:#ea580c;cursor:pointer;border:2px solid #fff;"></span>
              <span class="pencil-color-dot" data-col="#38bdf8" style="width:18px;height:18px;border-radius:50%;background:#38bdf8;cursor:pointer;"></span>
              <span class="pencil-color-dot" data-col="#22c55e" style="width:18px;height:18px;border-radius:50%;background:#22c55e;cursor:pointer;"></span>
              <span class="pencil-color-dot" data-col="#ffffff" style="width:18px;height:18px;border-radius:50%;background:#ffffff;cursor:pointer;"></span>
            </div>
          </div>
          <canvas id="pad-drawing-canvas" width="460" height="180" style="width:100%;height:180px;background:#111;border-radius:10px;touch-action:none;cursor:crosshair;border:1px solid #333;"></canvas>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
            <span style="font-size:11px;color:#8e8e93;">Drag pointer to sketch with haptic feedback!</span>
            <button type="button" class="btn-card-try" id="btn-clear-canvas" style="flex:none;padding:4px 12px;">🧹 Clear</button>
          </div>
        </div>
      `;
    } else {
      SFX.spatialSweep();
      simHtml = `
        <div style="background:radial-gradient(circle, rgba(234,88,12,0.25), #09090b 70%);border-radius:18px;padding:24px;display:flex;flex-direction:column;align-items:center;gap:14px;">
          <div style="font-size:52px;animation:opay-pulse 1.2s ease infinite alternate;">🎧</div>
          <div style="font-size:15px;font-weight:800;color:#f97316;">OrangePods Max • Hi-Fi Audio Studio</div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn-card-try" id="btn-anc-toggle">🛡️ Active Noise Cancellation: ON</button>
            <button type="button" class="btn-card-try" id="btn-spatial-sweep">🎵 Test Spatial Audio Sweep</button>
          </div>
        </div>
      `;
    }

    sub.innerHTML = `
      <div style="width:min(94vw, 520px);background:#18181b;border:1px solid rgba(255,255,255,0.16);border-radius:26px;box-shadow:0 35px 90px rgba(0,0,0,0.95);padding:24px;display:flex;flex-direction:column;gap:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div style="font-size:16px;font-weight:700;color:#fff;">⚡ Interactive Demo: ${escapeHtml(product.name)}</div>
          <button type="button" class="opay-close" id="sim-close-btn">&times;</button>
        </div>
        ${simHtml}
        <button type="button" class="btn-sticky-buy-now" id="sim-buy-btn" style="width:100%;padding:13px;font-size:14px;border-radius:14px;justify-content:center;">
          Buy Now • $${product.usdPrice.toLocaleString()} (🪙 ${product.coinPrice} Coins)
        </button>
      </div>
    `;
    document.body.appendChild(sub);

    sub.querySelector('#sim-close-btn').onclick = () => sub.remove();
    sub.querySelector('#sim-buy-btn').onclick = () => {
      sub.remove();
      openOrderBillSheet([createCartItem(product, color, product.storages[0], customEngraving)]);
    };

    // Watch simulator actions
    if (product.category === 'watch' || product.id === 'orangewatch_ultra') {
      const res = sub.querySelector('#watch-app-result');
      sub.querySelector('#watch-btn-hr').onclick = () => {
        SFX.faceIdScan();
        res.innerHTML = '<span style="color:#ef4444;">❤️ Measuring ECG... Normal Sinus Rhythm (74 BPM)</span>';
      };
      sub.querySelector('#watch-btn-sw').onclick = () => {
        SFX.keyClick();
        res.innerHTML = '<span style="color:#f59e0b;">⏱️ Stopwatch: 00:04.28 (Split Lap 1)</span>';
      };
      sub.querySelector('#watch-btn-depth').onclick = () => {
        SFX.keyClick();
        res.innerHTML = '<span style="color:#38bdf8;">🌊 Oceanic+ Water Temp: 22°C • Depth: 12.4m</span>';
      };
    }

    // Phone Apps
    if (product.category === 'phones') {
      const vp = sub.querySelector('#sim-app-viewport');
      sub.querySelector('#app-camera').onclick = () => {
        SFX.cameraSnap();
        vp.innerHTML = `
          <div style="font-size:30px;">📸</div>
          <div style="font-weight:700;color:#fff;">48MP Fusion Photo Captured!</div>
          <div style="font-size:11px;color:#22c55e;">Saved to Camera Roll in ProRAW with Photonic Engine</div>
        `;
      };
      sub.querySelector('#app-music').onclick = () => {
        SFX.keyClick();
        vp.innerHTML = `
          <div style="font-size:26px;">🎵</div>
          <div style="font-weight:700;color:#f97316;">Now Playing: Citrus Waves (Remix)</div>
          <div style="font-size:11px;color:#94a3b8;">Lossless Spatial Audio • Dolby Atmos</div>
        `;
      };
      sub.querySelector('#app-calc').onclick = () => {
        SFX.keyClick();
        vp.innerHTML = `
          <div style="font-size:15px;font-weight:800;color:#fff;background:#262626;padding:8px 16px;border-radius:8px;">
            18 Pro Max × 2 = <span style="color:#22c55e;">$2,398 USD</span>
          </div>
        `;
      };
      sub.querySelector('#app-citrus').onclick = () => {
        SFX.faceIdScan();
        vp.innerHTML = `
          <div style="font-size:24px;">🍊</div>
          <div style="font-weight:700;color:#fff;">"Welcome to E2 Island, Harsh!"</div>
          <div style="font-size:11px;color:#ea580c;">On-device 16-Core Neural Engine ready.</div>
        `;
      };
    }

    // Mac Terminal
    if (product.category === 'books') {
      const log = sub.querySelector('#terminal-log');
      sub.querySelector('#btn-term-bench').onclick = () => {
        SFX.keyClick();
        const div = document.createElement('div');
        div.style.color = '#22c55e';
        div.textContent = `[BENCHMARK] Single-Core: 4,120 pts | Multi-Core: 26,850 pts (Record High!)`;
        log.appendChild(div);
        log.scrollTop = log.scrollHeight;
      };
      sub.querySelector('#btn-term-build').onclick = () => {
        SFX.keyClick();
        const div = document.createElement('div');
        div.style.color = '#f59e0b';
        div.textContent = `[BUILD] Transpiled 14 JavaScript modules in 85ms!`;
        log.appendChild(div);
        log.scrollTop = log.scrollHeight;
      };
    }

    // Pad Drawing
    if (product.category === 'pads') {
      const cv = sub.querySelector('#pad-drawing-canvas');
      if (cv) {
        const ctx = cv.getContext('2d');
        ctx.strokeStyle = '#ea580c';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        let drawing = false;

        const getXY = e => {
          const rect = cv.getBoundingClientRect();
          return [e.clientX - rect.left, e.clientY - rect.top];
        };

        cv.onpointerdown = e => {
          drawing = true;
          const [x, y] = getXY(e);
          ctx.beginPath();
          ctx.moveTo(x, y);
          SFX.keyClick();
        };
        cv.onpointermove = e => {
          if (!drawing) return;
          const [x, y] = getXY(e);
          ctx.lineTo(x, y);
          ctx.stroke();
        };
        cv.onpointerup = () => { drawing = false; };

        sub.querySelectorAll('.pencil-color-dot').forEach(dot => {
          dot.onclick = () => {
            ctx.strokeStyle = dot.dataset.col;
            SFX.keyClick();
            sub.querySelectorAll('.pencil-color-dot').forEach(d => d.style.border = 'none');
            dot.style.border = '2px solid #fff';
          };
        });

        sub.querySelector('#btn-clear-canvas').onclick = () => {
          ctx.clearRect(0, 0, cv.width, cv.height);
          SFX.keyClick();
        };
      }
    }

    // AirPods ANC
    if (product.category === 'audio') {
      const ancBtn = sub.querySelector('#btn-anc-toggle');
      let ancOn = true;
      ancBtn.onclick = () => {
        ancOn = !ancOn;
        SFX.faceIdScan();
        ancBtn.textContent = ancOn ? '🛡️ Active Noise Cancellation: ON' : '📢 Transparency Mode: ACTIVE';
      };
      sub.querySelector('#btn-spatial-sweep').onclick = () => {
        SFX.spatialSweep();
      };
    }
  }

  // ==========================================================
  // PUBLIC API & OPEN/CLOSE HANDLERS
  // ==========================================================
  function open(category = 'all') {
    ensureUI();
    const ov = document.getElementById('orange-store-overlay');
    if (!ov) return;

    if (category && category !== 'all') {
      currentCategory = category;
      const nav = document.getElementById('apple-nav-items');
      if (nav) {
        nav.querySelectorAll('.apple-nav-item').forEach(b => {
          b.classList.toggle('active', b.dataset.cat === category);
        });
      }
    } else {
      currentCategory = 'all';
    }

    renderSidebar();
    ov.classList.add('active');
    if (!startupChordPlayed) {
      startupChordPlayed = true;
      SFX.macStartup();
    }
  }

  function close() {
    const ov = document.getElementById('orange-store-overlay');
    if (ov) ov.classList.remove('active');
  }

  function interact(actionTag, spot) {
    if (actionTag === 'orange_demo_books' || actionTag === 'orange_demo_studio') {
      open('books');
    } else if (actionTag === 'orange_demo_phones') {
      open('phones');
    } else if (actionTag === 'orange_demo_pads') {
      open('pads');
    } else if (actionTag === 'orange_demo_watch') {
      open('watch');
    } else if (actionTag === 'orange_demo_audio' || actionTag === 'orange_demo_acc') {
      open('audio');
    } else {
      open('all');
    }
  }

  return {
    open,
    close,
    interact,
    PRODUCTS,
    SFX,
    addToCart,
    openOrderBillSheet,
    openCartSheet
  };
})();
