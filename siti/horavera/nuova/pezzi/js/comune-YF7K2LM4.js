import{a as I,b as ie,c as J}from"./comune-I3F7HOXH.js";var h=I(ie(),1),o=I(J(),1),x=(c,p=0,d=1)=>Math.min(d,Math.max(p,c)),se=c=>{let p=x(c);return p*p*(3-2*p)},le=(c,p)=>{let d=x(c),b=x(p,0,.6),t=d-.5;return(1-b)*d+b*(4*t**3+.5)};function ae(c,p){let d=[];for(let[b,t]of c.entries()){if(t.mobileClip&&!t.mobilePoster)throw new Error(`Scene ${t.id} needs mobilePoster for mobileClip`);d.push({clip:t.clip,key:`scene:${t.id}`,kind:"scene",linger:t.linger??0,mobileClip:t.mobileClip,mobilePoster:t.mobilePoster,mobileObjectPosition:t.mobileObjectPosition??t.objectPosition??"50% 50%",nextSectionIndex:b,objectPosition:t.objectPosition??"50% 50%",poster:t.poster,scene:t,sectionIndex:b,weight:t.scroll??1.4});let m=p[b];if(b<c.length-1&&m?.clip){if(m.mobileClip&&!m.mobilePoster)throw new Error(`Connector after ${t.id} needs mobilePoster for mobileClip`);let f=c[b+1];d.push({clip:m.clip,key:`connector:${t.id}:${f.id}`,kind:"connector",linger:0,mobileClip:m.mobileClip,mobilePoster:m.mobilePoster,mobileObjectPosition:f.mobileObjectPosition??f.objectPosition??"50% 50%",nextSectionIndex:b+1,objectPosition:f.objectPosition??"50% 50%",poster:m.poster,sectionIndex:b,weight:m.scroll??.8})}}return d}function ce({scenes:c,connectors:p,theme:d,className:b,onActiveSectionChange:t}){let m=(0,h.useRef)(null),f=(0,h.useRef)(null),U=(0,h.useRef)(t),[K,Q]=(0,h.useState)(0),y=(0,h.useMemo)(()=>ae(c,p??[]),[p,c]);if(U.current=t,(0,h.useEffect)(()=>{let r=m.current;if(!r||y.length===0)return;let g=[...r.querySelectorAll("[data-scroll-scrub-layer]")],l=[...r.querySelectorAll("[data-scroll-scrub-band]")];if(g.length!==y.length||l.length!==y.length)throw new Error("ScrollScrub segment markup is out of sync");let S=window.matchMedia("(prefers-reduced-motion: reduce)").matches,k=window.matchMedia("(hover: none) and (pointer: coarse)").matches,ee=window.matchMedia("(max-width: 860px)"),R=()=>k||ee.matches,F=e=>R()&&e.mobileClip?e.mobileClip:e.clip,_=y.map((e,n)=>({...e,band:l[n],current:0,end:0,failed:!1,layer:g[n],loading:!1,ready:!1,start:0,target:0,visible:n===0})),P=-1,C=!1,j=!0,T=0,E=0,O=1,w=window.innerHeight,$=window.innerWidth,A=!1,q=e=>{e.abort?.abort(),e.video?.remove(),e.objectUrl&&URL.revokeObjectURL(e.objectUrl),delete e.abort,delete e.video,delete e.objectUrl,delete e.loadedSource,e.loading=!1,e.ready=!1,e.failed=!1,e.current=e.target,delete e.layer.dataset.videoPainted,delete e.layer.dataset.videoFailed},L=()=>{let e=window.scrollY||window.pageYOffset;E=r.getBoundingClientRect().top+e,w=window.innerHeight,$=window.innerWidth;for(let n of _){n.loadedSource&&n.loadedSource!==F(n)&&q(n);let u=n.band.getBoundingClientRect();n.start=u.top+e-E,n.end=n.start+u.height}O=Math.max(_.at(-1)?.end??w,w),j=!0},Y=async e=>{if(!(!e||!R()))try{await e.play(),e.pause()}catch{}},ne=async e=>{let n=F(e);if(S||C||e.loading||e.ready||e.failed||!n)return;e.loading=!0,e.loadedSource=n,e.abort=new AbortController;let u=e.abort;try{let a=await fetch(n,{signal:u.signal});if(!a.ok)throw new Error(`Clip failed: ${a.status}`);let v=await a.blob();if(C||u.signal.aborted||e.loadedSource!==n)return;let z=URL.createObjectURL(v),i=document.createElement("video");i.className="scroll-scrub__video",i.muted=!0,i.playsInline=!0,i.preload="auto",i.setAttribute("muted",""),i.setAttribute("playsinline",""),i.src=z,i.addEventListener("loadedmetadata",()=>{e.video!==i||e.loadedSource!==n||(e.ready=!0,e.loading=!1,j=!0)},{once:!0}),i.addEventListener("loadeddata",()=>{A&&e.video===i&&e.loadedSource===n&&Y(i)},{once:!0}),i.addEventListener("error",()=>{e.video===i&&(i.remove(),URL.revokeObjectURL(z),delete e.video,delete e.objectUrl,e.failed=!0,e.loading=!1,e.ready=!1,delete e.layer.dataset.videoPainted,e.layer.dataset.videoFailed="true")},{once:!0}),i.addEventListener("seeked",()=>{e.video===i&&e.loadedSource===n&&(e.layer.dataset.videoPainted="true")},{once:!0}),e.layer.append(i),e.objectUrl=z,e.video=i}catch(a){if(u.signal.aborted||a instanceof Error&&a.name==="AbortError"||e.loadedSource!==n)return;e.layer.dataset.videoFailed="true",e.failed=!0,e.loading=!1}},re=()=>{let e=window.scrollY||window.pageYOffset,n=x(e-E,0,O),u=.1*w,a=0;for(let[X,s]of _.entries()){n>=s.start&&(a=X);let te=Math.max(s.end-s.start,1),D=x((n-s.start)/te);s.target=s.linger?le(D,s.linger):D;let N=0;n<s.start&&(N=s.start-n),n>s.end&&(N=n-s.end);let H=se(1-N/Math.max(u,1));S&&(H=N===0?1:0),s.visible=H>.001,s.layer.style.opacity=String(H),s.layer.style.zIndex=X===a?"2":"1",n>s.start-1.5*w&&n<s.end+1.5*w&&ne(s)}let v=_[a],z=Math.max(v.end-v.start,1),i=x((n-v.start)/z),W=v.kind==="connector"&&i>=.5?v.nextSectionIndex:v.sectionIndex;W!==P&&(P=W,r.dataset.activeSection=String(P),Q(P),U.current?.(P)),r.style.setProperty("--ss-progress",String(x(n/O)))},oe=()=>{for(let e of _){let{video:n}=e;if(!n||!e.ready||n.seeking||!e.visible&&Math.abs(e.current-e.target)<.002)continue;e.current+=(e.target-e.current)*.2;let u=x(e.current,0,.999)*(n.duration||1),a=R()?.02:.008;if(Math.abs(n.currentTime-u)>a)try{n.currentTime=u}catch{}}},B=()=>{C||(j&&(j=!1,re()),oe(),T=window.requestAnimationFrame(B))},G=()=>{j=!0},V=()=>{k&&window.innerWidth===$||L()},M=()=>{if(!A){A=!0;for(let e of _)Y(e.video)}};return f.current={jumpToSection(e){let n=_.find(a=>a.kind==="scene"&&a.sectionIndex===e);if(!n)return;let u=E+n.start+.15*(n.end-n.start);window.scrollTo({behavior:S?"auto":"smooth",top:u})}},window.addEventListener("scroll",G,{passive:!0}),window.addEventListener("resize",V),window.addEventListener("orientationchange",L),window.addEventListener("pointerdown",M,{once:!0,passive:!0}),window.addEventListener("touchstart",M,{once:!0,passive:!0}),L(),T=window.requestAnimationFrame(B),()=>{C=!0,f.current=null,window.cancelAnimationFrame(T),window.removeEventListener("scroll",G),window.removeEventListener("resize",V),window.removeEventListener("orientationchange",L),window.removeEventListener("pointerdown",M),window.removeEventListener("touchstart",M),r.style.removeProperty("--ss-progress"),delete r.dataset.activeSection;for(let e of _)q(e),e.layer.style.removeProperty("opacity"),e.layer.style.removeProperty("z-index")}},[y]),c.length===0)return null;let Z={"--ss-accent":d.accent,"--ss-bg":d.background,"--ss-ink":d.ink,"--ss-muted":d.muted};return(0,o.jsxs)("section",{className:["scroll-scrub",b].filter(Boolean).join(" "),ref:m,style:Z,children:[(0,o.jsxs)("div",{className:"scroll-scrub__stage",children:[(0,o.jsx)("div",{"aria-hidden":"true",className:"scroll-scrub__media",children:y.map((r,g)=>{let l={"--ss-mobile-position":r.mobileObjectPosition,"--ss-object-position":r.objectPosition};return(0,o.jsx)("figure",{className:`scroll-scrub__layer scroll-scrub__layer--${r.kind}`,"data-scroll-scrub-layer":"",style:l,children:(0,o.jsxs)("picture",{className:"scroll-scrub__picture",children:[r.mobilePoster?(0,o.jsx)("source",{media:"(hover: none) and (pointer: coarse), (max-width: 860px)",srcSet:r.mobilePoster}):null,(0,o.jsx)("img",{alt:"",className:"scroll-scrub__poster",decoding:"async",fetchPriority:g===0?"high":"auto",loading:g===0?"eager":"lazy",src:r.poster})]})},r.key)})}),(0,o.jsx)("div",{"aria-hidden":"true",className:"scroll-scrub__progress",children:(0,o.jsx)("span",{})}),(0,o.jsx)("nav",{"aria-label":"Scroll chapters",className:"scroll-scrub__route",children:c.map((r,g)=>(0,o.jsx)("button",{"aria-current":K===g?"step":void 0,className:"scroll-scrub__route-button",onClick:()=>f.current?.jumpToSection(g),type:"button",children:(0,o.jsx)("span",{children:r.label})},r.id))})]}),(0,o.jsx)("div",{className:"scroll-scrub__story",children:y.map(r=>{let g={minHeight:`${Math.max(r.weight,.2)*100}dvh`};if(r.kind==="connector")return(0,o.jsx)("div",{"aria-hidden":"true",className:"scroll-scrub__connector-band","data-scroll-scrub-band":"",style:g},r.key);let{scene:l}=r;if(!l)return null;let S=r.sectionIndex===0?"h1":"h2";return(0,o.jsx)("article",{className:"scroll-scrub__chapter","data-align":l.align??"left","data-scroll-scrub-band":"",id:l.id,style:g,children:(0,o.jsx)("div",{className:"scroll-scrub__chapter-pin",children:(0,o.jsxs)("div",{className:"scroll-scrub__copy",children:[l.kicker?(0,o.jsx)("p",{className:"scroll-scrub__kicker",children:l.kicker}):null,(0,o.jsx)(S,{className:"scroll-scrub__title",children:l.title}),(0,o.jsx)("p",{className:"scroll-scrub__body",children:l.body}),l.tags?.length?(0,o.jsx)("ul",{className:"scroll-scrub__tags",children:l.tags.map(k=>(0,o.jsx)("li",{children:k},k))}):null,l.actions?(0,o.jsx)("div",{className:"scroll-scrub__actions",children:l.actions}):null]})})},r.key)})})]})}var de=`.scroll-scrub {
  --ss-progress: 0;
  position: relative;
  isolation: isolate;
  color: var(--ss-ink);
  background: var(--ss-bg);
}

.scroll-scrub__stage {
  position: sticky;
  top: 0;
  z-index: 0;
  width: 100%;
  height: 100dvh;
  overflow: hidden;
  background: var(--ss-bg);
}

.scroll-scrub__media,
.scroll-scrub__layer,
.scroll-scrub__picture,
.scroll-scrub__poster,
.scroll-scrub__video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.scroll-scrub__media {
  z-index: 0;
}

.scroll-scrub__layer {
  margin: 0;
  overflow: hidden;
  opacity: 0;
  will-change: opacity;
}

.scroll-scrub__layer:first-child {
  opacity: 1;
}

.scroll-scrub__poster,
.scroll-scrub__video {
  display: block;
  object-fit: cover;
  object-position: var(--ss-object-position);
}

.scroll-scrub__poster {
  z-index: 0;
}

.scroll-scrub__video {
  z-index: 1;
}

.scroll-scrub__layer[data-video-painted="true"] .scroll-scrub__poster {
  visibility: hidden;
}

.scroll-scrub__progress {
  position: absolute;
  z-index: 5;
  top: 0;
  right: 0;
  left: 0;
  height: 2px;
  background: color-mix(in srgb, var(--ss-ink) 14%, transparent);
  pointer-events: none;
}

.scroll-scrub__progress span {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--ss-accent);
  transform: scaleX(var(--ss-progress));
  transform-origin: left center;
}

.scroll-scrub__route {
  position: absolute;
  z-index: 6;
  top: clamp(1rem, 3vw, 2rem);
  right: clamp(1rem, 4vw, 4rem);
  left: clamp(1rem, 4vw, 4rem);
  display: flex;
  justify-content: flex-end;
  gap: 0.25rem;
  pointer-events: auto;
}

.scroll-scrub__route-button {
  min-height: 2.75rem;
  padding: 0.65rem 0.9rem;
  border: 0;
  color: var(--ss-muted);
  background: transparent;
  font: inherit;
  cursor: pointer;
}

.scroll-scrub__route-button:hover,
.scroll-scrub__route-button[aria-current="step"] {
  color: var(--ss-ink);
}

.scroll-scrub__route-button[aria-current="step"] {
  text-decoration: underline;
  text-decoration-color: var(--ss-accent);
  text-decoration-thickness: 0.15em;
  text-underline-offset: 0.3em;
}

.scroll-scrub__route-button:focus-visible {
  outline: 2px solid var(--ss-accent);
  outline-offset: 3px;
}

.scroll-scrub__story {
  position: relative;
  z-index: 3;
  margin-top: -100dvh;
  pointer-events: none;
}

.scroll-scrub__chapter,
.scroll-scrub__connector-band {
  position: relative;
}

.scroll-scrub__chapter-pin {
  position: sticky;
  top: 0;
  display: flex;
  align-items: center;
  min-height: 100dvh;
  padding: clamp(5rem, 9vw, 8rem) clamp(1.25rem, 6vw, 6rem);
  pointer-events: none;
}

.scroll-scrub__chapter[data-align="right"] .scroll-scrub__chapter-pin {
  justify-content: flex-end;
}

.scroll-scrub__copy {
  position: relative;
  width: min(40rem, 48vw);
  pointer-events: auto;
}

.scroll-scrub__copy::before {
  position: absolute;
  z-index: -1;
  inset: -3rem -5rem;
  content: "";
  background: radial-gradient(
    ellipse at center,
    color-mix(in srgb, var(--ss-bg) 88%, transparent) 0%,
    color-mix(in srgb, var(--ss-bg) 58%, transparent) 52%,
    transparent 76%
  );
  pointer-events: none;
}

.scroll-scrub__kicker {
  max-width: 30ch;
  margin: 0 0 1rem;
  color: var(--ss-accent);
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.scroll-scrub__title {
  max-width: 13ch;
  margin: 0;
  color: var(--ss-ink);
  font: inherit;
  font-size: clamp(2.75rem, 6vw, 6.75rem);
  font-weight: 700;
  line-height: 0.94;
  letter-spacing: -0.045em;
  text-wrap: balance;
}

.scroll-scrub__body {
  max-width: 42ch;
  margin: 1.5rem 0 0;
  color: var(--ss-muted);
  font-size: clamp(1rem, 1.35vw, 1.2rem);
  line-height: 1.55;
}

.scroll-scrub__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  margin: 1.5rem 0 0;
  padding: 0;
  list-style: none;
}

.scroll-scrub__tags li {
  padding: 0.45rem 0.7rem;
  border: 1px solid color-mix(in srgb, var(--ss-ink) 20%, transparent);
  color: var(--ss-ink);
  font-size: 0.82rem;
}

.scroll-scrub__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 2rem;
}

@media (max-width: 860px) {
  .scroll-scrub__poster,
  .scroll-scrub__video {
    object-position: var(--ss-mobile-position);
  }

  .scroll-scrub__route {
    right: max(0.75rem, env(safe-area-inset-right));
    left: max(0.75rem, env(safe-area-inset-left));
    justify-content: flex-start;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scrollbar-width: thin;
  }

  .scroll-scrub__route-button {
    flex: 0 0 auto;
  }

  .scroll-scrub__chapter-pin,
  .scroll-scrub__chapter[data-align="right"] .scroll-scrub__chapter-pin {
    align-items: flex-end;
    justify-content: flex-start;
    padding: 6.5rem max(1.25rem, env(safe-area-inset-right))
      calc(4rem + env(safe-area-inset-bottom))
      max(1.25rem, env(safe-area-inset-left));
  }

  .scroll-scrub__copy {
    width: min(100%, 36rem);
  }

  .scroll-scrub__copy::before {
    inset: -3rem -2rem;
    background: linear-gradient(
      to top,
      var(--ss-bg) 0%,
      color-mix(in srgb, var(--ss-bg) 82%, transparent) 58%,
      transparent 100%
    );
  }

  .scroll-scrub__title {
    max-width: 14ch;
    font-size: clamp(2.3rem, 11vw, 4.5rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .scroll-scrub__chapter {
    min-height: 100dvh !important;
  }

  .scroll-scrub__connector-band {
    display: none;
  }

  .scroll-scrub__progress span {
    transition: none;
  }
}

:root .scroll-scrub__title { font-family: "Cormorant Garamond", "Iowan Old Style", Georgia, serif; font-size: clamp(2.2rem, 4.2vw, 4.4rem); font-weight: 400; line-height: 1.06; letter-spacing: -0.01em; max-width: 16ch; }
:root .scroll-scrub__body { font-size: clamp(0.95rem, 1.1vw, 1.1rem); }
:root .scroll-scrub__tags li { font-size: 0.76rem; }
@media (max-width: 860px) {
  :root .scroll-scrub__title { font-size: clamp(1.6rem, 7.4vw, 2.3rem); max-width: 18ch; }
  :root .scroll-scrub__kicker { font-size: 0.68rem; margin-bottom: 0.6rem; }
  :root .scroll-scrub__body { font-size: 0.94rem; line-height: 1.5; margin-top: 0.85rem; }
  :root .scroll-scrub__tags { margin-top: 0.85rem; gap: 0.4rem; }
  :root .scroll-scrub__tags li { font-size: 0.7rem; padding: 0.32rem 0.55rem; }
}
:root .scroll-scrub__copy { transition: opacity 0.45s ease; }
[data-active-section="0"] .scroll-scrub__chapter:not(:nth-of-type(1)) .scroll-scrub__copy,
[data-active-section="1"] .scroll-scrub__chapter:not(:nth-of-type(2)) .scroll-scrub__copy,
[data-active-section="2"] .scroll-scrub__chapter:not(:nth-of-type(3)) .scroll-scrub__copy,
[data-active-section="3"] .scroll-scrub__chapter:not(:nth-of-type(4)) .scroll-scrub__copy { opacity: 0; }
.chiusa { min-height: 40vh; display: grid; place-items: center; gap: 14px; padding: 48px 20px 64px; text-align: center; }
.chiusa p { margin: 0; font-family: "Cormorant Garamond", Georgia, serif; font-size: 22px; }
.chiusa a { min-height: 44px; display: inline-grid; place-items: center; padding: 0 18px; color: #d9b08c; text-decoration: none; letter-spacing: .14em; font-size: 12px; border: 1px solid rgb(217 176 140 / .42); }

/* LA FORMA 2 (scelta di Franco, 19/11): il filmato nella met\xE0 alta, sotto una pagina di grafite con le righe e l'orologio vero
   che esce un poco sul filmato. Solo regole sopra il motore, il motore non si tocca. */
:root .scroll-scrub__media { height: 55%; bottom: auto; }
:root .scroll-scrub__stage::before { content: ""; position: absolute; z-index: 2; top: 0; left: 0; right: 0; height: 96px; background: linear-gradient(to bottom, rgb(10 9 8 / .62), rgb(10 9 8 / 0)); pointer-events: none; }
:root .scroll-scrub__stage::after { content: ""; position: absolute; z-index: 2; top: 55%; left: 0; right: 0; bottom: 0; background: #151515; box-shadow: inset 0 1px 0 rgb(217 176 140 / .55); }
:root .scroll-scrub__route { display: none; }
:root .scroll-scrub__chapter-pin, :root .scroll-scrub__chapter[data-align="right"] .scroll-scrub__chapter-pin {
  box-sizing: border-box; /* senza, i margini si sommavano allo schermo e le righe scorrevano via sopra il filmato */
  align-items: flex-start; justify-content: flex-start; padding: calc(55dvh + 20px) 132px 24px 20px; }
:root .scroll-scrub__copy { width: 100%; max-width: 30rem; }
:root .scroll-scrub__copy::before { display: none; }
:root .scroll-scrub__kicker { color: #8fb0ee; font-size: 12px; letter-spacing: .16em; margin-bottom: .55rem; }
:root .scroll-scrub__title { font-size: 27px; line-height: 1.06; max-width: 14ch; }
:root .scroll-scrub__body { font-size: 15px; line-height: 1.5; margin-top: .7rem; color: rgb(236 229 216 / .86); }
@media (min-width: 861px) {
  :root .scroll-scrub__chapter-pin, :root .scroll-scrub__chapter[data-align="right"] .scroll-scrub__chapter-pin { padding: calc(55dvh + 34px) 30vw 24px 8vw; }
  :root .scroll-scrub__title { font-size: 44px; }
  :root .scroll-scrub__body { font-size: 17px; }
}

.giro { position: relative; }
/* l'orologio e HOME: un velo alto quanto la scena, con dentro una parte incollata alta uno schermo (prima: un margine negativo lo teneva incollato
   anche sul nome che arriva) e tagliata ai bordi (le lancette ruotate allargavano la pagina a 436 px) */
.sopra { position: absolute; inset: 0; z-index: 4; pointer-events: none; }
.sopra-in { position: sticky; top: 0; height: 100vh; height: 100dvh; overflow: hidden; }
.sopra .casa { position: absolute; top: 8px; left: 8px; padding: 12px; min-width: 44px; min-height: 44px; box-sizing: border-box; pointer-events: auto;
  font: 600 12px/1 "Manrope", system-ui, sans-serif; letter-spacing: .26em; color: #ece5d8; text-decoration: none; }
.sopra .casa::after { content: ""; display: block; height: 1px; margin-top: 6px; background: #d9b08c; }
.sopra .prova { position: absolute; top: 20px; right: 20px; font: 600 12px/1 "Manrope", system-ui, sans-serif; letter-spacing: .12em; color: rgb(236 229 216 / .78); }
.sopra .orologio { position: absolute; right: 8px; top: calc(55% - 30px); height: 232px; aspect-ratio: 938 / 1677; filter: drop-shadow(0 10px 18px rgb(0 0 0 / .55)); }
.sopra .orologio img { position: absolute; inset: 0; width: 100%; height: 100%; }
.sopra .orologio .ore, .sopra .orologio .minuti { transform-origin: 49.21% 40.94%; }
.sopra .orologio .ore { transform: rotate(305deg); }
.sopra .orologio .minuti { transform: rotate(60deg); }
@media (min-width: 861px) { .sopra .orologio { right: 9vw; height: min(40vh, 340px); top: calc(55% - 60px); } }
/* l'aggancio della fine del filmato (solo nella B): il punto in cui il filmato \xE8 finito e il palco sta per andarsene */
.giro .aggancio { position: absolute; left: 0; bottom: 100dvh; width: 1px; height: 1px; pointer-events: none; }
`;export{ce as a,de as b};
