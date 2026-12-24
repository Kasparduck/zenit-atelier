import{a as q}from"./comune-3SPCWTR4.js";import{a as z}from"./comune-4Y7QRPGW.js";import{a as e,b as v,c as l,d as y}from"./comune-I3F7HOXH.js";var c=e(v(),1),s=e(l(),1),I="pezzi/assets/EebBiwt6OAdbNhDlYFMJBIQJGQ.txt",k=`@import url("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Manrope:wght@400;500;600&display=swap");
`,O=`.otto-ospite { --buio: #0a0908; --avorio: #ece5d8; --tenue: #9c9387; --spento: #5d564d; --oro: #d9b08c; --blu: #8fb0ee; --linea: rgb(236 229 216 / .14); --serif: "Cormorant Garamond", "Iowan Old Style", Georgia, serif; --sans: "Manrope", "Segoe UI", system-ui, sans-serif; background: #0a0908; color: #ece5d8; font: 400 17px/1.6 "Manrope", "Segoe UI", system-ui, sans-serif; overflow-wrap: break-word; -webkit-font-smoothing: antialiased; }
.otto-tela { margin: 0; padding: 40px 20px; text-align: center; color: #9c9387; font: 400 15px/1.5 "Manrope", system-ui, sans-serif; }
/* OTTO MERIDIANI \u2014 modulo della prima pagina di HORA VERA (15/11/2026). Tutto sotto .otto, classi ot-\u2026; colori e caratteri dalle variabili della pagina.
   Si innesta con: <link rel="stylesheet" href="otto.css">  <section id="otto" class="otto"></section>  <script src="otto.js"><\/script> */
.otto { position: relative; min-height: 100vh; display: grid; align-items: center; padding: clamp(22px, 4vh, 48px) clamp(16px, 2.4vw, 40px);
  background: var(--buio); color: var(--avorio); font-family: var(--sans); overflow: hidden; overflow-wrap: break-word; box-sizing: border-box; }
.otto *, .otto *::before, .otto *::after { box-sizing: border-box; }
.ot-palco { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: clamp(16px, 2vw, 34px); align-items: center; width: 100%; max-width: 1760px; margin: 0 auto; }

/* il quadrato dei nove orologi e, sotto, l'ora che si compone */
.ot-colonna { display: grid; justify-items: center; gap: 14px; min-width: 0; }
.ot-ruota { position: relative; width: var(--D, 560px); height: var(--D, 560px); }
.ot-cella { position: absolute; left: 0; top: 0; width: var(--S, 186px); height: var(--S, 186px); border: 1px solid rgb(236 229 216 / .09); background: #100e0c;
  overflow: hidden; cursor: pointer; transform: translate(var(--x, 0), var(--y, 0)); transition: transform 1.3s cubic-bezier(.6, 0, .2, 1), border-color .6s; outline: none; }
.ot-cella.ot-attiva, .ot-cella.ot-fissa { cursor: default; }
.ot-cella.ot-attiva { border-color: rgb(217 176 140 / .62); }
.ot-cella:not(.ot-attiva):not(.ot-fissa):hover, .ot-cella:focus-visible { border-color: rgb(217 176 140 / .38); }
.ot-luce { position: absolute; inset: 0; background-size: cover; background-position: center; opacity: 0; }
.ot-cella .ot-orologio { position: absolute; inset: 7%; transition: opacity .9s ease, transform .9s ease; }
.ot-nome { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; gap: 2px; padding: 6px; opacity: 0; transition: opacity .9s ease; }
.ot-nome b { font: 500 clamp(1rem, 1.5vw, 1.45rem)/1.05 var(--serif); letter-spacing: .14em; text-transform: uppercase; }
.ot-nome span { font-size: .75rem; letter-spacing: .16em; text-transform: uppercase; color: var(--tenue); }
.ot-nome i { font-style: normal; font-size: .82rem; color: var(--blu); font-variant-numeric: tabular-nums; }
.ot-cella.ot-solo-nome .ot-orologio { opacity: 0; transform: scale(.94); }
.ot-cella.ot-solo-nome .ot-nome { opacity: 1; }
.ot-bollo { position: absolute; left: 6px; bottom: 6px; padding: 2px 6px 1px; background: rgb(10 9 8 / .74); font-size: .75rem; letter-spacing: .12em; text-transform: uppercase; color: var(--blu); opacity: 0; transition: opacity .4s; text-shadow: 0 0 8px #000; }

/* (16/11: qui c'erano le cifre grandi sotto il quadrato; tolte, l'ora sta dentro il filmato: .ot-ora pi\xF9 sotto) */

/* a destra: la citt\xE0 (carta, poi il filmato al centro con i fermo immagine) e sotto l'orologio grande con le scritte */
.ot-lato { display: grid; gap: 18px; align-content: center; min-width: 0; }
.ot-scena { position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; background: var(--buio); }
.ot-scena canvas.ot-carta { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 2; }
.ot-film { position: absolute; left: 26%; top: 26%; width: 48%; height: 48%; object-fit: cover; opacity: 0; z-index: 3; background: #0b0a09;
  box-shadow: 0 0 0 1px var(--linea), 0 18px 46px rgb(0 0 0 / .55); }
/* L'ORA DENTRO IL FILMATO (idea di Franco del 16/11, approvata sulla prova piani/ora-nel-filmato.html): un riquadro esattamente sopra il filmato, con
   il mezzo orologio (arco e lancetta, in SVG), il tondino e la citt\xE0 con la stagione. Le misure sono in centesimi della larghezza del filmato (cqw):
   su uno schermo da 1672 il filmato \xE8 largo 468 punti e il tondino (15cqw) 70, cio\xE8 un centimetro e mezzo. Si accende e si spegne con il filmato. */
.ot-ora { position: absolute; left: 26%; top: 26%; width: 48%; height: 48%; z-index: 4; opacity: 0; overflow: hidden; pointer-events: none; container-type: inline-size; }
.ot-ora svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; overflow: hidden; }
.ot-ora svg * { vector-effect: non-scaling-stroke; fill: none; stroke-linecap: round; }
.ot-ora .ot-ombra { stroke: rgb(10 9 8 / .5); stroke-width: 4px; }   /* sotto il tratto d'oro, pi\xF9 largo e scuro: si legge anche sopra un filmato chiaro */
.ot-ora .ot-oro { stroke: #e9c57e; stroke-width: 1.7px; }
/* la lancetta: una riga d'oro con il bordo scuro, dal perno (met\xE0 del lato basso) all'arco; la girano e la allungano i transform scritti da otto.js */
.ot-lancetta { position: absolute; left: 50%; bottom: 0; width: 1.7px; height: 100%; margin-left: -.85px; background: #e9c57e; box-shadow: 0 0 0 1.15px rgb(10 9 8 / .5); border-radius: 1px;
  transform-origin: 50% 100%; transform: rotate(-90deg) scaleY(.887); opacity: 0; will-change: transform, opacity; }
/* il tondino: amaranto e bordeaux, numeri dorati, bordo oro spesso, in alto a destra a filo dei due lati (parole di Franco in otto.js) */
.ot-tondo { contain: layout paint; position: absolute; right: 0; top: 0; width: max(15cqw, 46px); height: max(15cqw, 46px); border: max(.8cqw, 2px) solid #e9c57e; border-radius: 50%; display: grid; place-items: center;
  background: radial-gradient(circle at 36% 30%, #a02742 0%, #8c1c33 38%, #5a0f20 100%); box-shadow: 0 .6cqw 2.2cqw rgb(0 0 0 / .5); color: #e9c57e;
  font: 600 max(12px, 4.2cqw)/1 var(--serif); font-variant-numeric: lining-nums tabular-nums; letter-spacing: .01em; text-shadow: 0 0 .5cqw rgb(40 4 12 / .8); }
/* la citt\xE0 e la stagione, in basso al centro, in bianco (\xABcolore visibile, se bianco meglio\xBB): un fondo appena scuro perch\xE9 si legga anche sulla neve */
.ot-luogo { position: absolute; left: 50%; bottom: 2cqw; transform: translateX(-50%); padding: .58em 1.05em .58em 1.3em; border-radius: 2em; background: rgb(10 9 8 / .42);
  font: 600 max(12px, 2.6cqw)/1 var(--sans); letter-spacing: .24em; text-transform: uppercase; color: #fff; text-shadow: 0 0 .5em rgb(10 9 8 / .9), 0 .08em .2em rgb(10 9 8 / .9); white-space: nowrap; }
.ot-fermo { position: absolute; width: 20%; height: 20%; object-fit: cover; opacity: 0; transform: translateY(10px); z-index: 1;
  transition: opacity 1.8s ease, transform 1.8s ease; pointer-events: none; }
.ot-fermo.ot-si { opacity: .46; transform: none; }
.ot-etichetta { position: absolute; left: 0; top: 0; z-index: 4; transform: translate(14px, -50%); white-space: nowrap; opacity: 0; pointer-events: none; }
.ot-etichetta b { display: block; font: 500 clamp(1rem, 1.7vw, 1.6rem)/1 var(--serif); letter-spacing: .2em; text-transform: uppercase; text-shadow: 0 0 10px #000; }
.ot-etichetta span { font-size: .78rem; letter-spacing: .1em; color: var(--blu); text-shadow: 0 0 8px #000; }
.ot-meridiano { position: absolute; left: 0; top: 0; z-index: 4; font-size: .75rem; letter-spacing: .14em; color: var(--blu); opacity: 0; white-space: nowrap; text-shadow: 0 0 8px #000; pointer-events: none; }

.ot-sotto { display: grid; grid-template-columns: minmax(140px, 210px) 1fr; gap: 22px; align-items: center; }
.ot-grande { position: relative; width: 100%; aspect-ratio: 1; }
.ot-grande .ot-orologio { position: absolute; inset: 0; }
.ot-didascalia { display: grid; gap: 6px; min-width: 0; }
.ot-n { font-size: .76rem; letter-spacing: .22em; text-transform: uppercase; color: var(--blu); }
.ot-citta { margin: 0; font: 500 clamp(2.1rem, 3.2vw, 3.1rem)/1 var(--serif); letter-spacing: .01em; color: var(--avorio); }
.ot-didascalia p { margin: 0; color: var(--tenue); font-size: .9rem; line-height: 1.5; }
.ot-didascalia p b { color: var(--avorio); font-weight: 500; }
.ot-tempi { display: flex; gap: 14px; flex-wrap: wrap; font-size: .84rem; color: var(--tenue); font-variant-numeric: tabular-nums; }
.ot-tempi span::before { content: ''; display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-right: 6px; vertical-align: 1px; background: var(--c); }
.ot-evento { min-height: 3.2em; font: 400 1.32rem/1.25 var(--serif); color: var(--blu); opacity: 0; transition: opacity .6s ease; }
.ot-evento.ot-si { opacity: 1; }
.ot-evento small { display: block; font: 400 .82rem/1.5 var(--sans); color: var(--tenue); letter-spacing: .04em; }

/* un orologio: la foto scontornata e le sue lancette, ognuna sul suo perno; il vetro sopra */
.ot-orologio .ot-tela { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); }
.ot-orologio .ot-tela img { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.ot-orologio .ot-vetro { position: absolute; border-radius: 50%; pointer-events: none; }

/* TEL-FLUIDO 9 \u2014 sul computer i figli conservano il loro contenitore originale. */
.ot-interno { display: contents; }

/* fermo per le prove (OTTO.vaiA): niente transizioni, tutto al suo stato */
.otto.ot-fermo-tutto *, .otto.ot-fermo-tutto *::before { transition: none !important; }

@media (max-width: 860px) {
  /* TEL-FLUIDO 1 \u2014 le due finestre hanno la stessa altezza di riga dei numeri originali. */
  .otto .ot-cifre { display: inline-flex; align-items: center; white-space: nowrap; }
  .otto .ot-finestra { display: block; height: 1lh; overflow: hidden; }
  .otto .ot-lista { display: block; white-space: pre; will-change: transform; }
  .ot-nome .ot-cifre, .ot-nome .ot-finestra, .ot-nome .ot-lista { font: inherit; letter-spacing: inherit; color: inherit; text-transform: inherit; }
  .ot-palco { grid-template-columns: 1fr; }
  .ot-sotto { grid-template-columns: 120px 1fr; gap: 16px; }
  .ot-nome b { font-size: .8rem; letter-spacing: .08em; }
  .ot-nome span { display: none; }
  .ot-citta { font-size: 1.9rem; }
  .ot-evento { font-size: 1.1rem; }
  /* (18/11/2026, Franco dal telefono: \xABVENEZIA AUTUNNO \xE8 tagliato\xBB) a 360 px il filmato era largo 157 punti e la scritta 192. Il filmato un po' pi\xF9
     grande (52 % invece di 48 %: arriva fino al bordo delle foto ferme, senza passarci sopra) e la scritta pi\xF9 stretta. Secondo giro (il giudice:
     11 px \xE8 troppo piccolo) 12 px, con le lettere meno spaziate: a 360 px la pi\xF9 lunga (\xABGreenwich \xB7 autunno\xBB) \xE8 larga 163 punti in un filmato di 171 */
  .ot-film, .ot-ora { left: 24%; top: 24%; width: 52%; height: 52%; }
  .ot-luogo { padding: .55em .7em .55em .74em; font-size: 12px; letter-spacing: .04em; }
  .ot-bollo { font-size: .62rem; letter-spacing: .06em; }      /* \xABMEZZOGIORNO VERO\xBB dentro una casella di 107 punti */
  /* (18/11/2026, fluidit\xE0 sul telefono; Franco: \xAB\xE8 scattoso\xBB) niente che cambi ci\xF2 che si vede: una casella \xE8 un recinto (l'ora che cambia dentro
     non fa rifare i conti al resto della pagina), la scena pure, e le due etichette della carta, che si spostano a ogni fotogramma della notte,
     stanno su uno strato loro (le muove la scheda grafica, la scena non si ridipinge) */
  /* TEL-FLUIDO 2 \u2014 la visibilit\xE0 segue la dissolvenza. Gli strati delle lancette
     e delle cifre si liberano quando la loro faccia \xE8 coperta. */
  .ot-mano { position: absolute; background-repeat: no-repeat; will-change: transform; }
  .ot-cella .ot-orologio, .ot-cella .ot-nome { visibility: visible; }
  .ot-cella.ot-solo-nome .ot-orologio { visibility: hidden; transition: opacity .9s ease, transform .9s ease, visibility 0s .9s; }
  .ot-cella:not(.ot-solo-nome) .ot-nome { visibility: hidden; transition: opacity .9s ease, visibility 0s .9s; }
  .ot-cella.ot-solo-nome .ot-mano, .ot-cella:not(.ot-solo-nome) .ot-lista { will-change: auto; }
  .ot-cella:not(.ot-incontro) :is(.ot-luce,.ot-bollo) { visibility: hidden; }
  .ot-incontro :is(.ot-luce,.ot-bollo) { will-change: opacity; }
  /* TEL-FLUIDO 9 \u2014 il pixel riservato al bordo e la durata sono quelli originali.
     Le due tinte sono fisse, il cambio di citt\xE0 ne varia soltanto l'opacit\xE0. */
  .ot-cella { contain: strict; border: 0; transition-property: transform; }
  .ot-interno { display: block; position: absolute; inset: 1px; overflow: hidden; }
  .ot-cella::before, .ot-cella::after { content: ""; position: absolute; inset: 0; pointer-events: none; transition: opacity .6s; }
  .ot-cella::before { border: 1px solid rgb(236 229 216 / .09); }
  .ot-cella::after { border: 1px solid rgb(217 176 140); opacity: 0; }
  .ot-cella.ot-attiva::before, .ot-cella:not(.ot-fissa):hover::before, .ot-cella:focus-visible::before { opacity: 0; }
  .ot-cella.ot-attiva::after { opacity: .62; }
  .ot-cella:not(.ot-attiva):not(.ot-fissa):hover::after, .ot-cella:focus-visible::after { opacity: .38; }
  .otto.ot-fermo-tutto .ot-cella::after { transition: none; }
  /* TEL-FLUIDO 5 \u2014 le due esposizioni sono fisse. La luce passa fra loro
     per opacit\xE0; sul vetro si sposta il foglio gi\xE0 dipinto. */
  .ot-foto-scura { filter: brightness(.7); }
  /* TEL-FLUIDO 7 \u2014 la stessa tinta di fondo evita una doppia silhouette nei pixel trasparenti. */
  .ot-esposizione { position: absolute; inset: 0; background: var(--buio); opacity: 0; }
  .ot-alta img { filter: brightness(1.06); }
  .ot-esposizione[data-luce="sale"], .ot-esposizione[data-luce="riflessi"] .ot-alta { will-change: opacity; }
  .ot-esposizione[data-luce="buio"], .ot-esposizione:not([data-luce="riflessi"]):not([data-luce="piena"]) > .ot-alta { visibility: hidden; }
  .ot-film { box-shadow: 0 0 0 1px var(--linea); }
  .ot-ombra-film { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 3; opacity: 0; pointer-events: none; }
  .ot-orologio .ot-vetro { overflow: hidden; }
  .ot-vetri { display: block; width: 1100%; height: 1100%; max-width: none; }
  .ot-varia .ot-vetri { will-change: transform; }
  .ot-scena { contain: layout paint; }
  /* TEL-FLUIDO 6 \u2014 le due fasi si sovrappongono solo durante la dissolvenza. */
  .ot-scena:not(.ot-con-carta) :is(.ot-etichetta,.ot-meridiano),
  .ot-scena:not(.ot-con-film) :is(.ot-film,.ot-ora,.ot-ombra-film) { visibility: hidden; }
  /* TEL-FLUIDO 8 \u2014 l'etichetta serve solo da quando appare il meridiano. */
  .ot-con-carta .ot-carta { will-change: opacity; }
  .ot-con-etichette :is(.ot-etichetta,.ot-meridiano) { will-change: transform, opacity; }
  .ot-scena:not(.ot-con-etichette) :is(.ot-etichetta,.ot-meridiano) { visibility: hidden; }
  .ot-scena .ot-sotto-orizzonte { will-change: auto; }
  .otto.ot-sosta :is(.ot-mano:not(.ot-secondi),.ot-lista,.ot-lancetta,.ot-vetri,.ot-esposizione) { will-change: auto; }
  .ot-dissolve :is(.ot-film,.ot-ora,.ot-ombra-film) { will-change: opacity; }
  .ot-scena:not(.ot-con-film) :is(.ot-lancetta,.ot-lista) { will-change: auto; }
  /* visibility conserva le misure se la citt\xE0 cambia con il quadrante fuori vista. */
  .otto:not(.ot-fermo-tutto) [data-ot-lontano],
  .otto:not(.ot-fermo-tutto) [data-ot-lontano] * { visibility: hidden !important; }
  .otto.ot-riposo *, .otto [data-ot-lontano] * { will-change: auto; }
}
@media (prefers-reduced-motion: reduce) { .ot-cella, .ot-cella .ot-orologio, .ot-nome, .ot-fermo { transition-duration: .01s !important; } }

.otto .ot-scena > .ot-ora::after { content: ""; position: absolute; inset: 0; z-index: 9; pointer-events: none; border: solid var(--blu); border-width: 1px 3px 3px 1px; }
.otto .ot-scena > .ot-film { box-shadow: 0 18px 46px rgb(0 0 0 / .55); }
@media (max-width: 860px) { .otto .ot-scena > .ot-film { box-shadow: none; } .otto .ot-scena > .ot-ora .ot-tondo { right: 5px; top: 3px; } }
`;function b(g){let a=(0,c.useRef)(null),[i,n]=(0,c.useState)("");return(0,c.useEffect)(()=>{let o=a.current;if(!o||!o.getClientRects().length)return;let u=o.clientWidth<=860,h=window.matchMedia("(max-width: 860px)").matches;if(u!==h){n("Otto meridiani \xB7 sul telefono si vede in anteprima (il triangolo in alto a destra)");return}if(window.__ottoAvviato)return;window.__ottoAvviato=!0,window.__ottoRadice=o;let r=!0;return fetch(I).then(t=>t.text()).then(t=>{r&&new Function(t)()}).catch(t=>{window.__ottoAvviato=!1,n("Otto meridiani non \xE8 partito: "+t.message)}),()=>{r=!1}},[]),(0,s.jsxs)("div",{className:"otto-ospite",style:{...g.style,width:"100%"},children:[(0,s.jsx)("style",{children:k+O}),(0,s.jsx)("section",{ref:a,id:"otto",className:"otto","aria-label":"Otto meridiani",children:i?(0,s.jsx)("p",{className:"otto-tela",children:i}):null})]})}var d=e(v(),1),p=e(l(),1),L="pezzi/assets/xOVcncrZl0VOR9rwpV5DvsMTHXQ.txt",E=`@import url("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Manrope:wght@400;500;600&display=swap");
`,T=`.otto-ospite { --buio: #0a0908; --avorio: #ece5d8; --tenue: #9c9387; --spento: #5d564d; --oro: #d9b08c; --blu: #8fb0ee; --linea: rgb(236 229 216 / .14); --serif: "Cormorant Garamond", "Iowan Old Style", Georgia, serif; --sans: "Manrope", "Segoe UI", system-ui, sans-serif; background: transparent; color: #ece5d8; font: 400 17px/1.6 "Manrope", "Segoe UI", system-ui, sans-serif; overflow-wrap: break-word; -webkit-font-smoothing: antialiased; }
.otto-tela { margin: 0; padding: 40px 20px; text-align: center; color: #9c9387; font: 400 15px/1.5 "Manrope", system-ui, sans-serif; }
/* ---- C) QUATTRO TEMPI: un palco fermo, dentro una fascia che scorre verso sinistra mentre si scende (un solo movimento lento) ---- */
/* PAGINA-FLUIDA 2 \u2014 La corsa del palco occupa il suo posto anche entrando direttamente nel finale. */
.qt { position: relative; --qt-r: min(70vh, 45vw); --qt-cartello: clamp(150px, 13vw, 230px); --qt-gap: 6vw;
  --qt-sx: clamp(18px, 6vw, 110px); --qt-dx: calc((100vw - 2 * var(--qt-r)) / 2); }
@media (min-width: 860.01px) {
  .qt::after { content: ""; display: block;
    --fascia: calc(var(--qt-sx) + var(--qt-dx) + var(--cartelli) * var(--qt-cartello) + var(--carte) * 2 * var(--qt-r) + var(--intervalli) * var(--qt-gap));
    /* Il 100% del padding \xE8 la larghezza della sezione, al netto della barra di scorrimento. */
    padding-top: max(0px, calc(var(--fascia) - 100%));
    padding-top: max(0px, calc(round(nearest, var(--fascia), 1px) - 100%)); }
}
.qt-palco { position: sticky; top: 0; height: 100vh; overflow: hidden; display: flex; align-items: center; }
.qt-fascia { position: relative; display: flex; align-items: center; gap: var(--qt-gap); width: max-content; will-change: transform;
  padding: 0 var(--qt-dx) 0 var(--qt-sx); }
.qt-cartello { flex: none; width: var(--qt-cartello); display: grid; gap: 16px; align-content: center; }
.qt-num { font: 400 1.25rem/1 var(--serif); letter-spacing: .14em; color: var(--blu); }
.qt-titolo { margin: 0; font: 300 clamp(2rem, 3vw, 2.9rem)/1.02 var(--serif); color: var(--avorio); }
.qt-musica { font: italic 400 1rem/1 var(--serif); letter-spacing: .03em; color: var(--blu); }
.qt-carta { flex: none; display: flex; margin: 0; opacity: .6; transition: opacity 1.4s ease; will-change: opacity; }   /* fuori dal centro al 60% (Franco, 20/11: al 22% erano \xABtroppo avvolti da un alone di oscurit\xE0\xBB) */
.qt-carta.qt-destra { flex-direction: row-reverse; }                        /* nelle carte dispari il filmato sta a destra */
.qt-carta.qt-viva { opacity: 1; }
.qt-riq { flex: none; width: var(--qt-r); aspect-ratio: 4 / 3; overflow: hidden; }
.qt-film { background: #000; }
/* IL LOGO NEL RIQUADRO DELLE SCRITTE (Franco, 16/11: \xABdove ci sono le scritte, pi\xF9 grande e al massimo di opacit\xE0\xBB): al centro in basso, sotto il testo,
   che gli lascia il posto (il padding in basso di .qt-testo); pieno, senza trasparenza; le lancette le gira lo scorrimento */
.qt-logo { position: absolute; left: 50%; bottom: calc(var(--qt-r) * .068); height: calc(var(--qt-r) * .165); aspect-ratio: 168 / 186; transform: translateX(-50%); pointer-events: none; overflow: visible; }
.qt-film video { display: block; width: 100%; height: 100%; object-fit: cover; }
.qt-testo { position: relative; display: flex; flex-direction: column; justify-content: flex-start; padding: calc(var(--qt-r) * .065) calc(var(--qt-r) * .1) calc(var(--qt-r) * .245); }   /* 15/12/2026, Franco: \xABuna sottilissima striscia beige\u2026 linea beige pi\xF9 spessa\u2026 lungo tutta la fascia\xBB: niente filo di contorno (a densit\xE0 1,15 usciva ora di una riga ora di due). 13/12/2026, Franco: \xABle scritte TERRA, UOMO, CIELO\u2026 sono tutte sfasate\xBB: il testo parte dall'alto, la voce sta alla stessa altezza in ogni scheda */
@media all {   /* 15/12/2026, Franco (scelta B): \xABLato in alto della foto\u2026 lato a sinistra pure, una sottilissima striscia beige\u2026 lato in basso\u2026 linea beige pi\xF9 spessa, lato destro dell'immagine pure linea pi\xF9 spessa\xBB; lo stesso sul riquadro con \xABI giorni\xBB: sottile a sinistra e sotto, pi\xF9 spessa in alto. \xABIl beige \xE8 quello che abbiamo sempre usato nel sito\xBB (--oro). Su tutta la fascia, anche sul telefono (Franco: \xABsu cellulare non hai fatto nulla\xBB). */
  .qt-riq { box-sizing: border-box; border-style: solid; border-color: var(--oro); border-width: 1px 3px 3px 1px; }
  .qt-cartello { box-sizing: border-box; align-self: stretch; padding: 0 24px; border-style: solid; border-color: var(--oro); border-width: 3px 0 1px 1px; } }
.qt-voce { font: 600 clamp(.6rem, calc(var(--qt-r) * .017), .74rem)/1 var(--sans); letter-spacing: .32em; text-transform: uppercase; color: var(--tenue); margin-bottom: calc(var(--qt-r) * .04); }
.qt-numero { font: 300 calc(var(--qt-r) * .078)/1.05 var(--serif); color: var(--blu); margin-bottom: calc(var(--qt-r) * .028); }
.qt-nome { font: italic 400 calc(var(--qt-r) * .042)/1.2 var(--serif); color: var(--avorio); margin-bottom: calc(var(--qt-r) * .03); }
.qt-dice { margin: 0; font: 400 clamp(14px, calc(var(--qt-r) * .026), 18px)/1.62 var(--sans); color: rgb(236 229 216 / .82); }
.qt-dove { position: absolute; z-index: 2; left: clamp(18px, 4.2vw, 70px); top: 76px; margin: 0; display: flex; gap: 16px; align-items: baseline;   /* sotto HOME, che sta in alto a sinistra in ogni sezione */
  font: 600 .62rem/1 var(--sans); letter-spacing: .32em; text-transform: uppercase; color: var(--tenue); }
.qt-ora { font: italic 400 1.05rem/1 var(--serif); letter-spacing: .02em; text-transform: none; color: var(--avorio); }
.qt-filo { position: absolute; left: clamp(18px, 4.2vw, 70px); right: clamp(18px, 4.2vw, 70px); bottom: 34px; height: 1px; background: var(--linea); }
.qt-filo i { position: absolute; inset: 0; background: var(--oro); opacity: .8; transform: scaleX(0); transform-origin: 0 50%; will-change: transform; }
/* sul telefono, per oggi: una colonna (filmato, sotto il racconto), senza palco fermo */
@media (max-width: 860px) {
  .qt { --qt-r: 100vw; height: auto !important; padding: 64px 0 72px; }   /* 13/12/2026, Franco: sul telefono la fascia da bordo a bordo, senza spazio ai lati; il margine resta solo ai testi */
  .qt-palco { position: static; height: auto; overflow: visible; display: block; }
  .qt-dove { position: static; margin: 0 16px 32px; }
  .qt-filo { display: none; }
  .qt-fascia { flex-direction: column; align-items: stretch; width: auto; padding: 0; gap: 40px; transform: none !important; }
  .qt-cartello { width: auto; margin: 24px 16px 0; padding: 16px 18px 18px; }   /* nel riquadro beige: un poco di aria dentro e lontano dal bordo dello schermo */
  .qt-carta, .qt-carta.qt-destra { flex-direction: column; opacity: 1; }
  .qt-riq { width: 100%; }
  .qt-testo { aspect-ratio: auto; padding: 24px 22px 28px; }
  .qt-logo { position: static; transform: none; height: 88px; margin: 26px auto 0; }
  .qt-nome { font-size: 1.15rem; }
}
@media (prefers-reduced-motion: reduce) { .qt-carta { transition: none; } }

@media (max-width: 860px) { .qt-dove, .qt-voce { font-size: 12px; } .qt-fascia, .qt-carta { will-change: auto; } }
.qt-testo { background: rgb(10 9 8 / .66); } .qt-riq.qt-film { opacity: .7; }
@media (min-width: 860.01px) { .qt-carta { opacity: 1; filter: brightness(.6); transition: filter 1.4s ease; will-change: filter; } .qt-carta.qt-viva { filter: none; } }
@media (prefers-reduced-motion: reduce) { .qt-carta { transition: none; } }
@media (max-width: 860px) { .qt-riq.qt-film { background: transparent; } .qt-riq.qt-film video { -webkit-mask-image: linear-gradient(to bottom, transparent, rgb(0 0 0 / .55) 7%, #000 16%); mask-image: linear-gradient(to bottom, transparent, rgb(0 0 0 / .55) 7%, #000 16%); } }
.qt-riq.qt-film { border-width: 1px 3px 3px 1px; } .qt-riq.qt-testo { border-width: 3px 1px 1px 0; } .qt-destra .qt-riq.qt-film { border-width: 1px 1px 3px 3px; } .qt-destra .qt-riq.qt-testo { border-width: 3px 0 1px 1px; }
@media (max-width: 860px) { .qt-riq.qt-film, .qt-destra .qt-riq.qt-film { border-width: 1px 1px 3px; } .qt-riq.qt-testo, .qt-destra .qt-riq.qt-testo { border-width: 0 1px 1px; } }
`,S='<div class="qt-palco"><p class="qt-dove">Quattro tempi <span class="qt-ora"></span></p><div class="qt-fascia"></div><div class="qt-filo" aria-hidden="true"><i></i></div></div>';function x(g){let a=(0,d.useRef)(null),[i,n]=(0,d.useState)("");return(0,d.useEffect)(()=>{let o=a.current;if(!o||!o.getClientRects().length)return;let u=o.clientWidth<=860,h=window.matchMedia("(max-width: 860px)").matches;if(u!==h){n("Quattro tempi \xB7 sul telefono si vede in anteprima (il triangolo in alto a destra)");return}if(window.__tempiAvviato)return;window.__tempiAvviato=!0,window.__tempiRadice=o;let r=!0;return fetch(L).then(t=>t.text()).then(t=>{r&&new Function(t)()}).catch(t=>{window.__tempiAvviato=!1,n("Quattro tempi non \xE8 partito: "+t.message)}),()=>{r=!1}},[]),(0,p.jsxs)("div",{className:"otto-ospite",style:{...g.style,width:"100%"},children:[(0,p.jsx)("style",{children:E+T}),i?(0,p.jsx)("p",{className:"otto-tela",children:i}):null,(0,p.jsx)("section",{ref:a,id:"tempi",className:"qt","aria-label":"Quattro tempi",dangerouslySetInnerHTML:{__html:S}})]})}var f=e(v(),1),m=e(l(),1),F="pezzi/assets/Blb4bovBvGgGRA7JqPD3YlYmoI.txt",A=`@import url("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Manrope:wght@400;500;600&display=swap");
`,R=`.otto-ospite { --buio: #0a0908; --avorio: #ece5d8; --tenue: #9c9387; --spento: #5d564d; --oro: #d9b08c; --blu: #8fb0ee; --linea: rgb(236 229 216 / .14); --serif: "Cormorant Garamond", "Iowan Old Style", Georgia, serif; --sans: "Manrope", "Segoe UI", system-ui, sans-serif; background: transparent; color: #ece5d8; font: 400 17px/1.6 "Manrope", "Segoe UI", system-ui, sans-serif; overflow-wrap: break-word; -webkit-font-smoothing: antialiased; }
.otto-tela { margin: 0; padding: 40px 20px; text-align: center; color: #9c9387; font: 400 15px/1.5 "Manrope", system-ui, sans-serif; }
/* IL FINALE \u2014 modulo della prima pagina di HORA VERA (16/11/2026): il testo sul tempo che si compone. Tutto sotto .finale, classi fi-\u2026
   Si innesta con: <link rel="stylesheet" href="finale.css">  <section id="finale" class="finale"></section>  <script src="finale.js"><\/script>
   Franco, 16/11: \xABIl testo \xE8 bianco. Tutte le parole che rientrano nella sfera semantica dell'argomento tempo in senso pi\xF9 stretto sono grigio.
   Testo grande e non piccolo.\xBB Il corpo si misura sullo schermo (larghezza e altezza), cos\xEC le quindici righe stanno in uno schermo solo. */
.finale { position: relative; min-height: 100vh; display: grid; place-items: center; padding: clamp(24px, 5.5vh, 72px) clamp(18px, 5vw, 80px);
  background: transparent; color: #fff; overflow: hidden; box-sizing: border-box; overflow-wrap: break-word; }
.fi-testo { max-width: 100%; font: 400 clamp(20px, min(2.45vw, 3.85vh), 46px)/1.32 var(--serif); color: #fff; }
.fi-testo p { margin: 0 0 .78em; }
.fi-testo p:last-child { margin-bottom: 0; }
/* una riga = una frase orfana: la riga porta la luce, i due gusci dentro portano il viaggio (uno di lato, uno in altezza: insieme fanno la curva) */
.fi-riga { display: block; opacity: 0; }
.fi-x, .fi-y { display: inline-block; will-change: transform; }
.fi-t { font-style: normal; color: #96918a; }
.finale.fi-composto .fi-riga { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .fi-riga { opacity: 1; } }
/* SUL TELEFONO (18/11/2026): a 360-390 px alcune frasi vanno su due righe, e una frase in attesa nella riga di un'altra, pi\xF9 bassa di lei, finiva
   mezza sopra le righe vicine (due righe stampate una sull'altra). La mattina ogni frase aveva un posto alto due righe; nel secondo giro le righe
   stanno strette come sul computer e lo spazio lo apre finale.js solo dove chi aspetta sporge, pi\xF9 l'aria tra le strofe e il posto della chiusa
   (spazia()). Il testo comincia sotto HOME: HOME sta a 20-26 px dall'alto e la sua fascia di buio arriva a 76 px. Il computer non cambia. */
@media (max-width: 860px) {
  .finale { padding-top: 92px; }
  .fi-riga { display: flex; align-items: center; }
  /* (18/11/2026, fluidit\xE0) lontano dal finale le frasi non tengono uno strato pronto: erano trenta strati in pi\xF9 a ogni fotogramma di tutta la pagina */
  .finale:not(.fi-vicina) .fi-x, .finale:not(.fi-vicina) .fi-y { will-change: auto; }
}
.finale, .fi-testo { color: var(--oro); }
.fi-t { color: var(--blu); }
@media (max-width: 860px) { .finale::before { content: ""; position: fixed; z-index: 9; inset: 0 0 auto; height: 96px; pointer-events: none; background: linear-gradient(rgb(10 9 8) 0, rgb(10 9 8) 64px, rgb(10 9 8 / 0)); opacity: 0; transition: opacity .7s ease; } .finale.fi-vicina::before { opacity: 1; } }
`,N="";function w(g){let a=(0,f.useRef)(null),[i,n]=(0,f.useState)("");return(0,f.useEffect)(()=>{let o=a.current;if(!o||!o.getClientRects().length)return;let u=o.clientWidth<=860,h=window.matchMedia("(max-width: 860px)").matches;if(u!==h){n("Il messaggio \xB7 sul telefono si vede in anteprima (il triangolo in alto a destra)");return}if(window.__finaleAvviato)return;window.__finaleAvviato=!0,window.__finaleRadice=o;let r=!0;return fetch(F).then(t=>t.text()).then(t=>{r&&new Function(t)()}).catch(t=>{window.__finaleAvviato=!1,n("Il messaggio non \xE8 partito: "+t.message)}),()=>{r=!1}},[]),(0,m.jsxs)("div",{className:"otto-ospite",style:{...g.style,width:"100%"},children:[(0,m.jsx)("style",{children:A+R}),i?(0,m.jsx)("p",{className:"otto-tela",children:i}):null,(0,m.jsx)("section",{ref:a,id:"finale",className:"finale","aria-label":"Il messaggio",dangerouslySetInnerHTML:{__html:N}})]})}q({testi:{},appare:{},tela:["framer-iu5b7e"]});y([["framer-f4yh8r-container",b,{height:"100%",id:"rVfiUowmJ",layoutId:"rVfiUowmJ",name:"Otto meridiani",style:{width:"100%"},width:"100%"}],["framer-15qygpu-container",x,{height:"100%",id:"n6AUIStOn",layoutId:"n6AUIStOn",name:"Quattro tempi",style:{width:"100%"},width:"100%"}],["framer-14fqkaa-container",w,{height:"100%",id:"snbLfuDHi",layoutId:"snbLfuDHi",name:"Il messaggio",style:{width:"100%"},width:"100%"}],["framer-1bjgbyc-container",z,{height:"100%",id:"vbUyAdRuh",layoutId:"vbUyAdRuh",name:"Lente (risponde alla vetrina)",style:{height:"100%",width:"100%"},width:"100%"}]]);
