/* Day 13 visual layer: motion that explains. Respects Calm mode and reduced motion. */
(()=>{if(window.__v13)return;window.__v13=1;
const D=document,R=D.documentElement;
const still=()=>R.classList.contains('calm')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS='http://www.w3.org/2000/svg';
const css=D.createElement('style');css.id='v13css';css.textContent=`
.v13mv{all:unset;cursor:pointer;font:600 12.5px/1 var(--body,system-ui);padding:8px 12px;border-radius:999px;border:1px solid rgba(230,198,110,.55);color:#E6C66E;margin-left:auto}
.v13mv[aria-pressed=true]{background:#E6C66E;color:#0B1124}
.v13mv:focus-visible{outline:2px solid #E6C66E;outline-offset:2px}
#zmSvg .v13arc{fill:none;stroke:rgba(111,211,160,.8);stroke-width:2.2;stroke-dasharray:5 5;stroke-linecap:round;marker-end:url(#v13ah)}
#zmSvg .v13dot{fill:#6FD3A0}
#zmSvg .v13src{fill:none;stroke:#6FD3A0;stroke-width:1.4;opacity:.8}
#zmSvg .v13kia{fill:none;stroke:#FF9A9A;stroke-width:2.4;stroke-dasharray:4 4}
#zmSvg .v13lab{font:600 8.5px/1 var(--mono,monospace);fill:#FFB3B3;paint-order:stroke;stroke:#080C1A;stroke-width:2.4px}
.v13note{margin:8px 0 0;font-size:12.5px;line-height:1.5;color:var(--muted)}
.v13note b{color:#6FD3A0;font-weight:600}.v13note i{font-style:normal;color:#FF9A9A}
.lane{position:relative}
.v13run{position:absolute;width:12px;height:12px;border-radius:50%;pointer-events:none;opacity:0;z-index:2;
 box-shadow:0 0 0 4px rgba(230,198,110,.18),0 0 18px 4px rgba(230,198,110,.45);background:#E6C66E}
.lane.before .v13run.end{background:#FF7A7A;box-shadow:0 0 0 4px rgba(255,122,122,.2),0 0 18px 4px rgba(255,122,122,.5)}
.lane.after .v13run.end{background:#6FD3A0;box-shadow:0 0 0 4px rgba(111,211,160,.2),0 0 18px 4px rgba(111,211,160,.5)}
.st.v13hit{border-color:rgba(230,198,110,.7)!important;transition:border-color .3s}
.v13replay{all:unset;cursor:pointer;margin-top:14px;font:600 12.5px/1 var(--body,system-ui);color:#E6C66E;padding:8px 12px;border:1px solid rgba(230,198,110,.45);border-radius:999px}
.v13replay:focus-visible{outline:2px solid #E6C66E;outline-offset:2px}
.frow .tr{overflow:visible}
.v13drop{position:absolute;width:6px;height:6px;border-radius:50%;background:#FF7A7A;pointer-events:none;opacity:0}
@media print{.v13mv,.v13replay,.v13run,.v13drop{display:none!important}}`;
D.head.appendChild(css);

/* ---------- PULSE: evening moves on the zone map ---------- */
function pulse(){const M=window.ZMAP,svg=D.getElementById('zmSvg'),ph=D.getElementById('zmPh');if(!M||!svg||!ph)return;
 const Z=M.z,ids=Object.keys(Z);
 const short=ids.filter(z=>Z[z].mpiPM>1.1&&Z[z].recP>=5).sort((a,b)=>Z[b].recP-Z[a].recP);
 const quiet=ids.filter(z=>Z[z].mpiPM<0.8);
 const dist=(a,b)=>Math.hypot(Z[a].c[0]-Z[b].c[0],Z[a].c[1]-Z[b].c[1]);
 const pairs=short.map(t=>[quiet.slice().sort((a,b)=>dist(a,t)-dist(b,t))[0],t]);
 const btn=D.createElement('button');btn.type='button';btn.className='v13mv';btn.setAttribute('aria-pressed','false');btn.textContent='▶ Show the evening moves';
 ph.appendChild(btn);
 const note=D.createElement('p');note.className='v13note';note.hidden=true;
 note.innerHTML=`<b>Green arrows</b> link a quiet zone (Pressure Index below 0.80 at 17–20) to the nearest short zone where OR-Tools repositioning recovers 5% or more of lost jobs. <i>Red ring</i>: Kempegowda Airport, where moving partners can't help (−0.4%). An illustration of the method, not exact partner counts.`;
 (D.getElementById('zmLegend')||ph).after(note);
 let g=null,raf=0;
 function stop(){cancelAnimationFrame(raf);if(g){g.remove();g=null}note.hidden=true;btn.setAttribute('aria-pressed','false');btn.textContent='▶ Show the evening moves'}
 function start(){const pm=ph.querySelector('[data-ph=pm]');if(pm&&pm.getAttribute('aria-pressed')!=='true')pm.click();
  g=D.createElementNS(NS,'g');g.setAttribute('aria-hidden','true');svg.appendChild(g);
  g.innerHTML='<defs><marker id="v13ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#6FD3A0"/></marker></defs>';
  const paths=[];
  pairs.forEach(([s,t],i)=>{const[a,b]=Z[s].c,[c,d]=Z[t].c,mx=(a+c)/2,my=(b+d)/2,dx=c-a,dy=d-b,L=Math.hypot(dx,dy)||1,k=Math.min(60,L*.28);
   const qx=mx-dy/L*k,qy=my+dx/L*k,p=D.createElementNS(NS,'path');p.setAttribute('d',`M${a},${b} Q${qx},${qy} ${c},${d}`);p.setAttribute('class','v13arc');g.appendChild(p);
   const r=D.createElementNS(NS,'circle');r.setAttribute('cx',a);r.setAttribute('cy',b);r.setAttribute('r',6);r.setAttribute('class','v13src');g.appendChild(r);
   const dots=[0,1,2].map(()=>{const o=D.createElementNS(NS,'circle');o.setAttribute('r',3.8);o.setAttribute('class','v13dot');g.appendChild(o);return o});
   paths.push({p,dots,len:p.getTotalLength(),off:i*.17})});
  const k=Z['KIA']?'KIA':ids.find(z=>Z[z].name.indexOf('Airport')>-1);
  if(k){const[a,b]=Z[k].c,c=D.createElementNS(NS,'circle');c.setAttribute('cx',a);c.setAttribute('cy',b);c.setAttribute('r',26);c.setAttribute('class','v13kia');g.appendChild(c);
   const t=D.createElementNS(NS,'text');t.setAttribute('x',a+30);t.setAttribute('y',b+3);t.setAttribute('class','v13lab');t.textContent='moving can\'t help';g.appendChild(t)}
  note.hidden=false;btn.setAttribute('aria-pressed','true');btn.textContent='■ Hide the moves';
  const t0=performance.now();
  const frame=now=>{const T=(now-t0)/2600;paths.forEach(o=>o.dots.forEach((d,j)=>{let u=(T+o.off+j/3)%1;if(still())u=.5+j*.2;const q=o.p.getPointAtLength(o.len*u);d.setAttribute('cx',q.x);d.setAttribute('cy',q.y);d.setAttribute('opacity',still()?1:Math.sin(Math.PI*u))}));
   if(!still())raf=requestAnimationFrame(frame)};raf=requestAnimationFrame(frame)}
 btn.addEventListener('click',()=>{g?stop():start()});
 D.querySelectorAll('.zm-views button').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.v!=='flip')stop()}));
 ph.querySelectorAll('[data-ph=am],.zm-play').forEach(b=>b.addEventListener('click',stop));
}

/* ---------- BA: a job travelling through the evening process ---------- */
function process(){const lanes=D.querySelectorAll('#process .lane');if(!lanes.length)return;
 const run=lane=>{const st=[...lane.querySelectorAll('.st')];if(!st.length)return Promise.resolve();
  let dot=lane.querySelector('.v13run');if(!dot){dot=D.createElement('span');dot.className='v13run';lane.appendChild(dot)}
  dot.classList.remove('end');const lr=lane.getBoundingClientRect();
  const pts=st.map(s=>{const r=s.getBoundingClientRect();return[r.left-lr.left+r.width/2-6,r.top-lr.top-6]});
  if(still()){st.forEach(s=>s.classList.add('v13hit'));setTimeout(()=>st.forEach(s=>s.classList.remove('v13hit')),1200);return Promise.resolve()}
  return new Promise(res=>{let i=0;dot.style.transition='none';dot.style.left=pts[0][0]+'px';dot.style.top=pts[0][1]+'px';dot.style.opacity='1';
   const step=()=>{st.forEach(s=>s.classList.remove('v13hit'));st[i].classList.add('v13hit');if(i===st.length-1)dot.classList.add('end');
    if(++i<st.length){setTimeout(()=>{dot.style.transition='left .7s cubic-bezier(.6,0,.4,1),top .7s cubic-bezier(.6,0,.4,1)';dot.style.left=pts[i][0]+'px';dot.style.top=pts[i][1]+'px';setTimeout(step,720)},420)}
    else setTimeout(()=>{dot.style.opacity='0';st.forEach(s=>s.classList.remove('v13hit'));res()},1100)};step()})};
 const play=()=>run(lanes[0]).then(()=>lanes[1]&&run(lanes[1]));
 const flow=D.querySelector('#process .flow');if(!flow)return;
 const rb=D.createElement('button');rb.type='button';rb.className='v13replay';rb.textContent='▶ Follow one evening job';flow.after(rb);rb.addEventListener('click',play);
 if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>.45){io.disconnect();setTimeout(play,500)}}),{threshold:[.45]});io.observe(flow)}}

/* ---------- ORGEE: shoppers dropping out at the product page ---------- */
function funnel(){const rows=D.querySelectorAll('#funnel .frow');if(rows.length<2)return;
 const leak=rows[1].querySelector('.tr');if(!leak)return;
 const drop=()=>{if(still())return;const w=leak.getBoundingClientRect().width,fill=leak.querySelector('i');const fw=fill?fill.getBoundingClientRect().width:w*.8;
  for(let n=0;n<26;n++){const s=D.createElement('span');s.className='v13drop';s.style.left=(fw*.36+Math.random()*fw*.62)+'px';s.style.top='40px';leak.appendChild(s);
   const dx=(Math.random()-.5)*30,dy=40+Math.random()*50,dl=Math.random()*1600;
   s.animate([{transform:'translate(0,0)',opacity:0},{opacity:.9,offset:.15},{transform:`translate(${dx}px,${dy}px)`,opacity:0}],{duration:1400+Math.random()*700,delay:dl,easing:'cubic-bezier(.3,0,.7,1)'}).onfinish=()=>s.remove()}};
 if('IntersectionObserver' in window){let n=0;const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){setTimeout(drop,1500);if(++n>=2)io.disconnect()}}),{threshold:.6});io.observe(leak)}}

const go=()=>{try{pulse()}catch(e){}try{process()}catch(e){}try{funnel()}catch(e){}};
D.readyState==='loading'?D.addEventListener('DOMContentLoaded',go):go();
})();
