/* Daylight mode. Loaded blocking at the end of <head>, so the light palette is ready before first paint.
   Every colour the site uses (stylesheets, inline styles, SVG attributes) is mapped to a light-theme
   counterpart in OKLCH: dark surfaces become near-white, light text becomes near-black, accents keep
   their hue but get darker so they stay readable on white. Canvases are inverted with a hue-rotate. */
(()=>{if(window.__aaTheme)return;window.__aaTheme=1;
const D=document,R=D.documentElement,KEY='aa_theme';
let saved=null;try{saved=localStorage.getItem(KEY)}catch(_){}
let light=saved==='light';
try{const q=new URLSearchParams(location.search).get('theme');if(q==='light'||q==='dark')light=q==='light'}catch(_){}

/* ---------- colour maths (sRGB <-> OKLab) ---------- */
const lin=c=>(c/=255)<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
const gam=c=>{c=c<=.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-.055;return Math.round(Math.max(0,Math.min(1,c))*255)};
function toLab(r,g,b){r=lin(r);g=lin(g);b=lin(b);
 const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
 return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
function toRgb(L,a,b){const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
 return[gam(4.0767416621*l-3.3077115913*m+.2309699292*s),gam(-1.2684380046*l+2.6097574011*m-.3413193965*s),gam(-.0041960863*l-.7034186147*m+1.707614701*s)]}
const NL=[[0,1],[.1,.968],[.2,.985],[.27,.995],[.33,.87],[.45,.74],[.6,.55],[.72,.44],[.85,.3],[.95,.2],[1,.14]];
function pl(x,P){for(let i=1;i<P.length;i++)if(x<=P[i][0]){const[a,b]=P[i-1],[c,d]=P[i];return b+(d-b)*(x-a)/(c-a)}return P[P.length-1][1]}
const memo=new Map();
function mapRGB(r,g,b,mode){const k=r+','+g+','+b+mode;let v=memo.get(k);if(v)return v;
 let[L,A,B]=toLab(r,g,b);const C=Math.hypot(A,B);
 if(mode==='shadow'){v=[r,g,b];memo.set(k,v);return v}
 let L2,f=1;
 if(C<.055){L2=pl(L,NL);f=.6}
 else if(L>=.5){const h=(Math.atan2(B,A)*180/Math.PI+360)%360;L2=(h>60&&h<115)?.555-(L-.5)*.1:.5-(L-.5)*.18;f=(h>60&&h<115)?1.25:Math.min(1.15,.16/C+.75)}
 else if(L<.3){L2=pl(L,NL);f=.35}
 else{L2=L}
 v=toRgb(L2,A*f,B*f);memo.set(k,v);return v}
const NAMED={white:[255,255,255],black:[0,0,0]};
const RX=/#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,/]\s*([\d.]+%?)\s*)?\)|\b(white|black)\b/gi;
function mapStr(str,mode){if(!str||str.indexOf('url(')>-1&&!/#|rgb|white|black/i.test(str.replace(/url\([^)]*\)/g,'')))return str;
 return str.replace(/url\([^)]*\)|var\([^)]*\)/g,m=>'\u0000'+escape(m)+'\u0000').replace(RX,(m,hex,r,g,b,a,nm)=>{let c,al=null;
  if(hex){let h=hex;if(h.length<5)h=h.split('').map(x=>x+x).join('');c=[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];if(h.length===8)al=parseInt(h.slice(6,8),16)/255}
  else if(nm){c=NAMED[nm.toLowerCase()]}
  else{c=[+r,+g,+b];if(a!=null)al=a.endsWith('%')?parseFloat(a)/100:+a}
  if(mode==='shadow'){const aa=(al==null?1:al)*.28;return`rgba(${c[0]},${c[1]},${c[2]},${+aa.toFixed(3)})`}
  if(mode==='bg'&&al!=null&&al<1)al*=.6;
  const o=mapRGB(c[0],c[1],c[2],'c');return al==null?`rgb(${o[0]},${o[1]},${o[2]})`:`rgba(${o[0]},${o[1]},${o[2]},${+al.toFixed(3)})`})
 .replace(/\u0000([^\u0000]*)\u0000/g,(m,x)=>unescape(x))}
const COLORISH=/color|background|border|outline|fill|stroke|shadow|^--|caret|decoration|column-rule/;
const modeFor=p=>/shadow/.test(p)?'shadow':/background/.test(p)?'bg':'c';

/* ---------- stylesheet clone ---------- */
let sheet=null;const done=new WeakSet();
function declText(st){let out='';for(let i=0;i<st.length;i++){const p=st[i];if(!COLORISH.test(p))continue;const v=st.getPropertyValue(p);if(!/#|rgb|white|black/i.test(v))continue;
  const nv=mapStr(v,modeFor(p));if(nv!==v)out+=p+':'+nv+(st.getPropertyPriority(p)?' !important':'')+';'}return out}
function walk(rules,out){for(const r of rules){
  if(r.type===1){const t=declText(r.style);if(t)out.push(r.selectorText+'{'+t+'}')}
  else if(r.type===4){if(/print/.test(r.media.mediaText)&&!/screen/.test(r.media.mediaText))continue;const o=[];walk(r.cssRules,o);if(o.length)out.push('@media '+r.media.mediaText+'{'+o.join('')+'}')}
  else if(r.type===12){const o=[];walk(r.cssRules,o);if(o.length)out.push('@supports '+r.conditionText+'{'+o.join('')+'}')}
  else if(r.type===7){let o='';for(const k of r.cssRules){o+=k.keyText+'{'+declTextAll(k.style)+'}'}out.push('@keyframes '+r.name+'{'+o+'}')}}}
function declTextAll(st){let out='';for(let i=0;i<st.length;i++){const p=st[i],v=st.getPropertyValue(p);out+=p+':'+(COLORISH.test(p)?mapStr(v,modeFor(p)):v)+';'}return out}
function build(){const out=[];for(const s of D.styleSheets){const n=s.ownerNode;if(!n||n.id==='aaLight'||n.id==='aaLightBase'||done.has(s))continue;
  if(s.media&&s.media.mediaText&&/print/.test(s.media.mediaText))continue;let rs;try{rs=s.cssRules}catch(_){continue}done.add(s);walk(rs,out)}
 if(!out.length)return;if(!sheet){sheet=D.createElement('style');sheet.id='aaLight'}
 sheet.textContent+=out.join('\n')+'\n';if(light)(D.head||R).appendChild(sheet)}
const BASE=`html.aa-light{color-scheme:light}
html.aa-light canvas:not(.aa-keep){filter:invert(1) hue-rotate(180deg)}
html.aa-light #gl{opacity:.55}
html.aa-light .aa-w{color:#fff!important}
html.aa-light .out{background:#fff!important;border:1px solid var(--line)}
html.aa-light ::selection{background:rgba(42,74,155,.18)}
.aathm{all:unset;cursor:pointer;width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;border:1px solid var(--line);color:var(--ink);flex:none}
.aathm:hover,.aathm:focus-visible{border-color:var(--gold);outline:none}
.aathm svg{width:17px;height:17px}.aathm .sun{display:none}html.aa-light .aathm .sun{display:block}html.aa-light .aathm .moon{display:none}
@media (max-width:420px){.aathm{width:32px;height:32px}}
@media (max-width:600px){.aathl{display:none!important}}
html.aa-fade *{transition:background-color .35s,color .35s,border-color .35s!important}
@media print{.aathm{display:none!important}}`;
const base=D.createElement('style');base.id='aaLightBase';base.textContent=BASE;(D.head||R).appendChild(base);

/* ---------- inline styles + SVG attributes ---------- */
const orig=new WeakMap(),last=new WeakMap(),ATTR=['fill','stroke','stop-color','flood-color','lighting-color','color'];
function fixEl(el){if(el.nodeType!==1||el.closest&&el.closest('.aa-keep'))return;
 const st=el.getAttribute('style');
 if(st&&/#|rgb|white|black/i.test(st)&&last.get(el)!==st){if(!orig.has(el)||last.get(el)!==st)orig.set(el,st);
  const parts=st.split(/;(?![^(]*\))/).map(d=>{const i=d.indexOf(':');if(i<0)return d;const p=d.slice(0,i).trim().toLowerCase(),v=d.slice(i+1);return COLORISH.test(p)?d.slice(0,i+1)+mapStr(v,modeFor(p)):d});
  const ns=parts.join(';');last.set(el,ns);if(ns!==st)el.setAttribute('style',ns)}
 for(const a of ATTR){const v=el.getAttribute(a);if(v&&/#|rgb|white|black/i.test(v)){const kk='aa-'+a;if(el.getAttribute('data-'+kk+'-l')===v)continue;el.setAttribute('data-'+kk,v);const nv=mapStr(v,'c');el.setAttribute('data-'+kk+'-l',nv);el.setAttribute(a,nv)}}}
function unfixEl(el){if(el.nodeType!==1)return;if(orig.has(el)&&last.get(el)===el.getAttribute('style')){el.setAttribute('style',orig.get(el))}orig.delete(el);last.delete(el);
 for(const a of ATTR){const o=el.getAttribute('data-aa-'+a);if(o!=null){el.setAttribute(a,o);el.removeAttribute('data-aa-'+a);el.removeAttribute('data-aa-'+a+'-l')}}}
function sweep(root,fn){if(root.nodeType!==1)return;fn(root);root.querySelectorAll('[style],[fill],[stroke],[stop-color]').forEach(fn)}
/* text sitting on a strong (dark-ish, saturated) fill gets white ink */
const PC=/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/;
function strongBg(cs){let m=PC.exec(cs.backgroundImage&&cs.backgroundImage!=='none'?cs.backgroundImage:'');if(!m){m=PC.exec(cs.backgroundColor);if(!m||(m[4]!=null&&+m[4]<.6))return false}
 else if(m[4]!=null&&+m[4]<.6)return false;const[L]=toLab(+m[1],+m[2],+m[3]);return L<.6}
function inkL(cs){const m=PC.exec(cs.color);if(!m)return 1;return toLab(+m[1],+m[2],+m[3])[0]}
let ctT=0,ctN=0;function contrast(){if(ctT)return;ctT=setTimeout(()=>{ctT=0;if(!light||!D.body)return;if(++ctN>400)return;
 D.querySelectorAll('.aa-w').forEach(e=>e.classList.remove('aa-w'));
 D.body.querySelectorAll('a,button,span,b,strong,em,label,li,td,th,div,p,kbd,small,i,mark,h1,h2,h3,h4').forEach(e=>{if(!e.firstChild)return;const cs=getComputedStyle(e);if(cs.display==='none'||cs.backgroundClip==='text'||cs.webkitBackgroundClip==='text'||e.offsetHeight>160)return;if(strongBg(cs)&&inkL(cs)<.55)e.classList.add('aa-w')})},60)}
let mo=null;
function observe(){if(mo)return;mo=new MutationObserver(ms=>{if(!light)return;let css=false;for(const m of ms){
  if(m.type==='childList'){m.addedNodes.forEach(n=>{if(n.nodeType!==1)return;if(n.tagName==='STYLE'||n.tagName==='LINK')css=true;else sweep(n,fixEl)})}
  else if(m.type==='attributes'){const el=m.target;if(m.attributeName==='style'){const v=el.getAttribute('style');if(v!==last.get(el)){orig.delete(el);fixEl(el)}}else{const a=m.attributeName,v=el.getAttribute(a);if(v!==el.getAttribute('data-aa-'+a+'-l'))fixEl(el)}}}
  contrast();
  if(css)setTimeout(()=>{build();if(sheet&&light)(D.head||R).appendChild(sheet)},0)});
 mo.observe(R,{subtree:true,childList:true,attributes:true,attributeFilter:['style','fill','stroke','stop-color']})}

function apply(on,anim){light=on;
 if(anim){R.classList.add('aa-fade');setTimeout(()=>R.classList.remove('aa-fade'),450)}
 R.classList.toggle('aa-light',on);R.setAttribute('data-theme',on?'light':'dark');
 const mc=D.querySelector('meta[name="theme-color"]');if(mc){if(!mc.dataset.dark)mc.dataset.dark=mc.content;mc.content=on?'#F6F8FC':mc.dataset.dark}
 if(on){build();if(sheet)(D.head||R).appendChild(sheet);if(D.body)sweep(D.body,fixEl);observe();contrast()}
 else{if(sheet&&sheet.parentNode)sheet.remove();if(D.body)sweep(D.body,unfixEl);D.querySelectorAll('.aa-w').forEach(e=>e.classList.remove('aa-w'))}
 D.querySelectorAll('.aathm').forEach(b=>{b.setAttribute('aria-pressed',on);b.title=on?'Switch to dark mode':'Switch to daylight mode';b.setAttribute('aria-label',b.title)});
 try{dispatchEvent(new CustomEvent('aa-theme',{detail:on?'light':'dark'}))}catch(_){}}
function toggle(){const on=!light;try{localStorage.setItem(KEY,on?'light':'dark')}catch(_){}apply(on,!matchMedia('(prefers-reduced-motion: reduce)').matches)}
window.aaTheme={toggle,isLight:()=>light,map:mapStr};
if(light){apply(true,false)}
D.addEventListener('DOMContentLoaded',()=>{if(light){build();sweep(D.body,fixEl);observe()}
 const ul=D.querySelector('header.nav ul');
 if(ul&&!ul.querySelector('.aathm')){const li=D.createElement('li');li.className='aathl';
  li.innerHTML='<button class="aathm" type="button" aria-pressed="false"><svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg></button>';
  const nx=ul.querySelector('li.navx');ul.insertBefore(li,nx?nx.nextSibling:ul.firstChild);li.firstChild.addEventListener('click',toggle)}
 apply(light,false);
 const dl=D.getElementById('keysList');if(dl&&!dl.querySelector('[data-aal]'))dl.insertAdjacentHTML('beforeend','<dt data-aal><kbd>L</kbd></dt><dd>Daylight / dark mode</dd>');
 const mp=D.getElementById('mmpanel');if(mp&&!mp.querySelector('[data-aam]')){const b=D.createElement('button');b.type='button';b.dataset.aam='1';b.innerHTML='Daylight mode<span id="aamS">'+(light?'on':'off')+'</span>';b.addEventListener('click',e=>{e.stopPropagation();toggle();const s=D.getElementById('aamS');if(s)s.textContent=light?'on':'off'});const em=mp.querySelector('a[href^="mailto"]');mp.insertBefore(b,em)}
});
addEventListener('load',()=>{if(light){build();contrast()}});
addEventListener('keydown',e=>{if((e.key!=='l'&&e.key!=='L')||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t.closest&&t.closest('input,textarea,select,[contenteditable]'))return;if(D.querySelector('dialog[open]'))return;toggle()});
})();
