/* bgnet.js: story backgrounds for the inner pages.
   EFPIP  = glowing payments flow between accounts; a rare red one is flagged and caught.
   ORGEE  = a glowing shopping funnel (VIEW → CART → CHECKOUT → PURCHASE); most drop off, a few become gold purchases.
   PULSE  = a city of zones; demand glows up, partners race to it, unmet demand fades red.
   Others = a slow network of data points.
   Two layers: a still layer (grid, outlines, labels) and a moving layer with soft trails.
   Static in Calm mode and for "reduced motion"; paused when the tab is hidden; goes still on slow devices. */
(() => {
  if (window.__bgnet) return; window.__bgnet = true;
  const root = document.documentElement;
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  const path = location.pathname.toLowerCase();
  const theme = /\befpip/.test(path) ? 'efpip' : /\borgee/.test(path) ? 'orgee' : /\bpulse/.test(path) ? 'pulse' : 'net';
  const mk = id => { const c = document.createElement('canvas'); c.id = id; c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:0;transition:opacity 1.4s ease'; return c; };
  const cs = mk('bgnet-still'), cv = mk('bgnet'); cv.dataset.theme = theme;
  const bg = document.querySelector('body > .bg');
  const host = bg ? bg.parentNode : document.body, ref = bg ? bg.nextSibling : document.body.firstChild;
  host.insertBefore(cs, ref); host.insertBefore(cv, ref);
  const sx = cs.getContext('2d'), cx = cv.getContext('2d');
  const BLUE = '126,162,255', GOLD = '230,198,110', RED = '255,107,107', MONO = '"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace';
  let W = 0, H = 0, dpr = 1, raf = 0, last = 0, S = {};
  const calm = () => root.classList.contains('calm') || rm.matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const small = () => W < 700;

  // soft glow sprites (pre-rendered, cheap to draw)
  const SP = {};
  function sprite(rgb, r) { const k = rgb + r; if (SP[k]) return SP[k];
    const c = document.createElement('canvas'), s = Math.ceil(r * 2 * dpr); c.width = c.height = s; const g = c.getContext('2d');
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(.15, `rgba(${rgb},.6)`); gr.addColorStop(.45, `rgba(${rgb},.16)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, s, s); return SP[k] = c; }
  function glow(x, y, r, rgb, a) { if (a <= 0) return; cx.globalAlpha = Math.min(a, 1); cx.drawImage(sprite(rgb, r), x - r, y - r, r * 2, r * 2); cx.globalAlpha = 1; }
  const dot = (c, x, y, r, rgb, a) => { c.fillStyle = `rgba(${rgb},${a})`; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); };
  const ring = (c, x, y, r, rgb, a, w = 1) => { if (a <= 0) return; c.strokeStyle = `rgba(${rgb},${a})`; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.stroke(); };
  // a soft tail behind a moving point, from its last few positions
  function tail(p, x, y, rgb, a, w, n = 10) { const h = p.h || (p.h = []); h.push(x, y); if (h.length > n * 2) h.splice(0, 2);
    cx.lineCap = 'round'; for (let i = 2; i < h.length; i += 2) { const k = i / h.length;
      cx.strokeStyle = `rgba(${rgb},${(a * k * k).toFixed(3)})`; cx.lineWidth = w * k; cx.beginPath(); cx.moveTo(h[i - 2], h[i - 1]); cx.lineTo(h[i], h[i + 1]); cx.stroke(); } }
  const label = (c, t, x, y, rgb, a, align = 'left', size = 10) => { c.font = `500 ${size}px ${MONO}`; c.letterSpacing = '0.18em'; c.textAlign = align; c.fillStyle = `rgba(${rgb},${a})`; c.fillText(t, x, y); c.letterSpacing = '0px'; };

  /* ---------- default: drifting network ---------- */
  const NET = {
    init() { const n = small() ? 34 : W < 1100 ? 52 : 70;
      S.pts = Array.from({ length: n }, (_, i) => ({ x: rnd(0, W), y: rnd(0, H), vx: rnd(-.06, .06), vy: rnd(-.06, .06), r: rnd(.7, 1.8), gold: i % 9 === 0 })); },
    still() {},
    draw(dt) { const link = small() ? 110 : 150, l2 = link * link, P = S.pts, B = [[], [], [], [], [], [], [], []];
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
        const a = P[i], b = P[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < l2) { const k = Math.min(3, Math.floor((1 - d2 / l2) * 4)); B[(a.gold || b.gold ? 4 : 0) + k].push(a.x, a.y, b.x, b.y); } }
      cx.lineWidth = .6;
      for (let q = 0; q < 8; q++) { const L = B[q]; if (!L.length) continue;
        cx.strokeStyle = `rgba(${q >= 4 ? GOLD : BLUE},${((q >= 4 ? .16 : .14) * ((q % 4) + .5) / 4).toFixed(3)})`;
        cx.beginPath(); for (let m = 0; m < L.length; m += 4) { cx.moveTo(L[m], L[m + 1]); cx.lineTo(L[m + 2], L[m + 3]); } cx.stroke(); }
      for (const p of P) { dot(cx, p.x, p.y, p.r, p.gold ? GOLD : BLUE, p.gold ? .55 : .45);
        if (dt) { p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
          if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20; } } }
  };

  /* ---------- EFPIP: payments between accounts ---------- */
  const EF = {
    init() { const n = small() ? 16 : 30, N = [];
      // accounts spread on a loose grid so links look even, never clumped
      const cols = small() ? 3 : 6, rows = Math.ceil(n / cols);
      for (let i = 0; i < n; i++) { const c = i % cols, r = Math.floor(i / cols);
        N.push({ x: (c + .5 + rnd(-.35, .35)) * W / cols, y: (r + .5 + rnd(-.35, .35)) * H / rows, z: rnd(.5, 1), hot: 0 }); }
      S.N = N; S.E = [];
      for (let i = 0; i < n; i++) { const d = N.map((m, j) => [j, Math.hypot(m.x - N[i].x, m.y - N[i].y)]).filter(q => q[0] !== i).sort((a, b) => a[1] - b[1]);
        for (const [j] of d.slice(0, 3)) if (i < j || !S.E.some(e => e[0] === j && e[1] === i)) { const a = N[i], b = N[j];
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, nx = -(b.y - a.y), ny = b.x - a.x, l = Math.hypot(nx, ny) || 1, bend = rnd(-.18, .18) * Math.hypot(b.x - a.x, b.y - a.y);
          S.E.push([i, j, mx + nx / l * bend, my + ny / l * bend]); } }
      S.pk = []; S.fx = []; S.spawn = 0; },
    pt(e, t, rev) { const A = S.N[rev ? e[1] : e[0]], B = S.N[rev ? e[0] : e[1]], u = 1 - t;
      return [u * u * A.x + 2 * u * t * e[2] + t * t * B.x, u * u * A.y + 2 * u * t * e[3] + t * t * B.y]; },
    still(c) { c.lineWidth = .7;
      for (const e of S.E) { const A = S.N[e[0]], B = S.N[e[1]]; c.strokeStyle = `rgba(${BLUE},.075)`; c.beginPath(); c.moveTo(A.x, A.y); c.quadraticCurveTo(e[2], e[3], B.x, B.y); c.stroke(); }
      for (const n of S.N) { ring(c, n.x, n.y, 3.2 * n.z, BLUE, .22, .8); dot(c, n.x, n.y, 1.1, BLUE, .5); }
      if (!small()) label(c, 'PAYMENTS · LIVE', W - 28, H - 26, BLUE, .28, 'right'); },
    add() { const e = S.E[Math.floor(Math.random() * S.E.length)];
      S.pk.push({ e, rev: Math.random() < .5, t: 0, sp: rnd(.0028, .0055), fraud: Math.random() < .04 }); },
    draw(dt) {
      for (let k = S.pk.length - 1; k >= 0; k--) { const p = S.pk[k], [x, y] = this.pt(p.e, p.t, p.rev);
        if (dt) tail(p, x, y, p.fraud ? RED : BLUE, p.fraud ? .6 : .45, p.fraud ? 2.4 : 1.8, 16);
        if (p.fraud) { glow(x, y, 24, RED, 1); dot(cx, x, y, 2, '255,200,200', 1); } else { glow(x, y, 15, BLUE, .9); dot(cx, x, y, 1.4, '225,235,255', 1); }
        if (dt) { p.t += p.sp * dt;
          if (p.t >= 1) { const B = S.N[p.rev ? p.e[0] : p.e[1]];
            if (p.fraud) S.fx.push({ x: B.x, y: B.y, r: 4, a: 1 }); else B.hot = 1;
            S.pk.splice(k, 1); } } }
      for (const n of S.N) if (n.hot > 0) { glow(n.x, n.y, 10, BLUE, n.hot * .5); if (dt) n.hot -= .03 * dt; }
      for (let k = S.fx.length - 1; k >= 0; k--) { const f = S.fx[k];
        glow(f.x, f.y, 40, GOLD, f.a * .7); ring(cx, f.x, f.y, f.r, GOLD, f.a * .8, 1.3); ring(cx, f.x, f.y, f.r * .55, GOLD, f.a * .4, 1);
        if (!small()) label(cx, 'FLAGGED', f.x + 14, f.y - 12, GOLD, Math.min(1, f.a * 1.4) * .85);
        if (dt) { f.r += .5 * dt; f.a -= .008 * dt; if (f.a <= 0) S.fx.splice(k, 1); } }
      if (dt) { S.spawn += dt; const every = small() ? 16 : 7; while (S.spawn > every) { S.spawn -= every; if (S.pk.length < (small() ? 10 : 26)) this.add(); } } }
  };

  /* ---------- ORGEE: the shopping funnel ---------- */
  const OR = {
    init() { const sm = small();
      S.cx = sm ? W * .5 : W * .8; S.top = sm ? W * .44 : Math.min(W * .17, 270); S.bot = sm ? 16 : 26;
      S.y0 = H * .12; S.y1 = H * .76;
      S.st = [{ y: .1, t: 'VIEW' }, { y: .36, t: 'CART' }, { y: .6, t: 'CHECKOUT' }, { y: .84, t: 'PURCHASE' }];
      S.drop = [.62, .4, .3]; // share leaving after VIEW, CART, CHECKOUT (illustrative)
      S.p = []; S.spawn = 0; S.pool = 0; },
    half(y) { const k = Math.min(Math.max((y - S.y0) / (S.y1 - S.y0), 0), 1); return S.bot + (S.top - S.bot) * Math.pow(1 - k, 1.5); },
    yAt(i) { return S.y0 + S.st[i].y * (S.y1 - S.y0); },
    still(c) { const N = 60;
      for (const side of [-1, 1]) { const g = c.createLinearGradient(0, S.y0, 0, S.y1); g.addColorStop(0, `rgba(${BLUE},.22)`); g.addColorStop(1, `rgba(${GOLD},.3)`);
        c.strokeStyle = g; c.lineWidth = 1; c.beginPath();
        for (let i = 0; i <= N; i++) { const y = S.y0 + (S.y1 - S.y0) * i / N, x = S.cx + side * this.half(y); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
      S.st.forEach((s, i) => { const y = this.yAt(i), h = this.half(y), last = i === S.st.length - 1;
        const g = c.createLinearGradient(S.cx - h, 0, S.cx + h, 0); const col = last ? GOLD : BLUE;
        g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.5, `rgba(${col},${last ? .4 : .22})`); g.addColorStop(1, `rgba(${col},0)`);
        c.strokeStyle = g; c.lineWidth = 1; c.beginPath(); c.moveTo(S.cx - h, y); c.lineTo(S.cx + h, y); c.stroke();
        if (!small()) { label(c, s.t, S.cx - h - 16, y + 3.5, last ? GOLD : BLUE, last ? .6 : .42, 'right');
          label(c, String(i + 1).padStart(2, '0'), S.cx + h + 16, y + 3.5, last ? GOLD : BLUE, .3, 'left'); } });
      // the pool where purchases collect
      const py = S.y1 + 10; const g = c.createRadialGradient(S.cx, py, 0, S.cx, py, 70); g.addColorStop(0, `rgba(${GOLD},.18)`); g.addColorStop(1, `rgba(${GOLD},0)`);
      c.fillStyle = g; c.fillRect(S.cx - 80, py - 40, 160, 80); },
    add(y) { S.p.push({ u: rnd(-.95, .95), y: y ?? S.y0 - 8, v: rnd(.55, .85), st: 0, out: 0, dir: Math.random() < .5 ? -1 : 1, gold: false, ph: rnd(0, 6.28) }); },
    draw(dt) {
      for (let k = S.p.length - 1; k >= 0; k--) { const p = S.p[k];
        const h = this.half(p.y), sway = Math.sin(p.ph + p.y * .02) * .06;
        let x = S.cx + (p.u + sway) * h;
        if (p.out) { x += p.dir * p.out * 70; const a = Math.max(0, 1 - p.out);
          if (dt) tail(p, x, p.y, BLUE, a * .25, 1.2, 8); glow(x, p.y, 6, BLUE, a * .45); }
        else if (p.gold) { if (dt) tail(p, x, p.y, GOLD, .45, 2, 10); glow(x, p.y, 13, GOLD, .9); dot(cx, x, p.y, 1.6, '255,240,200', .95); }
        else { if (dt) tail(p, x, p.y, BLUE, .3, 1.4, 9); glow(x, p.y, 7, BLUE, .7); dot(cx, x, p.y, 1, '220,230,255', .85); }
        if (dt) {
          if (p.out) { p.out += .016 * dt; p.y += .5 * dt; if (p.out >= 1) { S.p.splice(k, 1); continue; } }
          else { p.y += p.v * dt * (p.gold ? .7 : 1);
            if (p.st < 3 && p.y > this.yAt(p.st + 1)) { if (Math.random() < S.drop[p.st]) p.out = .01; else p.st++; }
            if (p.st >= 3 && !p.out) p.gold = true;
            if (p.y > S.y1 + 10) { S.pool = 1; S.p.splice(k, 1); } } } }
      if (S.pool > 0) { glow(S.cx, S.y1 + 10, 44, GOLD, S.pool * .5); if (dt) S.pool -= .02 * dt; }
      if (dt) { S.spawn += dt; const every = small() ? 8 : 4.2; while (S.spawn > every) { S.spawn -= every; if (S.p.length < (small() ? 36 : 80)) this.add(); } } }
  };

  /* ---------- PULSE: the city ---------- */
  const PU = {
    init() { const s = small() ? 64 : 84; S.s = s; S.C = []; const hw = s * Math.sqrt(3) / 2;
      for (let r = -1, y = -s * .5; y < H + s; r++, y += s * 1.5) for (let x = (r % 2 ? hw : 0) - hw * 2; x < W + hw * 2; x += hw * 2) S.C.push({ x, y, d: 0, lost: 0, ok: 0 });
      // demand appears in the open side of the screen (right on desktop), away from the text
      const xmin = W >= 900 ? W * .5 : 20; S.Z = S.C.filter(z => z.x > xmin && z.x < W - 20 && z.y > 80 && z.y < H - 40);
      S.P = Array.from({ length: small() ? 8 : 16 }, () => { const c = this.pick(); return { x: c.x, y: c.y, tx: c.x, ty: c.y, job: null, wait: rnd(0, 90) }; });
      S.spawn = 0; S.fx = []; },
    pick() { const L = S.Z.length ? S.Z : S.C; return L[Math.floor(Math.random() * L.length)]; },
    hex(c, x, y, s) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; i ? c.lineTo(x + s * Math.cos(a), y + s * Math.sin(a)) : c.moveTo(x + s * Math.cos(a), y + s * Math.sin(a)); } c.closePath(); },
    still(c) { c.lineWidth = .7; c.strokeStyle = `rgba(${BLUE},.075)`; for (const z of S.C) { this.hex(c, z.x, z.y, S.s); c.stroke(); }
      if (!small()) { label(c, '● DEMAND', W - 28, H - 60, GOLD, .5, 'right'); label(c, '● PARTNER', W - 28, H - 44, BLUE, .5, 'right'); label(c, '● LOST JOB', W - 28, H - 28, RED, .5, 'right'); } },
    draw(dt) { const lab = !small();
      for (const z of S.C) {
        if (z.d > 0) { const pulse = .75 + .25 * Math.sin(z.d * 40);
          cx.fillStyle = `rgba(${GOLD},${(z.d * .09).toFixed(3)})`; this.hex(cx, z.x, z.y, S.s * .92); cx.fill();
          cx.strokeStyle = `rgba(${GOLD},${(z.d * .55).toFixed(3)})`; cx.lineWidth = 1; this.hex(cx, z.x, z.y, S.s * .92); cx.stroke();
          glow(z.x, z.y, 44, GOLD, z.d * .7 * pulse); dot(cx, z.x, z.y, 2, '255,240,200', z.d);
          if (dt) { z.d -= .0026 * dt; if (z.d <= 0) { z.d = 0; z.lost = 1; } } }
        if (z.lost > 0) { cx.fillStyle = `rgba(${RED},${(z.lost * .1).toFixed(3)})`; this.hex(cx, z.x, z.y, S.s * .92); cx.fill();
          cx.strokeStyle = `rgba(${RED},${(z.lost * .45).toFixed(3)})`; cx.lineWidth = 1; this.hex(cx, z.x, z.y, S.s * .92); cx.stroke();
          if (lab) label(cx, 'LOST JOB', z.x, z.y + 4, RED, z.lost * .8, 'center', 9);
          if (dt) z.lost -= .009 * dt; }
        if (z.ok > 0) { if (lab) label(cx, 'SERVED', z.x, z.y + 4, GOLD, z.ok * .8, 'center', 9); if (dt) z.ok -= .012 * dt; }
      }
      for (let k = S.fx.length - 1; k >= 0; k--) { const f = S.fx[k]; glow(f.x, f.y, 34, GOLD, f.a * .45); ring(cx, f.x, f.y, f.r, GOLD, f.a * .8, 1.3);
        if (dt) { f.r += .7 * dt; f.a -= .02 * dt; if (f.a <= 0) S.fx.splice(k, 1); } }
      for (const p of S.P) {
        if (dt) tail(p, p.x, p.y, BLUE, p.job ? .55 : .25, p.job ? 2 : 1.4, p.job ? 18 : 10);
        glow(p.x, p.y, p.job ? 20 : 15, BLUE, p.job ? 1 : .8); dot(cx, p.x, p.y, 1.5, '225,235,255', 1);
        if (!dt) continue;
        const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy);
        if (d > 1.5) { const st = Math.min(d, (p.job ? 2.1 : .8) * dt); p.x += dx / d * st; p.y += dy / d * st; }
        else if (p.job) { if (p.job.d > 0) { p.job.d = 0; p.job.ok = 1; S.fx.push({ x: p.job.x, y: p.job.y, r: 6, a: 1 }); } p.job = null; p.wait = rnd(30, 90); }
        else if ((p.wait -= dt) <= 0) { const c = this.pick(); p.tx = c.x + rnd(-20, 20); p.ty = c.y + rnd(-20, 20); p.wait = rnd(60, 160); } }
      if (dt) { S.spawn += dt; const every = small() ? 60 : 30;
        if (S.spawn > every) { S.spawn = 0; const z = this.pick(); if (z.d <= 0 && z.lost <= 0) { z.d = 1;
          // the nearest free partner goes for it if it's close enough; if nobody is near, the demand goes unmet: a lost job
          let best = null, bd = S.s * 3.2; for (const p of S.P) { if (p.job) continue; const dd = Math.hypot(p.x - z.x, p.y - z.y); if (dd < bd) { bd = dd; best = p; } }
          if (best) { best.job = z; best.tx = z.x; best.ty = z.y; } } } } }
  };

  const T = { net: NET, efpip: EF, orgee: OR, pulse: PU }[theme];

  function mask() { const m = W >= 900 ? 'linear-gradient(90deg,rgba(0,0,0,.28) 0%,rgba(0,0,0,.28) 42%,#000 68%)' : 'linear-gradient(#000,#000)';
    for (const c of [cs, cv]) { c.style.webkitMaskImage = m; c.style.maskImage = m; }
    if (W < 900) { cs.style.opacity = cv.style.opacity = cv.style.opacity && cv.style.opacity !== '0' ? '.7' : cv.style.opacity; } }
  function paintStill() { sx.clearRect(0, 0, W, H); T.still(sx); }
  function size() { dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
    for (const c of [cs, cv]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    sx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.setTransform(dpr, 0, 0, dpr, 0, 0); for (const k in SP) delete SP[k];
    S = {}; T.init(); paintStill(); if (theme !== 'net') mask();
    if (theme !== 'net') for (let i = 0; i < 360; i++) step(5); // start mid-flow, not empty
  }
  function step(dt) { cx.clearRect(0, 0, W, H); T.draw(dt); }
  let slow = false, probe = { n: 0, sum: 0 };
  function loop(now) { raf = 0; if (document.hidden || calm() || slow) return;
    const raw = last ? now - last : 16.67, dt = Math.min(raw, 60) / 16.67; last = now;
    if (raw < 500) { probe.n++; probe.sum += raw; if (probe.n === 120) { if (probe.sum / probe.n > 24) { slow = true; step(0); return; } probe.n = 0; probe.sum = 0; } }
    step(dt); raf = requestAnimationFrame(loop); }
  function start() { cancelAnimationFrame(raf); raf = 0; last = 0; if (calm() || slow) { step(0); return; } raf = requestAnimationFrame(loop); }

  const go = () => { size(); step(0); requestAnimationFrame(() => { const o = theme !== 'net' && W < 900 ? '.7' : '1'; cs.style.opacity = o; cv.style.opacity = o; }); start(); };
  (document.fonts && document.fonts.ready) ? document.fonts.ready.then(go) : go();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { size(); start(); }, 200); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  new MutationObserver(start).observe(root, { attributes: true, attributeFilter: ['class'] });
  rm.addEventListener && rm.addEventListener('change', start);
})();
