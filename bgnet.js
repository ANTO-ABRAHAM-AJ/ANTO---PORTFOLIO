/* bgnet.js: a quiet background for the inner pages.
   A slow network of data points (blue, a few gold) and one wireframe globe in the corner.
   Static in Calm mode and for "reduced motion"; paused when the tab is hidden. */
(() => {
  if (window.__bgnet) return; window.__bgnet = true;
  const root = document.documentElement;
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  const cv = document.createElement('canvas');
  cv.id = 'bgnet'; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:0;transition:opacity 1.2s ease';
  const bg = document.querySelector('body > .bg');
  bg && bg.nextSibling ? bg.parentNode.insertBefore(cv, bg.nextSibling) : document.body.prepend(cv);
  const cx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, pts = [], globe = null, raf = 0, last = 0, t = 0;
  const calm = () => root.classList.contains('calm') || rm.matches;

  // icosphere (one subdivision): 42 vertices, 120 edges
  function icosphere() {
    const p = (1 + Math.sqrt(5)) / 2;
    let v = [[-1,p,0],[1,p,0],[-1,-p,0],[1,-p,0],[0,-1,p],[0,1,p],[0,-1,-p],[0,1,-p],[p,0,-1],[p,0,1],[-p,0,-1],[-p,0,1]];
    let f = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
    const norm = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
    v = v.map(norm);
    const mid = {}, getMid = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (mid[k] != null) return mid[k];
      v.push(norm([(v[a][0]+v[b][0])/2,(v[a][1]+v[b][1])/2,(v[a][2]+v[b][2])/2])); return mid[k] = v.length - 1; };
    const nf = []; f.forEach(([a,b,c]) => { const ab=getMid(a,b), bc=getMid(b,c), ca=getMid(c,a); nf.push([a,ab,ca],[b,bc,ab],[c,ca,bc],[ab,bc,ca]); });
    const e = new Set(); nf.forEach(([a,b,c]) => [[a,b],[b,c],[c,a]].forEach(([x,y]) => e.add(x < y ? x + ',' + y : y + ',' + x)));
    return { v, e: [...e].map(s => s.split(',').map(Number)) };
  }

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = W < 700 ? 34 : W < 1100 ? 52 : 70;
    pts = Array.from({ length: n }, (_, i) => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .12, vy: (Math.random() - .5) * .12,
      r: Math.random() * 1.1 + .7, gold: i % 9 === 0
    }));
    globe = W >= 900 ? (globe && globe.v ? globe : icosphere()) : null;
  }

  function draw(dt) {
    cx.clearRect(0, 0, W, H);
    const link = W < 700 ? 110 : 150, l2 = link * link;
    // lines
    cx.lineWidth = .6;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < l2) {
          const k = 1 - d2 / l2;
          cx.strokeStyle = (a.gold || b.gold) ? `rgba(230,198,110,${(.16 * k).toFixed(3)})` : `rgba(126,162,255,${(.14 * k).toFixed(3)})`;
          cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke();
        }
      }
    }
    // points
    for (const p of pts) {
      cx.fillStyle = p.gold ? 'rgba(230,198,110,.55)' : 'rgba(126,162,255,.45)';
      cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.2832); cx.fill();
      if (dt) { p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
        if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20; }
    }
    // wireframe globe, top right
    if (globe) {
      const R = Math.min(170, W * .12), gx = W - R * .55, gy = R * .95;
      const ay = t * .00012, ax = .42, cY = Math.cos(ay), sY = Math.sin(ay), cX = Math.cos(ax), sX = Math.sin(ax);
      const P = globe.v.map(([x, y, z]) => { const x1 = x * cY + z * sY, z1 = -x * sY + z * cY, y1 = y * cX - z1 * sX, z2 = y * sX + z1 * cX;
        return [gx + x1 * R, gy + y1 * R, z2]; });
      cx.lineWidth = .7;
      for (const [a, b] of globe.e) {
        const depth = (P[a][2] + P[b][2]) / 2;            // -1 back … 1 front
        cx.strokeStyle = `rgba(230,198,110,${(.05 + .11 * (depth + 1) / 2).toFixed(3)})`;
        cx.beginPath(); cx.moveTo(P[a][0], P[a][1]); cx.lineTo(P[b][0], P[b][1]); cx.stroke();
      }
    }
  }

  function loop(now) {
    raf = 0;
    if (document.hidden || calm()) return;
    const dt = last ? Math.min(now - last, 60) : 16; last = now;
    t += dt;
    draw(dt / 16);
    raf = requestAnimationFrame(loop);
  }
  function start() { cancelAnimationFrame(raf); raf = 0; last = 0;
    if (calm()) { draw(0); return; }
    raf = requestAnimationFrame(loop); }

  size(); draw(0);
  requestAnimationFrame(() => { cv.style.opacity = '1'; });
  start();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { size(); start(); }, 200); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  new MutationObserver(start).observe(root, { attributes: true, attributeFilter: ['class'] });
  rm.addEventListener && rm.addEventListener('change', start);
})();
