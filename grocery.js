window.E2Grocery = (() => {
  const GROCERY_ITEMS = {
    grocery_apple: { id: 'apple', name: 'Crispy Red Apple', price: 2.00, icon: '🍎', aisle: 'Produce (West Stand)' },
    grocery_banana: { id: 'banana', name: 'Sweet Bananas', price: 3.00, icon: '🍌', aisle: 'Produce (West Stand)' },
    grocery_carrots: { id: 'carrots', name: 'Garden Carrots', price: 2.00, icon: '🥕', aisle: 'Produce (Center Bin)' },
    grocery_grapes: { id: 'grapes', name: 'Sweet Grapes', price: 4.00, icon: '🍇', aisle: 'Produce (Center Bin)' },
    grocery_broccoli: { id: 'broccoli', name: 'Fresh Broccoli', price: 3.00, icon: '🥦', aisle: 'Produce (East Stand)' },
    grocery_peppers: { id: 'peppers', name: 'Bell Peppers', price: 2.50, icon: '🌶️', aisle: 'Produce (East Stand)' },
    grocery_strawberries: { id: 'strawberries', name: 'Strawberries', price: 4.50, icon: '🍓', aisle: 'Produce (East Stand)' },
    grocery_baguette: { id: 'baguette', name: 'Warm Baguette', price: 3.50, icon: '🥖', aisle: 'Bakery Wall' },
    grocery_milk: { id: 'milk', name: 'Fresh Milk', price: 4.00, icon: '🥛', aisle: 'Dairy Cooler' },
    grocery_cheese: { id: 'cheese', name: 'Aged Cheddar', price: 5.50, icon: '🧀', aisle: 'Deli Cooler' },
    grocery_juice: { id: 'juice', name: 'Fruit Juice', price: 3.00, icon: '🧃', aisle: 'Drinks Cooler' },
    grocery_pasta: { id: 'pasta', name: 'Artisan Pasta', price: 4.00, icon: '🍝', aisle: 'Pantry Shelf' }
  };

  let basket = [];
  try {
    const saved = sessionStorage.getItem('e2w2d-basket');
    if (saved) basket = JSON.parse(saved);
  } catch (e) {}

  let AC = null;
  function getAudioContext() {
    if (window.E2Audio) return window.E2Audio.ctx();
    try { if (window.E2Game && window.E2Game.S && !window.E2Game.S.sound) return null; } catch (e) {}
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) { return null; }
    return AC || null;
  }
  function playAudio(type) {
    try {
      AC = getAudioContext();
      if (!AC) return;
      if (AC.state === 'suspended') AC.resume();
      const t = AC.currentTime;
      if (type === 'pickup') {
        [1046, 1318].forEach((f, i) => {
          const o = AC.createOscillator(), g = AC.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(f, t + i * 0.05);
          g.gain.setValueAtTime(0.09, t + i * 0.05);
          g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.05 + 0.12);
          o.connect(g); g.connect(AC.destination);
          o.start(t + i * 0.05); o.stop(t + i * 0.05 + 0.12);
        });
      } else if (type === 'scan') {
        const o = AC.createOscillator(), g = AC.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(1760, t);
        o.frequency.setValueAtTime(2093, t + 0.04);
        g.gain.setValueAtTime(0.07, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        o.connect(g); g.connect(AC.destination);
        o.start(t); o.stop(t + 0.09);
      } else if (type === 'remove') {
        const o = AC.createOscillator(), g = AC.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(880, t);
        o.frequency.exponentialRampToValueAtTime(440, t + 0.08);
        g.gain.setValueAtTime(0.06, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
        o.connect(g); g.connect(AC.destination);
        o.start(t); o.stop(t + 0.08);
      } else if (type === 'register') {
        [587, 880, 1174, 1760].forEach((f, i) => {
          const o = AC.createOscillator(), g = AC.createGain();
          o.type = 'square';
          o.frequency.setValueAtTime(f, t + i * 0.07);
          g.gain.setValueAtTime(0.06, t + i * 0.07);
          g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.07 + 0.22);
          o.connect(g); g.connect(AC.destination);
          o.start(t + i * 0.07); o.stop(t + i * 0.07 + 0.22);
        });
      } else if (type === 'rustle') {
        const bufSize = AC.sampleRate * 0.25;
        const buf = AC.createBuffer(1, bufSize, AC.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (AC.sampleRate * 0.07));
        }
        const noise = AC.createBufferSource();
        noise.buffer = buf;
        const filter = AC.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(2400, t);
        filter.Q.setValueAtTime(2.5, t);
        const gain = AC.createGain();
        gain.gain.setValueAtTime(0.07, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        noise.connect(filter); filter.connect(gain); gain.connect(AC.destination);
        noise.start(t);
      }
    } catch (e) {}
  }

  function saveBasket() {
    try { sessionStorage.setItem('e2w2d-basket', JSON.stringify(basket)); } catch (e) {}
  }

  function getSummary() {
    const map = new Map();
    let total = 0;
    for (const it of basket) {
      total += it.price;
      const ex = map.get(it.id);
      if (ex) {
        ex.qty++;
        ex.subtotal += it.price;
      } else {
        map.set(it.id, { ...it, qty: 1, subtotal: it.price });
      }
    }
    return { items: Array.from(map.values()), total, count: basket.length };
  }

  let toastTimer = null;
  function showToast(text) {
    ensureUI();
    const t = document.getElementById('e2-grocery-toast');
    if (!t) return;
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.classList.remove('show'); }, 2600);
  }

  function updatePill() {
    ensureUI();
    const p = document.getElementById('e2-grocery-pill');
    if (!p) return;
    const s = getSummary();
    const qtySpan = p.querySelector('.pill-qty');
    const totSpan = p.querySelector('.pill-tot');
    if (qtySpan) qtySpan.textContent = s.count;
    if (totSpan) totSpan.textContent = '$' + s.total.toFixed(2);
    p.classList.remove('bounce');
    void p.offsetWidth;
    p.classList.add('bounce');
  }

  function addItem(key) {
    const it = GROCERY_ITEMS[key];
    if (!it) return;
    basket.push({ ...it, addedAt: Date.now() });
    saveBasket();
    updatePill();
    playAudio('pickup');
    setTimeout(() => playAudio('scan'), 60);
    const s = getSummary();
    showToast(`🛒 Added ${it.name} ($${it.price.toFixed(2)}) · Basket: ${s.count} items ($${s.total.toFixed(2)})`);
  }

  function removeOne(id) {
    const idx = basket.findIndex(it => it.id === id);
    if (idx >= 0) {
      basket.splice(idx, 1);
      saveBasket();
      updatePill();
      playAudio('remove');
      renderCheckoutBody();
    }
  }

  function addOne(id) {
    const key = Object.keys(GROCERY_ITEMS).find(k => GROCERY_ITEMS[k].id === id);
    if (key) {
      addItem(key);
      renderCheckoutBody();
    }
  }

  function clearBasket() {
    basket = [];
    saveBasket();
    updatePill();
    playAudio('remove');
    renderCheckoutBody();
    showToast('🛒 Shopping basket emptied.');
  }

  let uiReady = false;
  function ensureUI() {
    if (uiReady || typeof document === 'undefined') return;
    if (!document.body) return;
    uiReady = true;

    if (!document.getElementById('e2-grocery-styles')) {
      const style = document.createElement('style');
      style.id = 'e2-grocery-styles';
      style.textContent = `
        #e2-grocery-pill {
          position: absolute;
          top: max(56px, calc(env(safe-area-inset-top, 0px) + 54px));
          left: max(14px, calc(env(safe-area-inset-left, 0px) + 14px));
          z-index: 10;
          display: none;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: rgba(16, 36, 72, 0.88);
          border: 1.5px solid rgba(255, 210, 63, 0.65);
          border-radius: 999px;
          color: #fff;
          font-family: var(--ui, system-ui, sans-serif);
          font-size: 13.5px;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 0 8px 24px rgba(8, 18, 40, 0.5), inset 0 1px 0 rgba(255,255,255,0.2);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          transition: transform 0.15s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.25s;
          user-select: none;
          -webkit-user-select: none;
        }
        #e2-grocery-pill:hover {
          transform: translateY(-2px) scale(1.03);
          border-color: #ffd23f;
          background: rgba(22, 48, 96, 0.95);
        }
        #e2-grocery-pill.bounce {
          animation: groceryPillBounce 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.4);
        }
        @keyframes groceryPillBounce {
          0% { transform: scale(1); }
          50% { transform: scale(1.12); }
          100% { transform: scale(1); }
        }
        #e2-grocery-pill .pill-qty {
          background: #ffd23f;
          color: #0f1e3c;
          font-size: 11px;
          font-weight: 900;
          padding: 1px 7px;
          border-radius: 999px;
        }
        #e2-grocery-pill .pill-tot {
          color: #ffd23f;
          font-weight: 800;
        }
        #e2-grocery-toast {
          position: fixed;
          bottom: max(90px, calc(env(safe-area-inset-bottom, 0px) + 80px));
          left: 50%;
          transform: translateX(-50%) translateY(20px);
          background: rgba(16, 36, 72, 0.94);
          border: 1.5px solid rgba(255, 210, 63, 0.8);
          color: #fff;
          padding: 9px 20px;
          border-radius: 999px;
          font-size: 14px;
          font-weight: 800;
          font-family: var(--ui, system-ui, sans-serif);
          box-shadow: 0 10px 30px rgba(0,0,0,0.5);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          opacity: 0;
          pointer-events: none;
          transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s;
          z-index: 1000;
          white-space: nowrap;
        }
        #e2-grocery-toast.show {
          transform: translateX(-50%) translateY(0);
          opacity: 1;
        }
        #e2-grocery-overlay {
          position: fixed;
          inset: 0;
          background: rgba(8, 18, 40, 0.78);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          padding: 16px;
          box-sizing: border-box;
          animation: groceryFadeIn 0.2s ease-out;
        }
        #e2-grocery-overlay[hidden] {
          display: none !important;
        }
        @keyframes groceryFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .grocery-receipt {
          position: relative;
          width: 100%;
          max-width: 410px;
          max-height: 90vh;
          background: #fbf9f4;
          color: #1e2430;
          border-radius: 20px;
          box-shadow: 0 25px 60px rgba(0, 0, 0, 0.6), 0 4px 12px rgba(0, 0, 0, 0.25);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: var(--ui, system-ui, sans-serif);
          animation: grocerySlideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes grocerySlideUp {
          from { transform: translateY(20px) scale(0.97); opacity: 0; }
          to { transform: translateY(0) scale(1); opacity: 1; }
        }
        .receipt-header {
          background: linear-gradient(135deg, #122852, #1c3b7a);
          color: #fff;
          padding: 18px 20px 14px;
          text-align: center;
          position: relative;
        }
        .receipt-close {
          position: absolute;
          right: 14px;
          top: 14px;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.15);
          border: 1px solid rgba(255, 255, 255, 0.25);
          color: #fff;
          font-size: 18px;
          line-height: 1;
          cursor: pointer;
          display: grid;
          place-items: center;
          transition: background 0.15s, transform 0.15s;
        }
        .receipt-close:hover {
          background: rgba(255, 255, 255, 0.3);
          transform: scale(1.08);
        }
        .receipt-title {
          margin: 0;
          font-size: 20px;
          font-weight: 900;
          letter-spacing: 0.04em;
          color: #ffd23f;
          text-shadow: 0 1px 4px rgba(0,0,0,0.4);
        }
        .receipt-sub {
          margin: 3px 0 0;
          font-size: 12px;
          font-weight: 600;
          opacity: 0.85;
          letter-spacing: 0.02em;
        }
        .receipt-reg {
          display: inline-block;
          margin-top: 6px;
          background: rgba(255, 255, 255, 0.12);
          padding: 2px 8px;
          border-radius: 999px;
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }
        .receipt-body {
          padding: 16px 20px;
          overflow-y: auto;
          max-height: 52vh;
          box-sizing: border-box;
        }
        .receipt-items {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 14px;
        }
        .receipt-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 6px 0;
          border-bottom: 1px dashed #dcd8ce;
          font-size: 13.5px;
        }
        .receipt-row:last-child {
          border-bottom: none;
        }
        .item-info {
          display: flex;
          align-items: center;
          gap: 8px;
          flex: 1;
        }
        .item-icon {
          font-size: 20px;
        }
        .item-details {
          display: flex;
          flex-direction: column;
        }
        .item-name {
          font-weight: 700;
          color: #1e2430;
          font-size: 13.5px;
        }
        .item-unit {
          font-size: 11px;
          color: #718096;
        }
        .item-controls {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .btn-qty {
          width: 24px;
          height: 24px;
          border-radius: 6px;
          border: 1px solid #cbd5e0;
          background: #fff;
          color: #2d3748;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          display: grid;
          place-items: center;
          line-height: 1;
          transition: all 0.1s;
        }
        .btn-qty:hover {
          background: #edf2f7;
          border-color: #a0aec0;
        }
        .btn-qty:active {
          transform: scale(0.92);
        }
        .item-count {
          font-weight: 800;
          min-width: 18px;
          text-align: center;
          font-size: 13px;
        }
        .item-subtotal {
          font-weight: 800;
          min-width: 52px;
          text-align: right;
          color: #1e2430;
          font-size: 13.5px;
        }
        .receipt-divider {
          border-top: 2px dashed #b8b2a2;
          margin: 10px 0;
        }
        .receipt-summary-row {
          display: flex;
          justify-content: space-between;
          font-size: 12.5px;
          color: #4a5568;
          margin: 3px 0;
        }
        .receipt-total-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-top: 8px;
          padding-top: 8px;
          border-top: 2px solid #2d3748;
          font-size: 16px;
          font-weight: 900;
          color: #0f1e3c;
        }
        .receipt-total-amount {
          font-size: 22px;
          color: #1a56db;
        }
        .receipt-empty {
          text-align: center;
          padding: 16px 8px;
        }
        .receipt-empty-icon {
          font-size: 40px;
          margin-bottom: 8px;
        }
        .receipt-empty-title {
          font-size: 16px;
          font-weight: 800;
          color: #2d3748;
          margin-bottom: 6px;
        }
        .receipt-empty-desc {
          font-size: 12.5px;
          color: #718096;
          line-height: 1.45;
          margin-bottom: 14px;
        }
        .receipt-catalog-preview {
          background: #f0ede4;
          border-radius: 12px;
          padding: 10px 12px;
          text-align: left;
          font-size: 11.5px;
          color: #4a5568;
          line-height: 1.5;
        }
        .receipt-catalog-preview b {
          color: #1e2430;
        }
        .receipt-stamp {
          position: absolute;
          top: 48%;
          left: 50%;
          transform: translate(-50%, -50%) rotate(-12deg) scale(0);
          border: 4px solid #16a34a;
          color: #16a34a;
          background: rgba(240, 253, 244, 0.94);
          padding: 10px 22px;
          border-radius: 12px;
          font-weight: 900;
          font-size: 22px;
          letter-spacing: 0.1em;
          text-align: center;
          text-transform: uppercase;
          box-shadow: 0 8px 24px rgba(22, 163, 74, 0.35);
          pointer-events: none;
          opacity: 0;
          transition: transform 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.4), opacity 0.25s;
          z-index: 20;
        }
        .receipt-stamp.stamped {
          transform: translate(-50%, -50%) rotate(-12deg) scale(1);
          opacity: 1;
        }
        .receipt-stamp small {
          display: block;
          font-size: 10.5px;
          letter-spacing: 0.05em;
          color: #15803d;
          margin-top: 2px;
        }
        .receipt-footer {
          padding: 14px 20px 18px;
          background: #f3f0e6;
          border-top: 1px solid #e2ddd0;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .btn-pay {
          background: linear-gradient(135deg, #10b981, #059669);
          color: #fff;
          border: none;
          border-radius: 12px;
          padding: 12px 18px;
          font-size: 15px;
          font-weight: 800;
          font-family: inherit;
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(16, 185, 129, 0.4);
          transition: transform 0.12s, box-shadow 0.12s, filter 0.12s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .btn-pay:hover {
          filter: brightness(1.06);
          transform: translateY(-1px);
          box-shadow: 0 6px 18px rgba(16, 185, 129, 0.5);
        }
        .btn-pay:active {
          transform: translateY(1px);
        }
        .btn-secondary-row {
          display: flex;
          gap: 8px;
        }
        .btn-sub {
          flex: 1;
          background: #fff;
          border: 1px solid #cbd5e0;
          color: #4a5568;
          border-radius: 10px;
          padding: 8px 12px;
          font-size: 12.5px;
          font-weight: 700;
          font-family: inherit;
          cursor: pointer;
          transition: all 0.12s;
        }
        .btn-sub:hover {
          background: #edf2f7;
          color: #1a202c;
          border-color: #a0aec0;
        }
        .btn-clear {
          color: #e53e3e;
        }
        .btn-clear:hover {
          background: #fff5f5;
          border-color: #feb2b2;
        }
      `;
      document.head.appendChild(style);
    }

    if (!document.getElementById('e2-grocery-pill')) {
      const pill = document.createElement('div');
      pill.id = 'e2-grocery-pill';
      pill.innerHTML = `
        <span class="pill-ico">🛒</span>
        <span>Basket</span>
        <span class="pill-qty">0</span>
        <span class="pill-tot">$0.00</span>
      `;
      pill.onclick = () => openCheckout();
      document.body.appendChild(pill);
    }

    if (!document.getElementById('e2-grocery-toast')) {
      const toast = document.createElement('div');
      toast.id = 'e2-grocery-toast';
      document.body.appendChild(toast);
    }

    if (!document.getElementById('e2-grocery-overlay')) {
      const ov = document.createElement('div');
      ov.id = 'e2-grocery-overlay';
      ov.hidden = true;
      ov.innerHTML = `
        <div class="grocery-receipt">
          <div class="receipt-header">
            <button class="receipt-close" type="button" aria-label="Close">&times;</button>
            <h2 class="receipt-title">CORNER GROCERY</h2>
            <div class="receipt-sub">Main Street · E2 Island</div>
            <div class="receipt-reg">Register #01 · Self-Checkout</div>
          </div>
          <div class="receipt-body" id="e2-grocery-body"></div>
          <div class="receipt-stamp" id="e2-grocery-stamp">
            ★★★ PAID IN FULL ★★★
            <small>THANK YOU FOR SHOPPING!</small>
          </div>
          <div class="receipt-footer" id="e2-grocery-footer"></div>
        </div>
      `;
      ov.querySelector('.receipt-close').onclick = () => closeCheckout();
      ov.onclick = e => { if (e.target === ov) closeCheckout(); };
      document.body.appendChild(ov);
    }
  }

  function isCheckoutOpen() {
    const ov = document.getElementById('e2-grocery-overlay');
    return !!(ov && !ov.hidden);
  }

  function renderCheckoutBody() {
    ensureUI();
    const body = document.getElementById('e2-grocery-body');
    const footer = document.getElementById('e2-grocery-footer');
    const stamp = document.getElementById('e2-grocery-stamp');
    if (!body || !footer) return;

    if (stamp) stamp.classList.remove('stamped');
    const s = getSummary();

    if (s.count === 0) {
      body.innerHTML = `
        <div class="receipt-empty">
          <div class="receipt-empty-icon">🛒</div>
          <div class="receipt-empty-title">Your shopping basket is empty</div>
          <div class="receipt-empty-desc">Walk the grocery aisles to pick up fresh produce, bakery bread, and chilled drinks!</div>
          <div class="receipt-catalog-preview">
            <b>Available In Store:</b><br>
            • 🍎 Crispy Red Apples ($2) & 🍌 Sweet Bananas ($3)<br>
            • 🥕 Garden Carrots ($2) & 🍇 Sweet Grapes ($4)<br>
            • 🥦 Fresh Broccoli ($3) & 🌶️ Bell Peppers ($2.50)<br>
            • 🥖 Warm Baguettes ($3.50) & 🥛 Fresh Milk ($4)<br>
            • 🧀 Aged Cheddar ($5.50) & 🧃 Fruit Juice ($3)<br>
            • 🍝 Artisan Pasta & Sauce ($4)
          </div>
        </div>
      `;
      footer.innerHTML = `
        <button class="btn-sub" type="button" onclick="window.E2Grocery.closeCheckout()">Back to Aisles</button>
      `;
      return;
    }

    let itemsHtml = '<div class="receipt-items">';
    for (const it of s.items) {
      itemsHtml += `
        <div class="receipt-row">
          <div class="item-info">
            <span class="item-icon">${it.icon}</span>
            <div class="item-details">
              <span class="item-name">${it.name}</span>
              <span class="item-unit">$${it.price.toFixed(2)} ea</span>
            </div>
          </div>
          <div class="item-controls">
            <button class="btn-qty" type="button" onclick="window.E2Grocery.removeOne('${it.id}')" title="Remove one">&minus;</button>
            <span class="item-count">${it.qty}</span>
            <button class="btn-qty" type="button" onclick="window.E2Grocery.addOne('${it.id}')" title="Add one">&plus;</button>
          </div>
          <span class="item-subtotal">$${it.subtotal.toFixed(2)}</span>
        </div>
      `;
    }
    itemsHtml += '</div>';

    itemsHtml += `
      <div class="receipt-divider"></div>
      <div class="receipt-summary-row">
        <span>Items Count</span>
        <span>${s.count} items</span>
      </div>
      <div class="receipt-summary-row">
        <span>Subtotal</span>
        <span>$${s.total.toFixed(2)}</span>
      </div>
      <div class="receipt-summary-row">
        <span>Island Sales Tax (0%)</span>
        <span>$0.00 (Tax Free)</span>
      </div>
      <div class="receipt-total-row">
        <span>TOTAL DUE</span>
        <span class="receipt-total-amount">$${s.total.toFixed(2)}</span>
      </div>
    `;

    body.innerHTML = itemsHtml;

    footer.innerHTML = `
      <button class="btn-pay" id="grocery-pay-btn" type="button" onclick="window.E2Grocery.payAndCheckout()">
        💳 Pay & Bag Groceries ($${s.total.toFixed(2)})
      </button>
      <div class="btn-secondary-row">
        <button class="btn-sub btn-clear" type="button" onclick="window.E2Grocery.clearBasket()">🗑️ Clear Basket</button>
        <button class="btn-sub" type="button" onclick="window.E2Grocery.closeCheckout()">Keep Shopping</button>
      </div>
    `;
  }

  function openCheckout() {
    ensureUI();
    const ov = document.getElementById('e2-grocery-overlay');
    if (!ov) return;
    renderCheckoutBody();
    ov.hidden = false;
    playAudio('register');
  }

  function closeCheckout() {
    const ov = document.getElementById('e2-grocery-overlay');
    if (ov) ov.hidden = true;
    const stamp = document.getElementById('e2-grocery-stamp');
    if (stamp) stamp.classList.remove('stamped');
  }

  function payAndCheckout() {
    const s = getSummary();
    if (s.count === 0) return;

    playAudio('register');
    setTimeout(() => playAudio('rustle'), 120);

    const stamp = document.getElementById('e2-grocery-stamp');
    if (stamp) stamp.classList.add('stamped');

    try {
      localStorage.setItem('e2w2d-last-grocery', JSON.stringify({
        date: new Date().toISOString(),
        total: s.total,
        count: s.count,
        items: s.items
      }));
    } catch (e) {}

    const footer = document.getElementById('e2-grocery-footer');
    if (footer) {
      footer.innerHTML = `
        <button class="btn-pay" type="button" onclick="window.E2Grocery.closeCheckout()">
          ✅ Groceries Bagged! Click to Done
        </button>
      `;
    }

    basket = [];
    saveBasket();
    updatePill();

    showToast(`🛒 Receipt Paid! Thank you for shopping Corner Grocery!`);
    const G = window.E2Game;
    if (G && G.banner) {
      G.banner('Groceries Bagged & Paid!', 'Corner Grocery \u00B7 Total $' + s.total.toFixed(2), 3500);
    }
  }

  function getNearestGrocerySpot() {
    const G = window.E2Game;
    if (!G || !G.room || !G.room() || G.room().id !== 'grocery') return null;
    const P = G.P;
    if (!P) return null;
    const allSpots = G.spots ? G.spots() : [];
    let best = null, bd = 1e9;
    for (const sp of allSpots) {
      if (sp.room && sp.room.id === 'grocery' && sp.snd && sp.snd.startsWith('grocery_')) {
        const d = Math.hypot(sp.x - P.x, sp.y - P.y);
        if (d < sp.r && d < bd) {
          bd = d;
          best = sp;
        }
      }
    }
    return best;
  }

  let inGroceryState = false;
  let welcomed = false;
  function pollRoom() {
    const G = window.E2Game;
    const rm = G && G.room ? G.room() : null;
    const isG = !!(rm && rm.id === 'grocery');
    if (isG !== inGroceryState) {
      inGroceryState = isG;
      ensureUI();
      const pill = document.getElementById('e2-grocery-pill');
      if (pill) {
        pill.style.display = isG ? 'flex' : 'none';
        if (isG) updatePill();
      }
      if (isG && !welcomed) {
        welcomed = true;
        setTimeout(() => {
          showToast('🛒 Welcome to Corner Grocery! Pick fresh items from stands & fridges.');
        }, 800);
      }
      if (!isG && isCheckoutOpen()) {
        closeCheckout();
      }
    }
  }

  function handleInteraction(e) {
    const G = window.E2Game;
    if (!G || !G.room || !G.room() || G.room().id !== 'grocery') return;

    if (isCheckoutOpen()) {
      if (e.key && (e.key.toLowerCase() === 'escape' || e.key.toLowerCase() === 'e')) {
        closeCheckout();
      }
      if (e.stopPropagation) e.stopPropagation();
      if (e.preventDefault) e.preventDefault();
      return;
    }

    const dlgEl = document.getElementById('dialog');
    if (dlgEl && !dlgEl.hidden) {
      // Player is dismissing or advancing dialogue, do not trigger store actions
      return;
    }

    const sp = getNearestGrocerySpot();
    if (!sp) return;

    if (sp.snd === 'grocery_checkout') {
      if (e.stopPropagation) e.stopPropagation();
      if (e.preventDefault) e.preventDefault();
      openCheckout();
      return;
    }

    if (sp.snd && GROCERY_ITEMS[sp.snd]) {
      addItem(sp.snd);
      if (e.stopPropagation) e.stopPropagation();
      if (e.preventDefault) e.preventDefault();
    }
  }

  // Hook keyboard and pointer events
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', e => {
      if (e.repeat) return;
      if (e.target && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT')) return;
      const k = e.key.toLowerCase();
      if (isCheckoutOpen()) {
        handleInteraction(e);
        return;
      }
      if (k === 'e' || k === ' ' || k === 'enter') {
        handleInteraction(e);
      }
    }, true);

    document.addEventListener('pointerdown', e => {
      const t = e.target;
      if (!t) return;
      if (t.id === 'bAct' || t.closest('#bAct') || t.id === 'prompt' || t.closest('#prompt')) {
        handleInteraction(e);
      }
    }, true);

    setInterval(pollRoom, 100);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', ensureUI);
    } else {
      ensureUI();
    }
  }

  return {
    addItem,
    removeOne,
    addOne,
    clearBasket,
    openCheckout,
    closeCheckout,
    payAndCheckout,
    getSummary,
    catalog: GROCERY_ITEMS
  };
})();
