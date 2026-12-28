/* bgnet.js: quiet backgrounds for the inner pages, each telling its page's story.
   EFPIP  = payments moving through a network; now and then one is flagged and caught.
   ORGEE  = a shopping funnel; many drop off at each stage, a few become purchases.
   PULSE  = a city of zones; partners move, demand pings appear.
   Others = a slow network of data points.
   Static in Calm mode and for "reduced motion"; paused when the tab is hidden; lighter on phones. */
(() => {
  if (window.__bgnet) return; window.__bgnet = true;
  const root = document.documentElement;
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  const path = location.pathname.toLowerCase();
  const theme = /\befpip/.test(path) ? 'efpip' : /\borgee/.test(path) ? 'orgee' : /\bpulse/.test(path) ? 'pulse' : 'net';
  const cv = document.createElement('canvas');
  cv.id = 'bgnet'; cv.setAttribute('aria-hidden', 'true'); cv.dataset.theme = theme;
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:0;transition:opacity 1.2s ease';
  const bg = document.querySelector('body > .bg');
  bg && bg.nextSibling ? bg.parentNode.insertBefore(cv, bg.nextSibling) : document.body.prepend(cv);
  const cx = cv.getContext('2d');
  const BLUE = '126,162,255', GOLD = '230,198,110', RED = '255,107,107';
  let W = 0, H = 0, dpr = 1, raf = 0, last = 0, S = {};
  const calm = () => root.classList.contains('calm') || rm.matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const small = () => W < 700;
  const dot = (x, y, r, rgb, a) => { cx.fillStyle = `rgba(${rgb},${a})`; cx.beginPath(); cx.arc(x, y, r, 0, 6.2832); cx.fill(); };
  const line = (x1, y1, x2, y2, rgb, a, w = .6) => { cx.strokeStyle = `rgba(${rgb},${a})`; cx.lineWidth = w; cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x2, y2); cx.stroke(); };
  const ring = (x, y, r, rgb, a, w = 1) => { cx.strokeStyle = `rgba(${rgb},${a})`; cx.lineWidth = w; cx.beginPath(); cx.arc(x, y, r, 0, 6.2832); cx.stroke(); };

  /* ---------- default: drifting network ---------- */
  const NET = {
    init() { const n = small() ? 34 : W < 1100 ? 52 : 70;
      S.pts = Array.from({ length: n }, (_, i) => ({ x: rnd(0, W), y: rnd(0, H), vx: rnd(-.06, .06), vy: rnd(-.06, .06), r: rnd(.7, 1.8), gold: i % 9 === 0 })); },
    draw(dt) { const link = small() ? 110 : 150, l2 = link * link, P = S.pts;
      // lines grouped into a few brightness buckets, so each bucket is one stroke (cheap to draw)
      const B = [[], [], [], [], [], [], [], []];
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
        const a = P[i], b = P[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < l2) { const k = Math.min(3, Math.floor((1 - d2 / l2) * 4)); B[(a.gold || b.gold ? 4 : 0) + k].push(a.x, a.y, b.x, b.y); } }
      cx.lineWidth = .6;
      for (let q = 0; q < 8; q++) { const L = B[q]; if (!L.length) continue;
        cx.strokeStyle = `rgba(${q >= 4 ? GOLD : BLUE},${((q >= 4 ? .16 : .14) * ((q % 4) + .5) / 4).toFixed(3)})`;
        cx.beginPath(); for (let m = 0; m < L.length; m += 4) { cx.moveTo(L[m], L[m + 1]); cx.lineTo(L[m + 2], L[m + 3]); } cx.stroke(); }
      for (const p of P) { dot(p.x, p.y, p.r, p.gold ? GOLD : BLUE, p.gold ? .55 : .45);
        if (dt) { p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
          if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20; } } }
  };

  /* ---------- EFPIP: payments through a network ---------- */
  const EF = {
    init() { const n = small() ? 26 : 46;
      S.nodes = Array.from({ length: n }, () => ({ x: rnd(0, W), y: rnd(0, H), vx: rnd(-.025, .025), vy: rnd(-.025, .025) }));
      S.pk = []; S.flash = []; S.spawn = 0; S.edges = []; this.links();
      for (let i = 0; i < (small() ? 8 : 16); i++) this.add(rnd(0, 1)); },
    links() { const L = small() ? 150 : 190, l2 = L * L, N = S.nodes; S.edges = [];
      for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const dx = N[i].x - N[j].x, dy = N[i].y - N[j].y; if (dx * dx + dy * dy < l2) S.edges.push([i, j]); } },
    add(t = 0) { if (!S.edges.length) return; const e = S.edges[Math.floor(Math.random() * S.edges.length)], rev = Math.random() < .5;
      S.pk.push({ a: rev ? e[1] : e[0], b: rev ? e[0] : e[1], t, sp: rnd(.0035, .0075), fraud: Math.random() < .05 }); },
    draw(dt) { const N = S.nodes;
      if (dt) { for (const n of N) { n.x += n.vx * dt; n.y += n.vy * dt; if (n.x < -30) n.x = W + 30; else if (n.x > W + 30) n.x = -30; if (n.y < -30) n.y = H + 30; else if (n.y > H + 30) n.y = -30; }
        S.relink = (S.relink || 0) + dt; if (S.relink > 60) { S.relink = 0; this.links(); } }
      cx.strokeStyle = `rgba(${BLUE},.07)`; cx.lineWidth = .6; cx.beginPath(); for (const [i, j] of S.edges) { cx.moveTo(N[i].x, N[i].y); cx.lineTo(N[j].x, N[j].y); } cx.stroke();
      for (const n of N) dot(n.x, n.y, 1.4, BLUE, .4);
      for (let k = S.pk.length - 1; k >= 0; k--) { const p = S.pk[k], A = N[p.a], B = N[p.b];
        if (!A || !B) { S.pk.splice(k, 1); continue; }
        const x = A.x + (B.x - A.x) * p.t, y = A.y + (B.y - A.y) * p.t;
        if (p.fraud) { dot(x, y, 2.4, RED, .75); dot(x, y, 6, RED, .08); } else dot(x, y, 1.6, BLUE, .7);
        if (dt) { p.t += p.sp * dt; if (p.t >= 1) { if (p.fraud) S.flash.push({ x: B.x, y: B.y, r: 3, a: .55 }); S.pk.splice(k, 1); } } }
      for (let k = S.flash.length - 1; k >= 0; k--) { const f = S.flash[k]; ring(f.x, f.y, f.r, GOLD, f.a, 1.2);
        if (dt) { f.r += .45 * dt; f.a -= .007 * dt; if (f.a <= 0) S.flash.splice(k, 1); } }
      if (dt) { S.spawn += dt; const every = small() ? 18 : 9; while (S.spawn > every) { S.spawn -= every; if (S.pk.length < (small() ? 14 : 28)) this.add(); } } }
  };

  /* ---------- ORGEE: a shopping funnel ---------- */
  const OR = {
    init() { S.p = []; S.spawn = 0; S.cx = small() ? W * .5 : W * .78; S.top = small() ? W * .42 : Math.min(W * .2, 300); S.bot = small() ? 28 : 46;
      S.stages = [.22, .44, .66, .86]; },
    half(y) { const k = Math.min(Math.max(y / H, 0), 1); return S.top + (S.bot - S.top) * k; },
    add(y = -10) { S.p.push({ u: rnd(-1, 1), y, v: rnd(.35, .6), st: 0, out: 0, gold: false }); },
    draw(dt) {
      for (const s of S.stages) { const y = s * H, h = this.half(y); line(S.cx - h, y, S.cx + h, y, BLUE, .13); }
      cx.setLineDash([3, 6]); line(S.cx - S.top, 0, S.cx - S.bot, H, BLUE, .11); line(S.cx + S.top, 0, S.cx + S.bot, H, BLUE, .11); cx.setLineDash([]);
      for (let k = S.p.length - 1; k >= 0; k--) { const p = S.p[k];
        let x = S.cx + p.u * this.half(p.y); if (p.out) x += p.out * 26 * Math.sign(p.u || 1);
        const a = p.out ? Math.max(0, .5 - p.out * .5) : .55;
        if (p.gold) { dot(x, p.y, 2.2, GOLD, .8); dot(x, p.y, 6, GOLD, .1); } else dot(x, p.y, 1.5, BLUE, a);
        if (dt) { if (p.out) { p.out += .02 * dt; if (p.out >= 1) { S.p.splice(k, 1); continue; } }
          else { p.y += p.v * dt;
            while (p.st < S.stages.length && p.y > S.stages[p.st] * H) { if (Math.random() < .42) { p.out = .01; break; } p.st++; }
            if (!p.out && p.st >= S.stages.length) p.gold = true;
            if (p.y > H + 12) { S.p.splice(k, 1); } } } }
      if (dt) { S.spawn += dt; const every = small() ? 9 : 4.5; while (S.spawn > every) { S.spawn -= every; if (S.p.length < (small() ? 40 : 80)) this.add(); } } }
  };

  /* ---------- PULSE: a city of zones ---------- */
  const PU = {
    init() { const s = small() ? 70 : 92; S.s = s; S.cells = [];
      const hw = s * Math.sqrt(3) / 2;
      for (let r = -1, y = -s; y < H + s; r++, y += s * 1.5) for (let x = (r % 2 ? hw : 0) - hw * 2; x < W + hw * 2; x += hw * 2) S.cells.push({ x, y });
      const n = small() ? 10 : 22; S.par = Array.from({ length: n }, () => { const c = this.pick(); return { x: c.x, y: c.y, tx: c.x, ty: c.y, wait: rnd(0, 120) }; });
      S.pings = []; S.ping = 0; this.grid(); },
    grid() { // draw the zone grid once into an offscreen canvas
      const g = document.createElement('canvas'); g.width = cv.width; g.height = cv.height; const gx = g.getContext('2d'); gx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gx.strokeStyle = `rgba(${BLUE},.055)`; gx.lineWidth = .7;
      for (const c of S.cells) { this.hex(gx, c.x, c.y, S.s); gx.stroke(); } S.g = g; },
    pick() { return S.cells[Math.floor(Math.random() * S.cells.length)]; },
    hex(c, x, y, s) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6, px = x + s * Math.cos(a), py = y + s * Math.sin(a); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); },
    draw(dt) { cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(S.g, 0, 0); cx.restore();
      for (let k = S.pings.length - 1; k >= 0; k--) { const g = S.pings[k];
        cx.fillStyle = `rgba(${GOLD},${(g.a * .12).toFixed(3)})`; this.hex(cx, g.x, g.y, S.s * .96); cx.fill();
        ring(g.x, g.y, g.r, GOLD, g.a * .6, 1);
        if (dt) { g.r += .35 * dt; g.a -= .0045 * dt; if (g.a <= 0) S.pings.splice(k, 1); } }
      for (const p of S.par) { dot(p.x, p.y, 1.8, BLUE, .65);
        if (dt) { const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy);
          if (d > 1) { const st = Math.min(d, .9 * dt); p.x += dx / d * st; p.y += dy / d * st; line(p.x, p.y, p.x - dx / d * 7, p.y - dy / d * 7, BLUE, .3, 1); }
          else if ((p.wait -= dt) <= 0) { const near = S.pings.find(g => Math.hypot(g.x - p.x, g.y - p.y) < S.s * 4);
            const c = near || this.pick(); p.tx = c.x; p.ty = c.y; p.wait = rnd(40, 160); } } }
      if (dt) { S.ping += dt; const every = small() ? 110 : 60; if (S.ping > every) { S.ping = 0; const c = this.pick(); S.pings.push({ x: c.x, y: c.y, r: 4, a: 1 }); } } }
  };

  const T = { net: NET, efpip: EF, orgee: OR, pulse: PU }[theme];

  function size() { dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0); S = {}; T.init();
    if (theme !== 'net') for (let i = 0; i < 320; i++) T.draw(6); } // start mid-flow, not empty
  function frame(dt) { cx.clearRect(0, 0, W, H); T.draw(dt); }
  // if the page gets slow with the background moving, keep it still for this visit
  let slow = false, probe = { n: 0, sum: 0 };
  function loop(now) { raf = 0; if (document.hidden || calm() || slow) return;
    const raw = last ? now - last : 16.67, dt = Math.min(raw, 60) / 16.67; last = now;
    if (raw < 500) { probe.n++; probe.sum += raw; if (probe.n === 120) { if (probe.sum / probe.n > 24) { slow = true; frame(0); return; } probe.n = 0; probe.sum = 0; } }
    frame(dt); raf = requestAnimationFrame(loop); }
  function start() { cancelAnimationFrame(raf); raf = 0; last = 0; if (calm() || slow) { frame(0); return; } raf = requestAnimationFrame(loop); }

  size(); frame(0); requestAnimationFrame(() => { cv.style.opacity = '1'; }); start();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { size(); start(); }, 200); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  new MutationObserver(start).observe(root, { attributes: true, attributeFilter: ['class'] });
  rm.addEventListener && rm.addEventListener('change', start);
})();
