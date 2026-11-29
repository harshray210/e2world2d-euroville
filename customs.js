/* E2 World 2D - E2 Customs Monster Truck Garage & Tuning System */
window.E2Customs = (() => {
  const BODY_COLORS = [
    { id: 'stock_blue', name: 'Electric Blue (Stock)', hex: '#2f6fe0', price: 400, finish: 'Factory Metallic', desc: 'Dave original island stock royal blue' },
    { id: 'flame_red', name: 'Flame Red', hex: '#e02828', price: 450, finish: 'High-Gloss Enamel', desc: 'Fiery racing red with deep glossy clearcoat' },
    { id: 'toxic_green', name: 'Toxic Green', hex: '#22c55e', price: 450, finish: 'Neon Pearl', desc: 'Vibrant radioactive lime green pearl' },
    { id: 'midnight_black', name: 'Midnight Black', hex: '#141418', price: 450, finish: 'Gloss Onyx', desc: 'Stealth black with mirror reflection' },
    { id: 'sunset_orange', name: 'Sunset Orange', hex: '#ea580c', price: 450, finish: 'Tangerine Pearl', desc: 'Warm island horizon sunset orange' },
    { id: 'electric_purple', name: 'Electric Purple', hex: '#9333ea', price: 450, finish: 'Violet Metallic', desc: 'Deep ultraviolet with metallic flake' },
    { id: 'bumblebee_gold', name: 'Bumblebee Gold', hex: '#eab308', price: 480, finish: '24K Liquid Gold', desc: 'Showstopper metallic yellow gold' },
    { id: 'hot_pink', name: 'Hot Pink', hex: '#ec4899', price: 450, finish: 'Miami Neon', desc: 'Ultra-bright high-octane Miami pink' },
    { id: 'snow_white', name: 'Snow White', hex: '#f8fafc', price: 420, finish: 'Alpine Gloss', desc: 'Crisp clean triple-coat arctic white' },
    { id: 'gunmetal', name: 'Gunmetal Grey', hex: '#4b5563', price: 420, finish: 'Brushed Titanium', desc: 'Industrial dark satin titanium steel' }
  ];

  const WHEEL_COLORS = [
    { id: 'chrome', name: 'Chrome Silver', hex: '#e2e8f0', price: 280, finish: 'Polished Alloy', desc: 'Classic mirror chrome high-shine alloy' },
    { id: 'gold', name: 'Metallic Gold', hex: '#ffd700', price: 320, finish: '24K Gold Plated', desc: 'The famous island gold-plated rims' },
    { id: 'neon_cyan', name: 'Neon Cyan', hex: '#06b6d4', price: 300, finish: 'Anodized Cyan', desc: 'Glowing electric cyan anodized finish' },
    { id: 'hot_orange', name: 'Hot Orange', hex: '#ff6600', price: 300, finish: 'Lava Powdercoat', desc: 'High-visibility fluorescent hot orange' },
    { id: 'matte_black', name: 'Matte Black', hex: '#1a1a1a', price: 280, finish: 'Satin Powdercoat', desc: 'Tactical blacked-out zero-glare rims' },
    { id: 'crimson', name: 'Crimson Red', hex: '#dc2626', price: 300, finish: 'Candy Apple Red', desc: 'Deep racing red with clear topcoat' },
    { id: 'neon_violet', name: 'Neon Violet', hex: '#a855f7', price: 300, finish: 'Cosmic Purple', desc: 'Electric purple pearl rim coat' },
    { id: 'lime_neon', name: 'Lime Neon', hex: '#84cc16', price: 300, finish: 'Dayglo Green', desc: 'Acid lime high-contrast wheel rings' }
  ];

  const TUNES = [
    { id: 'tune_stock', name: 'Factory 6.2L V8 Tune', price: 0, desc: 'Balanced factory fuel & ignition map' },
    { id: 'tune_stage1', name: 'Stage 1 Cam & Headers', price: 150, desc: '+45 HP, throaty idle rumble & faster launch' },
    { id: 'tune_turbo', name: 'Twin-Screw Blower & Dyno', price: 350, desc: '+110 HP, instant torque & supercharger whine' },
    { id: 'tune_nitro', name: 'Nitrous Oxide Dual-Bottle Kit', price: 500, desc: '+180 HP, purge valves & monster top-end boost' }
  ];

  let selectedBody = BODY_COLORS[0];
  let selectedWheel = WHEEL_COLORS[0];
  let selectedTune = TUNES[0];
  let currentPreviewAngle = 0; // 0: down (front), 1: side, 2: dr (3/4 angle), 3: up (rear)
  let activeTab = 'body';
  let autoRotateInterval = null;
  let audioCtx = null;
  let inCustomsState = false;
  let lastPillKey = null;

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

  const SFX = {
    wrench() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      for (let i = 0; i < 9; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140 + Math.random() * 80, now + i * 0.035);
        gain.gain.setValueAtTime(0.12, now + i * 0.035);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.035 + 0.03);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.035);
        osc.stop(now + i * 0.035 + 0.035);
      }
    },
    spray() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const bufSize = Math.floor(ctx.sampleRate * 0.45);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * 0.2;
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(3200, now);
      filter.Q.setValueAtTime(1.8, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.45);
    },
    register() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [1046, 1318, 1567, 2093].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.06);
        gain.gain.setValueAtTime(0.18, now + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.5);
      });
    },
    engineRev() {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(65, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.35);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.8);
      gain.gain.setValueAtTime(0.02, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.88);
    }
  };

  function getMonsterTruck() {
    if (!window.E2Game || !E2Game.cars) return null;
    return E2Game.cars.find(c => c.kind === 'monster') || null;
  }

  function syncFromCurrentTruck() {
    const mt = getMonsterTruck();
    if (!mt) return;
    const curBodyHex = (mt.body || '#2f6fe0').toLowerCase();
    const curWheelHex = (mt.accent || '#f8e4b1').toLowerCase();
    const foundB = BODY_COLORS.find(c => c.hex.toLowerCase() === curBodyHex);
    if (foundB) selectedBody = foundB;
    const foundW = WHEEL_COLORS.find(c => c.hex.toLowerCase() === curWheelHex);
    if (foundW) selectedWheel = foundW;
  }

  function showToast(msg) {
    const t = document.getElementById('e2-customs-toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2800);
  }

  function ensureStyles() {
    if (document.getElementById('e2-customs-styles')) return;
    const style = document.createElement('style');
    style.id = 'e2-customs-styles';
    style.textContent = `
      #e2-customs-toast {
        position: fixed;
        top: 24px;
        left: 50%;
        transform: translateX(-50%) translateY(-20px);
        background: rgba(15, 15, 26, 0.96);
        border: 1px solid #f59e0b;
        color: #fef3c7;
        padding: 10px 22px;
        border-radius: 9999px;
        font-family: ui-rounded, system-ui, sans-serif;
        font-size: 13px;
        font-weight: 600;
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.6);
        z-index: 10005;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.25s ease, transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      }
      #e2-customs-toast.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
      #e2-customs-overlay, #e2-customs-bill-overlay {
        position: fixed;
        inset: 0;
        background: rgba(8, 8, 16, 0.82);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        z-index: 10002;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        animation: customsFade 0.2s ease-out;
      }
      #e2-customs-overlay[hidden], #e2-customs-bill-overlay[hidden] {
        display: none !important;
      }
      @keyframes customsFade { from { opacity: 0; } to { opacity: 1; } }
      .customs-card {
        background: #141420;
        border: 2px solid #2d2d42;
        border-radius: 14px;
        width: 100%;
        max-width: 820px;
        max-height: 90vh;
        display: flex;
        flex-direction: column;
        color: #f1f5f9;
        font-family: system-ui, -apple-system, sans-serif;
        box-shadow: 0 24px 60px rgba(0,0,0,0.8);
        overflow: hidden;
      }
      .customs-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 20px;
        background: #1a1a2b;
        border-bottom: 2px solid #2a2a3e;
      }
      .customs-title-group h2 {
        margin: 0;
        font-size: 17px;
        font-weight: 800;
        letter-spacing: 0.5px;
        color: #f59e0b;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .customs-title-group small {
        color: #94a3b8;
        font-size: 11px;
      }
      .customs-close-btn {
        background: #26263b;
        border: 1px solid #3c3c58;
        color: #cbd5e1;
        width: 32px;
        height: 32px;
        border-radius: 8px;
        font-size: 18px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.15s;
      }
      .customs-close-btn:hover { background: #e02828; color: #fff; }
      .customs-body {
        display: flex;
        flex-direction: row;
        gap: 20px;
        padding: 18px;
        overflow-y: auto;
      }
      @media (max-width: 720px) {
        .customs-body { flex-direction: column; }
      }
      .customs-preview-pane {
        flex: 1.1;
        display: flex;
        flex-direction: column;
        align-items: center;
        background: #0d0d16;
        border: 1px solid #262638;
        border-radius: 12px;
        padding: 16px;
      }
      .preview-canvas-wrap {
        width: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 180px;
      }
      #customs-preview-canvas {
        background: radial-gradient(circle at 50% 55%, #1f2338 0%, #0c0d16 80%);
        border: 1px solid #2a2d45;
        border-radius: 10px;
        box-shadow: inset 0 0 20px rgba(0,0,0,0.6);
      }
      .preview-controls {
        display: flex;
        gap: 6px;
        margin-top: 12px;
        width: 100%;
        justify-content: center;
      }
      .ang-btn {
        background: #1b1b2a;
        border: 1px solid #32324e;
        color: #cbd5e1;
        font-size: 11px;
        font-weight: 700;
        padding: 5px 10px;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.15s;
      }
      .ang-btn.active, .ang-btn:hover {
        background: #f59e0b;
        color: #111;
        border-color: #f59e0b;
      }
      .preview-truck-specs {
        margin-top: 14px;
        width: 100%;
        font-size: 11.5px;
        color: #94a3b8;
        background: #13131f;
        padding: 10px;
        border-radius: 8px;
        border: 1px solid #202030;
      }
      .preview-truck-specs div { margin-bottom: 4px; display: flex; justify-content: space-between; }
      .preview-truck-specs div b { color: #f1f5f9; }
      .sound-test-bar {
        display: flex;
        gap: 8px;
        margin-top: 10px;
        width: 100%;
      }
      .snd-btn {
        flex: 1;
        background: #232338;
        border: 1px solid #383856;
        color: #e2e8f0;
        font-size: 11px;
        font-weight: 700;
        padding: 6px;
        border-radius: 6px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
      }
      .snd-btn:hover { background: #33334f; color: #fff; }
      .customs-options-pane {
        flex: 1.4;
        display: flex;
        flex-direction: column;
      }
      .customs-tabs {
        display: flex;
        gap: 6px;
        border-bottom: 2px solid #2a2a3c;
        padding-bottom: 8px;
        margin-bottom: 12px;
      }
      .tab-btn {
        background: #1c1c2b;
        border: 1px solid #313149;
        color: #94a3b8;
        font-size: 12px;
        font-weight: 700;
        padding: 7px 12px;
        border-radius: 8px;
        cursor: pointer;
      }
      .tab-btn.active {
        background: #f59e0b;
        color: #0f172a;
        border-color: #f59e0b;
      }
      .swatch-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
        gap: 10px;
        max-height: 250px;
        overflow-y: auto;
        padding-right: 4px;
      }
      .swatch-card {
        background: #181827;
        border: 2px solid #27273d;
        border-radius: 8px;
        padding: 8px;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        transition: transform 0.12s, border-color 0.12s;
      }
      .swatch-card:hover { transform: translateY(-2px); border-color: #f59e0b; }
      .swatch-card.active {
        border-color: #f59e0b;
        background: #23202e;
        box-shadow: 0 0 10px rgba(245, 158, 11, 0.3);
      }
      .swatch-circle {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 2px solid #fff;
        box-shadow: 0 2px 6px rgba(0,0,0,0.5);
        margin-bottom: 6px;
      }
      .swatch-name { font-size: 11.5px; font-weight: 700; color: #f8fafc; }
      .swatch-sub { font-size: 10px; color: #94a3b8; margin: 2px 0; }
      .swatch-price { font-size: 11px; font-weight: 800; color: #38bdf8; }
      .customs-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 20px;
        background: #161624;
        border-top: 2px solid #242438;
      }
      .total-due-badge {
        display: flex;
        flex-direction: column;
      }
      .total-due-badge small { font-size: 10.5px; color: #94a3b8; text-transform: uppercase; font-weight: 700; }
      .total-due-badge span { font-size: 20px; font-weight: 900; color: #f59e0b; font-family: monospace; }
      .customs-actions {
        display: flex;
        gap: 10px;
      }
      .btn-bill {
        background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
        border: none;
        color: #0f172a;
        font-size: 13.5px;
        font-weight: 800;
        padding: 10px 20px;
        border-radius: 8px;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
        box-shadow: 0 4px 14px rgba(245, 158, 11, 0.4);
      }
      .btn-bill:hover { filter: brightness(1.1); transform: translateY(-1px); }
      .btn-secondary {
        background: #232338;
        border: 1px solid #3a3a55;
        color: #cbd5e1;
        font-size: 12.5px;
        font-weight: 700;
        padding: 8px 14px;
        border-radius: 8px;
        cursor: pointer;
      }
      .btn-secondary:hover { background: #2f2f4a; color: #fff; }
      /* Official Repair Work Order & Invoice */
      .invoice-card {
        background: #fffdf5;
        color: #1a1a24;
        border-radius: 6px;
        width: 100%;
        max-width: 480px;
        box-shadow: 0 20px 50px rgba(0,0,0,0.85);
        border: 1px solid #d4c5a3;
        font-family: 'Courier New', Courier, monospace;
        padding: 24px;
        position: relative;
        overflow: hidden;
      }
      .invoice-header {
        border-bottom: 2px dashed #998a68;
        padding-bottom: 12px;
        margin-bottom: 14px;
        text-align: center;
      }
      .invoice-header h1 {
        margin: 0;
        font-size: 18px;
        font-weight: 900;
        letter-spacing: 1px;
      }
      .invoice-header p {
        margin: 3px 0 0 0;
        font-size: 11px;
        color: #554a33;
      }
      .invoice-meta {
        font-size: 11px;
        display: flex;
        justify-content: space-between;
        margin-bottom: 12px;
        border-bottom: 1px solid #e5d8b8;
        padding-bottom: 8px;
      }
      .invoice-table {
        width: 100%;
        font-size: 12px;
        border-collapse: collapse;
        margin-bottom: 14px;
      }
      .invoice-table th {
        text-align: left;
        border-bottom: 1px solid #b8a67d;
        padding: 4px 0;
      }
      .invoice-table td {
        padding: 5px 0;
      }
      .invoice-table td.amt {
        text-align: right;
        font-weight: 700;
      }
      .invoice-totals {
        border-top: 2px dashed #998a68;
        padding-top: 10px;
        font-size: 12px;
      }
      .invoice-totals div {
        display: flex;
        justify-content: space-between;
        margin-bottom: 3px;
      }
      .invoice-totals .grand-total {
        font-size: 16px;
        font-weight: 900;
        border-top: 1px solid #998a68;
        padding-top: 6px;
        margin-top: 6px;
      }
      .invoice-stamp {
        position: absolute;
        top: 40%;
        left: 20%;
        transform: rotate(-16deg) scale(0);
        border: 4px solid #15803d;
        color: #15803d;
        padding: 10px 24px;
        font-size: 26px;
        font-weight: 900;
        letter-spacing: 2px;
        text-transform: uppercase;
        border-radius: 8px;
        opacity: 0;
        pointer-events: none;
        transition: transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.4), opacity 0.25s ease;
      }
      .invoice-stamp.stamped {
        transform: rotate(-16deg) scale(1);
        opacity: 0.95;
      }
      .invoice-actions {
        display: flex;
        gap: 10px;
        margin-top: 18px;
      }
      .invoice-actions button {
        flex: 1;
        font-family: system-ui, sans-serif;
        font-weight: 700;
        padding: 10px;
        border-radius: 6px;
        cursor: pointer;
      }
      .btn-pay-now {
        background: #15803d;
        border: none;
        color: #fff;
        font-size: 13.5px;
      }
      .btn-pay-now:hover { background: #166534; }
      .btn-back-tune {
        background: #e2d7ba;
        border: 1px solid #b8a67d;
        color: #332b1a;
      }
    `;
    document.head.appendChild(style);
  }

  function ensureUI() {
    ensureStyles();

    // The Customize Truck button is #bCustoms in index.html, driven by game.js and pollRoom below. No second pill is created here.

    // Toast
    if (!document.getElementById('e2-customs-toast')) {
      const toast = document.createElement('div');
      toast.id = 'e2-customs-toast';
      document.body.appendChild(toast);
    }

    // Studio Modal
    if (!document.getElementById('e2-customs-overlay')) {
      const ov = document.createElement('div');
      ov.id = 'e2-customs-overlay';
      ov.hidden = true;
      ov.innerHTML = `
        <div class="customs-card">
          <div class="customs-header">
            <div class="customs-title-group">
              <h2><span>🔧</span> E2 CUSTOMS &bull; MONSTER TRUCK GARAGE</h2>
              <small>Bay #2 Lift &bull; 802 Main Street &bull; High-Performance Island Tuning</small>
            </div>
            <button class="customs-close-btn" type="button" onclick="window.E2Customs.close()">&times;</button>
          </div>
          <div class="customs-body">
            <!-- Left: Turntable Preview -->
            <div class="customs-preview-pane">
              <div class="preview-canvas-wrap">
                <canvas id="customs-preview-canvas" width="220" height="180"></canvas>
              </div>
              <div class="preview-controls">
                <button class="ang-btn active" type="button" onclick="window.E2Customs.setAngle(0, this)">Front</button>
                <button class="ang-btn" type="button" onclick="window.E2Customs.setAngle(1, this)">Side</button>
                <button class="ang-btn" type="button" onclick="window.E2Customs.setAngle(2, this)">3/4</button>
                <button class="ang-btn" type="button" onclick="window.E2Customs.setAngle(3, this)">Rear</button>
                <button class="ang-btn" type="button" onclick="window.E2Customs.toggleRotate(this)">⟲ Spin</button>
              </div>
              <div class="preview-truck-specs" id="customs-specs-box"></div>
              <div class="sound-test-bar">
                <button class="snd-btn" type="button" onclick="window.E2Customs.SFX.engineRev()"><span>🔊</span> Rev V8</button>
                <button class="snd-btn" type="button" onclick="window.E2Customs.SFX.spray()"><span>💨</span> Spray Paint</button>
                <button class="snd-btn" type="button" onclick="window.E2Customs.SFX.wrench()"><span>🔩</span> Impact Gun</button>
              </div>
            </div>
            <!-- Right: Swatch Options -->
            <div class="customs-options-pane">
              <div class="customs-tabs">
                <button class="tab-btn active" id="tab-btn-body" type="button" onclick="window.E2Customs.switchTab('body')">🎨 Body Paint</button>
                <button class="tab-btn" id="tab-btn-wheels" type="button" onclick="window.E2Customs.switchTab('wheels')">🛞 Wheel Rims</button>
                <button class="tab-btn" id="tab-btn-tune" type="button" onclick="window.E2Customs.switchTab('tune')">⚡ Engine Upgrades</button>
              </div>
              <div class="swatch-grid" id="customs-swatch-grid"></div>
            </div>
          </div>
          <div class="customs-footer">
            <div class="total-due-badge">
              <small>Estimated Estimate</small>
              <span id="customs-est-total">$730.00</span>
            </div>
            <div class="customs-actions">
              <button class="btn-secondary" type="button" onclick="window.E2Customs.pullTruckToBay()">🚚 Pull Truck to Bay</button>
              <button class="btn-bill" type="button" onclick="window.E2Customs.openInvoice()">🧾 View Work Order & Invoice</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(ov);
    }

    // Bill / Invoice Modal
    if (!document.getElementById('e2-customs-bill-overlay')) {
      const bov = document.createElement('div');
      bov.id = 'e2-customs-bill-overlay';
      bov.hidden = true;
      bov.innerHTML = `
        <div class="invoice-card">
          <div class="invoice-stamp" id="e2-invoice-stamp">PAID &amp; APPLIED</div>
          <div class="invoice-header">
            <h1>E2 CUSTOMS SPEED SHOP</h1>
            <p>802 Main Street &bull; Garage Bay #2 &bull; E2 Island</p>
            <p style="font-size:10px; color:#776;">LICENSED AUTOMOTIVE TUNING &bull; OFFICIAL INVOICE</p>
          </div>
          <div class="invoice-meta" id="invoice-meta-box"></div>
          <table class="invoice-table">
            <thead>
              <tr><th>ITEM / SERVICE DESCRIPTION</th><th style="text-align:right;">AMOUNT</th></tr>
            </thead>
            <tbody id="invoice-item-tbody"></tbody>
          </table>
          <div class="invoice-totals" id="invoice-totals-box"></div>
          <div class="invoice-actions" id="invoice-actions-box">
            <button class="btn-back-tune" type="button" onclick="window.E2Customs.closeInvoice()">↩ Back to Tuning</button>
            <button class="btn-pay-now" type="button" id="btn-pay-invoice" onclick="window.E2Customs.payInvoice()">💳 Pay &amp; Apply Modifications</button>
          </div>
        </div>
      `;
      document.body.appendChild(bov);
    }
  }

  function renderPreview() {
    const canvas = document.getElementById('customs-preview-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Angle mapping
    // 0: col 0 (down), 1: col 2 (left), 2: col 4 (dr diagonal), 3: col 1 (up)
    const colMap = [0, 2, 4, 1];
    const col = colMap[currentPreviewAngle] || 0;

    let tile = null;
    if (window.E2Art && E2Art.recolorMonster) {
      tile = E2Art.recolorMonster(col, selectedBody.hex, selectedWheel.hex);
    }

    // Bounding boxes for monster truck
    const BB = [[24, 8, 208, 240], [24, 8, 208, 240], [8, 26, 240, 204], [8, 24, 240, 207], [8, 18, 240, 220], [8, 23, 240, 209], [8, 22, 240, 212], [8, 20, 240, 216]];
    const [bx, by, bw, bh] = BB[col];

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(canvas.width / 2, canvas.height - 24, 60, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    if (tile) {
      ctx.imageSmoothingEnabled = false;
      const targetW = col === 2 ? 140 : 110;
      const scale = targetW / bw;
      const targetH = bh * scale;
      const dx = (canvas.width - targetW) / 2;
      const dy = canvas.height - 28 - targetH;
      ctx.drawImage(tile, bx, by, bw, bh, dx, dy, targetW, targetH);
    }

    // Update specs box
    const specs = document.getElementById('customs-specs-box');
    if (specs) {
      specs.innerHTML = `
        <div><span>Body Paint:</span> <b>${selectedBody.name}</b></div>
        <div><span>Wheel Rims:</span> <b>${selectedWheel.name}</b></div>
        <div><span>Engine Tune:</span> <b>${selectedTune.name}</b></div>
      `;
    }

    // Update est total
    const est = document.getElementById('customs-est-total');
    if (est) {
      const tot = selectedBody.price + selectedWheel.price + selectedTune.price + 35 + 160;
      est.textContent = '$' + tot.toFixed(2);
    }
  }

  function switchTab(tab) {
    activeTab = tab;
    ['body', 'wheels', 'tune'].forEach(t => {
      const b = document.getElementById('tab-btn-' + t);
      if (b) b.classList.toggle('active', t === tab);
    });

    const grid = document.getElementById('customs-swatch-grid');
    if (!grid) return;
    grid.innerHTML = '';

    if (tab === 'body') {
      BODY_COLORS.forEach(c => {
        const card = document.createElement('div');
        card.className = 'swatch-card' + (c.id === selectedBody.id ? ' active' : '');
        card.innerHTML = `
          <div class="swatch-circle" style="background:${c.hex};"></div>
          <div class="swatch-name">${c.name}</div>
          <div class="swatch-sub">${c.finish}</div>
          <div class="swatch-price">$${c.price}</div>
        `;
        card.onclick = () => {
          selectedBody = c;
          SFX.spray();
          switchTab('body');
          renderPreview();
        };
        grid.appendChild(card);
      });
    } else if (tab === 'wheels') {
      WHEEL_COLORS.forEach(w => {
        const card = document.createElement('div');
        card.className = 'swatch-card' + (w.id === selectedWheel.id ? ' active' : '');
        card.innerHTML = `
          <div class="swatch-circle" style="background:${w.hex};border-color:#e2e8f0;"></div>
          <div class="swatch-name">${w.name}</div>
          <div class="swatch-sub">${w.finish}</div>
          <div class="swatch-price">$${w.price}</div>
        `;
        card.onclick = () => {
          selectedWheel = w;
          SFX.wrench();
          switchTab('wheels');
          renderPreview();
        };
        grid.appendChild(card);
      });
    } else if (tab === 'tune') {
      TUNES.forEach(t => {
        const card = document.createElement('div');
        card.className = 'swatch-card' + (t.id === selectedTune.id ? ' active' : '');
        card.style.gridColumn = 'span 2';
        card.style.alignItems = 'flex-start';
        card.style.textAlign = 'left';
        card.innerHTML = `
          <div style="display:flex;justify-content:space-between;width:100%;align-items:center;">
            <div class="swatch-name" style="font-size:13px;">${t.name}</div>
            <div class="swatch-price" style="font-size:13px;">+$${t.price}</div>
          </div>
          <div class="swatch-sub" style="font-size:11px;margin-top:4px;">${t.desc}</div>
        `;
        card.onclick = () => {
          selectedTune = t;
          SFX.engineRev();
          switchTab('tune');
          renderPreview();
        };
        grid.appendChild(card);
      });
    }
  }

  function setAngle(ang, btn) {
    currentPreviewAngle = ang;
    if (autoRotateInterval) {
      clearInterval(autoRotateInterval);
      autoRotateInterval = null;
    }
    const btns = document.querySelectorAll('.ang-btn');
    btns.forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderPreview();
  }

  function toggleRotate(btn) {
    if (autoRotateInterval) {
      clearInterval(autoRotateInterval);
      autoRotateInterval = null;
      btn.classList.remove('active');
    } else {
      btn.classList.add('active');
      autoRotateInterval = setInterval(() => {
        currentPreviewAngle = (currentPreviewAngle + 1) % 4;
        const colBtns = document.querySelectorAll('.ang-btn');
        colBtns.forEach((b, idx) => { if (idx < 4) b.classList.toggle('active', idx === currentPreviewAngle); });
        renderPreview();
      }, 1400);
    }
  }

  function open(spotType) {
    ensureUI();
    syncFromCurrentTruck();
    const ov = document.getElementById('e2-customs-overlay');
    if (!ov) return;
    ov.hidden = false;
    if (spotType === 'customs_wheels') switchTab('wheels');
    else if (spotType === 'customs_tune') switchTab('tune');
    else switchTab('body');
    renderPreview();
  }

  function close() {
    const ov = document.getElementById('e2-customs-overlay');
    if (ov) ov.hidden = true;
    if (autoRotateInterval) {
      clearInterval(autoRotateInterval);
      autoRotateInterval = null;
    }
  }

  function openInvoice() {
    const bov = document.getElementById('e2-customs-bill-overlay');
    if (!bov) return;
    bov.hidden = false;

    const stamp = document.getElementById('e2-invoice-stamp');
    if (stamp) stamp.classList.remove('stamped');

    const actions = document.getElementById('invoice-actions-box');
    if (actions) {
      actions.innerHTML = `
        <button class="btn-back-tune" type="button" onclick="window.E2Customs.closeInvoice()">↩ Back to Tuning</button>
        <button class="btn-pay-now" type="button" id="btn-pay-invoice" onclick="window.E2Customs.payInvoice()">💳 Pay &amp; Apply Modifications</button>
      `;
    }

    const orderNum = 'WO-' + Math.floor(1000 + Math.random() * 9000);
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    let clientName = 'Dave';
    try {
      if (window.E2Game && E2Game.S && E2Game.S.id) {
        clientName = (window.E2Chars && E2Chars.CAST && E2Chars.CAST[E2Game.S.id] && E2Chars.CAST[E2Game.S.id].name) || E2Game.S.id;
      }
    } catch (e) {}

    const meta = document.getElementById('invoice-meta-box');
    if (meta) {
      meta.innerHTML = `
        <div>
          <div><b>ORDER:</b> ${orderNum}</div>
          <div><b>DATE:</b> ${dateStr} ${timeStr}</div>
        </div>
        <div style="text-align:right;">
          <div><b>CUSTOMER:</b> ${clientName}</div>
          <div><b>VEHICLE:</b> 1988 E2 Monster 4x4</div>
        </div>
      `;
    }

    const tbody = document.getElementById('invoice-item-tbody');
    const supplies = 35.00;
    const labor = 160.00;
    const subtotal = selectedBody.price + selectedWheel.price + selectedTune.price + supplies + labor;

    if (tbody) {
      tbody.innerHTML = `
        <tr><td>Custom Body Respray (${selectedBody.name})</td><td class="amt">$${selectedBody.price.toFixed(2)}</td></tr>
        <tr><td>Wheel Powdercoat (${selectedWheel.name})</td><td class="amt">$${selectedWheel.price.toFixed(2)}</td></tr>
        <tr><td>${selectedTune.name}</td><td class="amt">$${selectedTune.price.toFixed(2)}</td></tr>
        <tr><td>Shop Supplies, Paint Masking &amp; Hazmat</td><td class="amt">$${supplies.toFixed(2)}</td></tr>
        <tr><td>Certified Master Mechanic Labor (2.0h)</td><td class="amt">$${labor.toFixed(2)}</td></tr>
      `;
    }

    const totals = document.getElementById('invoice-totals-box');
    if (totals) {
      totals.innerHTML = `
        <div><span>SUBTOTAL:</span> <b>$${subtotal.toFixed(2)}</b></div>
        <div><span>ISLAND DUTY-FREE TAX (0.0%):</span> <b>$0.00</b></div>
        <div class="grand-total"><span>TOTAL CHARGES DUE:</span> <span>$${subtotal.toFixed(2)}</span></div>
      `;
    }
  }

  function closeInvoice() {
    const bov = document.getElementById('e2-customs-bill-overlay');
    if (bov) bov.hidden = true;
  }

  function payInvoice() {
    const stamp = document.getElementById('e2-invoice-stamp');
    if (stamp) stamp.classList.add('stamped');

    // Sequential SFX
    SFX.wrench();
    setTimeout(() => SFX.spray(), 300);
    setTimeout(() => SFX.register(), 800);
    setTimeout(() => SFX.engineRev(), 1400);

    // Apply to Monster Truck in Game
    const mt = getMonsterTruck();
    if (mt) {
      mt.body = selectedBody.hex;
      mt.accent = selectedWheel.hex;
      mt._modT = Date.now();
      if (window.E2Art && E2Art.car) {
        mt.spr = E2Art.car('monster', mt.body, mt.accent);
      }
    }

    // Save to localStorage
    try {
      localStorage.setItem('e2w2d-monster-customs', JSON.stringify({
        body: selectedBody.hex,
        accent: selectedWheel.hex,
        tune: selectedTune.name,
        time: Date.now()
      }));
    } catch (e) {}

    // Broadcast over MQTT to peers
    if (window.E2NetSyncCustoms) {
      E2NetSyncCustoms(selectedBody.hex, selectedWheel.hex);
    }

    // Change action buttons to close
    const actions = document.getElementById('invoice-actions-box');
    if (actions) {
      actions.innerHTML = `
        <button class="btn-pay-now" style="background:#15803d;width:100%;" type="button" onclick="window.E2Customs.closeAllAndDrive()">
          ✅ Modifications Installed! Take Truck to Streets
        </button>
      `;
    }

    const total = selectedBody.price + selectedWheel.price + selectedTune.price + 35 + 160;
    if (window.E2Game && E2Game.banner) {
      E2Game.banner('Monster Truck Upgraded!', 'E2 Customs &bull; ' + selectedBody.name + ' &bull; $' + total.toFixed(2), 3800);
    }
    showToast('🚗 Modifications installed! Monster truck paint & rims updated.');
  }

  function closeAllAndDrive() {
    closeInvoice();
    close();
  }

  function pullTruckToBay() {
    const mt = getMonsterTruck();
    const G = window.E2Game;
    if (!mt || !G) return;
    const rm = G.room && G.room();
    if (!rm || rm.id !== 'customs') {
      showToast('Step inside E2 Customs first to pull truck to the bay.');
      return;
    }
    const truckInUse = !!((G.P && (G.P.car === mt || G.P.ride === mt)) || mt.remote);
    if (truckInUse) {
      showToast('Monster truck is in use right now. It cannot be pulled to the bay while someone is driving it.');
      if (G.banner) G.banner('Truck In Use', 'The monster truck is being driven. Wait until it is parked to pull it to the bay.', 3000);
      return;
    }
    // Place truck in tuning bay on the lift (x: 814, y: 340)
    mt.room = rm;
    mt.x = 814;
    mt.y = 340;
    mt.dir = 3;
    mt.v = 0;
    SFX.engineRev();
    showToast('🚚 Monster truck rolled onto Tuning Bay Lift 1!');
    if (G.banner) G.banner('Truck on Bay Lift!', 'Monster truck ready for tuning & test drive', 3000);
    close();
  }

    function pollRoom() {
    const G = window.E2Game;
    if (!G) return;
    const rm = G.room && G.room();
    const isC = !!(rm && rm.id === 'customs');

    const pillKey = isC ? 'customs:show' : 'customs:hide';
    if (pillKey !== lastPillKey) {
      lastPillKey = pillKey;
      const pill = document.getElementById('bCustoms');
      if (pill) {
        pill.hidden = !isC;
        pill.style.display = isC ? 'inline-flex' : 'none';
      }
    }

    if (isC !== inCustomsState) {
      inCustomsState = isC;
      if (isC) {
        showToast('🔧 Welcome to E2 Customs! Press C or interact with any bay to customize.');
      } else {
        close();
        closeInvoice();
      }
    }
  }

  // Keyboard shortcut: T opens E2 Customs when inside
    window.addEventListener('keydown', e => {
    if (e.key === 't' || e.key === 'T' || e.key === 'c' || e.key === 'C') {
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) return;
      const G = window.E2Game;
      if (!G) return;
      const rm = G.room && G.room();
      const isC = !!(rm && rm.id === 'customs');
      if (!isC) return; // ONLY inside E2 Customs

      const ov = document.getElementById('e2-customs-overlay');
      const bov = document.getElementById('e2-customs-bill-overlay');
      if (bov && !bov.hidden) { closeInvoice(); return; }
      if (ov && !ov.hidden) { close(); return; }
      open();
      e.preventDefault();
    }
  });

  setInterval(pollRoom, 100);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureUI);
  } else {
    ensureUI();
  }

  return {
    BODY_COLORS,
    WHEEL_COLORS,
    TUNES,
    SFX,
    open,
    close,
    openInvoice,
    closeInvoice,
    payInvoice,
    closeAllAndDrive,
    setAngle,
    toggleRotate,
    switchTab,
    pullTruckToBay
  };
})();
