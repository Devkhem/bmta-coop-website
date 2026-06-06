/* ═══════════════════════════════════════════
   FINO FLOATING WIDGET
   ย่อ / ขยาย / ลาก บนทุกหน้า
═══════════════════════════════════════════ */
(function () {
  if (document.getElementById('fino-widget-root')) return;

  /* ── Styles ── */
  const css = `
    #fino-widget-root * { box-sizing: border-box; margin: 0; padding: 0; }

    /* FAB Button */
    #fino-fab {
      position: fixed;
      bottom: 28px;
      right: 28px;
      z-index: 99998;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: linear-gradient(135deg, #f0a500, #f5c842);
      border: none;
      cursor: pointer;
      box-shadow: 0 6px 28px rgba(240,165,0,.55);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      transition: transform .2s, box-shadow .2s;
      animation: fino-fab-pulse 2.5s ease-in-out infinite;
    }
    #fino-fab:hover { transform: scale(1.1); box-shadow: 0 10px 40px rgba(240,165,0,.7); }
    @keyframes fino-fab-pulse {
      0%,100% { box-shadow: 0 6px 28px rgba(240,165,0,.55); }
      50%      { box-shadow: 0 8px 40px rgba(240,165,0,.85); }
    }
    #fino-fab .fino-fab-badge {
      position: absolute;
      top: -4px; right: -4px;
      width: 22px; height: 22px;
      border-radius: 50%;
      background: #ef4444;
      border: 2px solid #fff;
      font-size: 9px;
      font-weight: 800;
      color: #fff;
      display: flex; align-items: center; justify-content: center;
      font-family: sans-serif;
      letter-spacing: .02em;
    }
    #fino-fab.hidden { display: none; }

    /* Window */
    #fino-win {
      position: fixed;
      bottom: 100px;
      right: 28px;
      z-index: 99999;
      width: 400px;
      height: 560px;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 24px 80px rgba(0,0,0,.5), 0 0 0 1px rgba(240,165,0,.25);
      display: flex;
      flex-direction: column;
      transition: opacity .25s, transform .25s;
      transform-origin: bottom right;
      opacity: 0;
      transform: scale(.88) translateY(16px);
      pointer-events: none;
    }
    #fino-win.show {
      opacity: 1;
      transform: scale(1) translateY(0);
      pointer-events: all;
    }
    #fino-win.maximized {
      top: 60px; bottom: 16px; left: 16px; right: 16px;
      width: auto; height: auto;
      border-radius: 16px;
    }
    #fino-win.minimized-bar {
      height: 52px;
      width: 300px;
      bottom: 28px;
      border-radius: 28px;
    }

    /* Title bar */
    #fino-titlebar {
      background: linear-gradient(135deg, #060e1e, #0e1f40);
      border-bottom: 1px solid rgba(240,165,0,.2);
      padding: 0 14px;
      height: 52px;
      display: flex;
      align-items: center;
      gap: 10px;
      cursor: grab;
      user-select: none;
      flex-shrink: 0;
    }
    #fino-titlebar:active { cursor: grabbing; }
    .fino-tb-avatar {
      width: 32px; height: 32px;
      border-radius: 10px;
      background: linear-gradient(135deg, #f0a500, #f5c842);
      display: flex; align-items: center; justify-content: center;
      font-size: 16px;
      flex-shrink: 0;
      box-shadow: 0 2px 10px rgba(240,165,0,.4);
    }
    .fino-tb-info { flex: 1; overflow: hidden; }
    .fino-tb-name {
      font-size: 13px; font-weight: 700; color: #fff;
      font-family: 'Sarabun', sans-serif;
      white-space: nowrap;
    }
    .fino-tb-name::before { content: 'น้องฟิน · '; color: #f0a500; font-size: 11px; font-weight: 600; }
    .fino-tb-status {
      font-size: 10px; color: #4ade80;
      display: flex; align-items: center; gap: 4px;
      font-family: 'Sarabun', sans-serif;
    }
    .fino-tb-status::before {
      content: ''; display: inline-block;
      width: 6px; height: 6px; border-radius: 50%;
      background: #4ade80;
      animation: fino-status-blink 2s infinite;
    }
    @keyframes fino-status-blink { 0%,100%{opacity:1} 50%{opacity:.4} }

    .fino-tb-btns {
      display: flex; align-items: center; gap: 6px; margin-left: auto; flex-shrink: 0;
    }
    .fino-tb-btn {
      width: 28px; height: 28px;
      border-radius: 8px;
      border: none; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      font-size: 14px;
      transition: background .15s;
      background: rgba(255,255,255,.08);
      color: rgba(255,255,255,.6);
    }
    .fino-tb-btn:hover { background: rgba(255,255,255,.18); color: #fff; }
    .fino-tb-btn.danger:hover { background: rgba(239,68,68,.25); color: #f87171; }

    /* iFrame */
    #fino-iframe {
      flex: 1;
      border: none;
      width: 100%;
      height: 100%;
      display: block;
      background: #060e1e;
    }
    #fino-win.minimized-bar #fino-iframe { display: none; }

    /* Resize handle */
    #fino-resize {
      position: absolute;
      top: 0; left: 0;
      width: 14px; height: 14px;
      cursor: nw-resize;
    }
  `;

  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  /* ── HTML ── */
  const root = document.createElement('div');
  root.id = 'fino-widget-root';
  root.innerHTML = `
    <!-- FAB -->
    <button id="fino-fab" title="Fino AI Assistant">
      🤖
      <span class="fino-fab-badge">AI</span>
    </button>

    <!-- Window -->
    <div id="fino-win">
      <div id="fino-resize"></div>
      <div id="fino-titlebar">
        <div class="fino-tb-avatar">🤖</div>
        <div class="fino-tb-info">
          <div class="fino-tb-name">Fino AI Assistant</div>
          <div class="fino-tb-status">Online — พร้อมช่วยเหลือ</div>
        </div>
        <div class="fino-tb-btns">
          <button class="fino-tb-btn" id="fino-btn-min"   title="ย่อ">─</button>
          <button class="fino-tb-btn" id="fino-btn-max"   title="เต็มจอ">⤢</button>
          <button class="fino-tb-btn danger" id="fino-btn-close" title="ปิด">✕</button>
        </div>
      </div>
      <iframe id="fino-iframe" src="fino.html" allow="microphone"></iframe>
    </div>
  `;
  document.body.appendChild(root);

  /* ── State ── */
  const fab   = document.getElementById('fino-fab');
  const win   = document.getElementById('fino-win');
  const bar   = document.getElementById('fino-titlebar');
  const ifrm  = document.getElementById('fino-iframe');
  const btnMin   = document.getElementById('fino-btn-min');
  const btnMax   = document.getElementById('fino-btn-max');
  const btnClose = document.getElementById('fino-btn-close');

  let isOpen = false;
  let isMax  = false;
  let isMin  = false; // minimized to bar

  /* Load saved position */
  const savedPos = JSON.parse(localStorage.getItem('fino_pos') || 'null');
  if (savedPos && !isMax) {
    win.style.right  = savedPos.right  + 'px';
    win.style.bottom = savedPos.bottom + 'px';
    win.style.left   = 'auto';
    win.style.top    = 'auto';
  }

  /* ── OPEN / CLOSE ── */
  function openFino() {
    isOpen = true;
    fab.classList.add('hidden');
    win.classList.add('show');
    win.classList.remove('minimized-bar');
    isMin = false;
    btnMin.textContent = '─';
  }

  function closeFino() {
    isOpen = false;
    isMax  = false;
    isMin  = false;
    win.classList.remove('show', 'maximized', 'minimized-bar');
    fab.classList.remove('hidden');
    btnMax.textContent = '⤢';
    btnMin.textContent = '─';
  }

  /* ── MINIMIZE to bar ── */
  function toggleMin() {
    if (!isMin) {
      isMin = true;
      win.classList.add('minimized-bar');
      win.classList.remove('maximized');
      isMax = false;
      btnMin.textContent = '⤡';
      btnMax.textContent = '⤢';
    } else {
      isMin = false;
      win.classList.remove('minimized-bar');
      btnMin.textContent = '─';
    }
  }

  /* ── MAXIMIZE ── */
  function toggleMax() {
    if (!isMax) {
      isMax = true;
      isMin = false;
      win.classList.add('maximized');
      win.classList.remove('minimized-bar');
      win.style.cssText = '';
      win.classList.add('maximized');
      win.classList.add('show');
      btnMax.textContent = '⤡';
      btnMin.textContent = '─';
    } else {
      isMax = false;
      win.classList.remove('maximized');
      btnMax.textContent = '⤢';
      const sp = JSON.parse(localStorage.getItem('fino_pos') || 'null');
      win.style.right  = (sp ? sp.right  : 28) + 'px';
      win.style.bottom = (sp ? sp.bottom : 100) + 'px';
      win.style.left = 'auto';
      win.style.top  = 'auto';
      win.style.width  = '400px';
      win.style.height = '560px';
    }
  }

  /* ── DRAG ── */
  let dragging = false, dx = 0, dy = 0;

  bar.addEventListener('mousedown', e => {
    if (isMax || isMin) return;
    if (e.target.closest('.fino-tb-btns')) return;
    dragging = true;
    const r = win.getBoundingClientRect();
    dx = e.clientX - r.left;
    dy = e.clientY - r.top;
    win.style.transition = 'none';
    e.preventDefault();
  });

  document.addEventListener('mousemove', e => {
    if (!dragging) return;
    let nx = e.clientX - dx;
    let ny = e.clientY - dy;
    const vw = window.innerWidth, vh = window.innerHeight;
    const ww = win.offsetWidth,   wh = win.offsetHeight;
    nx = Math.max(0, Math.min(nx, vw - ww));
    ny = Math.max(0, Math.min(ny, vh - wh));
    win.style.left   = nx + 'px';
    win.style.top    = ny + 'px';
    win.style.right  = 'auto';
    win.style.bottom = 'auto';
  });

  document.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    win.style.transition = '';
    const r = win.getBoundingClientRect();
    const pos = {
      right:  window.innerWidth  - r.right,
      bottom: window.innerHeight - r.bottom
    };
    localStorage.setItem('fino_pos', JSON.stringify(pos));
  });

  /* ── RESIZE (corner) ── */
  const resizeHandle = document.getElementById('fino-resize');
  let resizing = false, rsx = 0, rsy = 0, rw = 0, rh = 0;

  resizeHandle.addEventListener('mousedown', e => {
    if (isMax) return;
    resizing = true;
    rsx = e.clientX; rsy = e.clientY;
    rw  = win.offsetWidth; rh = win.offsetHeight;
    e.preventDefault(); e.stopPropagation();
  });

  document.addEventListener('mousemove', e => {
    if (!resizing) return;
    const nw = Math.max(300, rw - (e.clientX - rsx));
    const nh = Math.max(360, rh - (e.clientY - rsy));
    win.style.width  = nw + 'px';
    win.style.height = nh + 'px';
  });

  document.addEventListener('mouseup', () => { resizing = false; });

  /* ── TOUCH drag support ── */
  bar.addEventListener('touchstart', e => {
    if (isMax || isMin) return;
    if (e.target.closest('.fino-tb-btns')) return;
    dragging = true;
    const t = e.touches[0];
    const r = win.getBoundingClientRect();
    dx = t.clientX - r.left;
    dy = t.clientY - r.top;
    win.style.transition = 'none';
  }, { passive: true });

  document.addEventListener('touchmove', e => {
    if (!dragging) return;
    const t = e.touches[0];
    let nx = t.clientX - dx, ny = t.clientY - dy;
    const vw = window.innerWidth, vh = window.innerHeight;
    const ww = win.offsetWidth,   wh = win.offsetHeight;
    nx = Math.max(0, Math.min(nx, vw - ww));
    ny = Math.max(0, Math.min(ny, vh - wh));
    win.style.left = nx + 'px'; win.style.top = ny + 'px';
    win.style.right = 'auto';   win.style.bottom = 'auto';
  }, { passive: true });

  document.addEventListener('touchend', () => { dragging = false; win.style.transition = ''; });

  /* ── EVENTS ── */
  fab.addEventListener('click', openFino);
  btnClose.addEventListener('click', closeFino);
  btnMin.addEventListener('click', toggleMin);
  btnMax.addEventListener('click', toggleMax);

  /* Double-click titlebar to maximize */
  bar.addEventListener('dblclick', e => {
    if (e.target.closest('.fino-tb-btns')) return;
    toggleMax();
  });

  /* ESC to close */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen) closeFino();
  });

})();
