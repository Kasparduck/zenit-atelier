// IL MIRINO (30/11/2026, idea di Franco). Le sue parole, alla lettera, da spuntare sugli scatti:
//  1. «far comparire in uno dei quadranti dello schermo una specie di mirino, come quello allegato» (due cerchi, quello fuori spesso; la croce che esce dal
//     cerchio grande, tratteggiata dentro il piccolo; una crocetta al centro), «il mirino che sta in un angolo»;
//  2. «quando con il mouse la freccia entra in uno dei quadranti, il mirino … si sposta e va sotto la freccia e rimane attaccato ad essa fino a che non si esce
//     dal quadrante»;
//  3. «Cliccando mentre la freccia punta al centro del mirino, nella HOME il filmato parte da solo … scende fino alle nicchie e si ferma esattamente davanti
//     alle date, senza andare giù neanche di un pezzettino: tutto perfettamente centrato» (la voce di Tullio e l'altra musica arrivano dopo: «poi sincronizziamo
//     con voce che legge e musica per fare andare alla giusta velocità»);
//  4. «Nelle varie stanze lo stesso mirino può ricomparire e quando cliccato non occorre fare scroll manuale per vedere la scheda, perché la pagina va giù da sola»;
//  5. sul telefono (proposta di Claude, Franco: «mi va bene la tua soluzione. È buona»): il mirino resta fermo nel suo angolo e pulsa piano; si tocca col dito.
// Le scelte tecniche di Claude: il colore è la crema del sito con un'ombra (il blu scuro del disegno sul fondo scuro sparirebbe); l'angolo è quello in basso
// a destra della finestra; ogni rotella, tocco, tasto o presa della barra durante la discesa la ferma subito e il comando torna a chi guarda; la rotella premuta
// non fa partire niente (e lo scorrimento automatico di Chrome è spento); chi ha chiesto meno movimento arriva alle nicchie con un salto.
// Officina: niente scorrimento «smooth» del browser (non segue una tabella di tempi): la pagina si porta a ogni fotogramma con scrollTo istantaneo; il
// mirino si muove con translate e scale (sul compositore); la pulsazione solo con prefers-reduced-motion: no-preference.
// Prove: window.MIRINO.stato(); window.MIRINO.parti() (come un clic); ?mirino=0 lo spegne.
(() => {
  const Q = new URLSearchParams(location.search);
  if (Q.get('mirino') === '0') return;
  const INGLESE = Q.get('lingua') === 'en';
  // con la pagina ferma per le prove (?p, ?ps, ?t) la discesa della home non parte: la stanza non seguirebbe lo scorrimento (Codex, 30/11)
  const FISSO = Q.has('p') || Q.has('ps') || Q.has('t');

  // LA TABELLA DELLA DISCESA (la si cambia SOLO qui): [secondi dal clic, punto della pagina]. I punti seguono la regia del film, quindi valgono su ogni
  // schermo anche se le righe vanno a capo in modo diverso: 'inizio' = cima del film; r1a/r1b = prima/ultima riga della parte 1 (il livello), e1b = la parte 1
  // se n'è andata; en2a = comincia la parte 2 (il rabbocco, alla porta), r2a/r2b, e2b; en3 = la discesa nella stanza (parte 3, la nicchia), r3a/r3b;
  // 'film' = fine del film (comincia la stanza delle nicchie); 'nicchie' = fine della stanza, le sei date accese: lì la pagina si ferma.
  // Si può scrivere anche un numero: da 0 (cima) a 1 (fine del film) a 2 (le nicchie). Tra un punto e l'altro la velocità cambia morbida.
  // LA VOCE DI TULLIO (30/11 notte, Franco: «Perfetto, vanno benissimo»): frasi-film/racconto-tullio.mp3, le tre parti (voce/audio/voce-tullio-N.mp3, pause
  // accorciate e +15%) unite con 2,5 s prima e 2 s fra una parte e l'altra (si rifà con node strumenti/racconto-tullio.js, che stampa anche i secondi della tabella). Ogni parte comincia
  // quando sale la sua prima riga e finisce con l'ultima; dopo l'ultima riga 4 s fino alla fine del film e 26 s per il giro della stanza fino alle date. La discesa segue l'orologio della voce.
  // LE SCRITTE SPALMATE (1/12/2026; Franco: «non c'è quell'intervallo lungo senza voce»): fra le parti 2 s invece di 12; nei 70 vh fra una parte e l'altra e1b viene
  // a 60 su 70 (le ultime righe restano e svaniscono), quindi 1,7 s dopo la fine della parte. Il film va quasi alla stessa velocità per tutto il racconto (K in faiRegia).
  // LA MUSICA DELLA DISCESA (1/12/2026, Franco: «con più ritmo e movimentato… così contrasta la lentezza del scendere»; direzione «L'estasi dell'oro»,
  // brano di Suno «The Charge of the Sun»): sta nello STESSO file della voce, sotto di lei (node strumenti/mix-discesa.js), così l'orologio resta uno.
  // Il file dura 234 s: dopo la voce la musica sale fino alle nicchie e il colpo finale cade un secondo dopo l'arrivo. ?musica=no = la voce da sola.
  const VOCE = Q.get('musica') === 'no' ? 'racconto-tullio.mp3' : 'racconto-musica.mp3';   // accanto alla pagina della home
  const TABELLA = [
    [0, 'inizio'],
    [2.5, 'r1a'], [65.9, 'r1b'], [67.6, 'e1b'],
    [67.9, 'r2a'], [115.8, 'r2b'], [117.5, 'e2b'],
    [117.8, 'r3a'], [196.2, 'r3b'], [200.2, 'film'],
    [226.2, 'nicchie']
  ];
  const AVVIO = 0.25;         // secondi in cui la discesa prende velocità (parte morbida anche a metà pagina); era 0,8, ma il film deve attaccare subito (Franco, 1/12)
  const VEL_SCHEDA = 320;     // px al secondo con cui scende la scheda di una stanza (fra 1,2 e 2,8 secondi in tutto)

  const scena = document.querySelector('.scena'), stanza = document.querySelector('.st-scena');
  const viaggio = document.querySelector('.viaggio'), colonna = viaggio && viaggio.querySelector('.colonna'), carta = viaggio && viaggio.querySelector('.carta');
  if (!scena || !stanza) return;
  const coda = scena.querySelector('.coda');
  const POCO = matchMedia('(prefers-reduced-motion: reduce)');
  const MOUSE = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const liscio = x => { x = clamp(x); return x * x * (3 - 2 * x); };

  // ---------- il disegno (il mirino di Franco: viewBox 100, centro 50) ----------
  const stile = document.createElement('style');
  stile.textContent = `
  .mirino { position: fixed; left: auto; top: auto; z-index: 9; box-sizing: border-box; width: 64px; height: 64px; padding: 0; margin: 0; border: 0; border-radius: 50%;
            right: calc(22px + env(safe-area-inset-right)); bottom: calc(22px + env(safe-area-inset-bottom)); background: none; color: #efe6d8; cursor: default;
            -webkit-tap-highlight-color: transparent; touch-action: manipulation; translate: 0 0; opacity: 1; visibility: visible;
            filter: drop-shadow(0 0 1.5px rgb(11 8 6 / .9)) drop-shadow(0 1px 6px rgb(11 8 6 / .55)); }
  .mirino svg { display: block; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
  .mirino svg * { fill: none; stroke: currentColor; stroke-linecap: butt; }
  .mirino:focus-visible { outline: 2px solid #efe6d8; outline-offset: 4px; }
  .mirino.spento { opacity: 0; visibility: hidden; pointer-events: none; }
  .viaggio .mirino { z-index: 5; color: #2f74e0; }   /* nelle stanze il mirino è blu (Franco, 1/12: «blu. Non blu scuro e non azzurro cielo… un blu deciso senza essere blu notte») */
  .viaggio .mirino:focus-visible { outline-color: #2f74e0; }
  @media (prefers-reduced-motion: no-preference) {
    .mirino { transition: opacity .4s, visibility .4s; }
    .mirino.va { transition: opacity .4s, visibility .4s, translate .18s ease-out; }
    .mirino.torna-angolo { transition: opacity .4s, visibility .4s, translate .32s ease-in-out; }
  }
  @media (pointer: coarse) {
    .mirino { width: 56px; height: 56px; right: calc(16px + env(safe-area-inset-right)); bottom: calc(18px + env(safe-area-inset-bottom)); }
    @media (prefers-reduced-motion: no-preference) {
      .mirino:not(.spento) { animation: mirino-respira 3.2s ease-in-out infinite alternate; }
    }
  }
  @keyframes mirino-respira { from { scale: .93; opacity: .74; } to { scale: 1.05; opacity: 1; } }`;
  document.head.appendChild(stile);

  const mirino = document.createElement('button');
  mirino.type = 'button'; mirino.className = 'mirino spento';
  // le misure dal disegno di Franco: croce da 6 a 94, piena fino a 18 dal centro, poi due tratti per parte e la crocetta al centro
  mirino.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">'
    + '<circle cx="50" cy="50" r="35" stroke-width="4.6"/>'
    + '<circle cx="50" cy="50" r="24.5" stroke-width="2"/>'
    + '<path stroke-width="2" d="M6 50H32M68 50H94M50 6V32M50 68V94'
    + 'M35.6 50H40.1M43.7 50H46.4M53.6 50H56.3M59.9 50H64.4M50 35.6V40.1M50 43.7V46.4M50 53.6V56.3M50 59.9V64.4'
    + 'M47.8 50H52.2M50 47.8V52.2"/></svg>';
  // durante la discesa il mirino resta al suo posto e un clic la ferma (Franco, 30/11: «Il mirino continuerei a farlo apparire nello stesso posto anche più avanti,
  // dimodoché se uno vi clicca sopra un'altra volta l'automatismo si ferma e a quel punto o scrolla in un modo o nell'altro»): cambia solo il nome per chi non vede
  const ETICHETTE = INGLESE
    ? { casa: 'Play the story: the page scrolls down by itself to the niches', ferma: 'Stop the story', stanza: 'Show the whole wine card' }
    : { casa: 'Fai partire il racconto: la pagina scende da sola fino alle nicchie', ferma: 'Ferma il racconto', stanza: 'Mostra tutta la scheda del vino' };
  // subito dopo il film: con il tasto Tab viene dopo i segnalibri, prima delle nicchie e del quaderno (Codex, 30/11: in fondo al corpo si saltava; Officina,
  // accessibility «logical tab order»). Nella stanza sta DENTRO la finestra di dialogo (.colonna), se no un lettore di schermo non lo trova.
  const aCasa = () => scena.after(mirino);
  aCasa();

  // ---------- dove sta la pagina: 0 cima del film, 1 fine del film, 2 fine della stanza (le nicchie) ----------
  const giu = el => el.getBoundingClientRect().top + scrollY;
  function misure() {
    // le altezze vere, non arrotondate (in svh cadono a mezzo pixel)
    const corsaFilm = Math.max(1, scena.getBoundingClientRect().height - innerHeight - (coda ? coda.offsetHeight : 0));
    const corsaStanza = Math.max(1, stanza.getBoundingClientRect().height - innerHeight);
    const yFilm = giu(scena), yStanza = giu(stanza);
    // l'arrivo arrotondato in giù: mai un pezzettino oltre la fine della stanza (la fine cade a metà pixel e il browser arrotonderebbe in su)
    const arrivo = Math.floor(yStanza + corsaStanza), y1 = Math.min(arrivo, yFilm + corsaFilm);
    // y1 = fine del film. La stanza comincia lì (gli sta sopra), ma con la barra di Safari ritratta innerHeight e 100svh differiscono di qualche decina di pixel:
    // il tratto della stanza va da y1 all'arrivo, così la discesa non salta mai (Codex, 30/11)
    return { yFilm, corsaFilm, yStanza, corsaStanza, arrivo, y1 };
  }
  const yDi = (pos, m) => pos <= 1 ? m.yFilm + Math.max(0, pos) * m.corsaFilm : m.y1 + Math.min(1, pos - 1) * (m.arrivo - m.y1);
  const posDiY = (y, m) => y <= m.y1 ? clamp((y - m.yFilm) / m.corsaFilm) : 1 + clamp((y - m.y1) / Math.max(1, m.arrivo - m.y1));
  function punto(nome) {
    if (typeof nome === 'number') return nome;
    if (nome === 'inizio') return 0; if (nome === 'film') return 1; if (nome === 'nicchie') return 2;
    const R = (window.REGIA_CALCOLATA || {}).REGIA || [];
    const mappa = { r1a: [0, 'righe', 0], r1b: [0, 'righe', 1], e1a: [0, 'esce', 0], e1b: [0, 'esce', 1], en2a: [1, 'entra', 0], r2a: [1, 'righe', 0], r2b: [1, 'righe', 1],
                    e2a: [1, 'esce', 0], e2b: [1, 'esce', 1], en3: [2, 'entra', 0], r3a: [2, 'righe', 0], r3b: [2, 'righe', 1] }[nome];
    const v = mappa && R[mappa[0]] && R[mappa[0]][mappa[1]] ? R[mappa[0]][mappa[1]][mappa[2]] : NaN;
    return Number.isFinite(v) ? v : NaN;
  }
  // LA DISCESA SUI TEMPI DELLA VOCE (2/12/2026; Franco: «proviamo Whisper per sincronizzare meglio la voce con alcuni punti del testo che appaiono troppo
  // tardi o troppo presto»). Con le àncore della pagina (REGIA_CALCOLATA.ancore, dai tempi di Whisper: per ogni riga il secondo della sua prima parola e il
  // punto in cui arriva al posto di lettura) i punti non sono più solo inizio e fine di ogni parte: ogni riga è al suo posto DOPO secondi dopo che Tullio
  // l'ha cominciata (e sale mentre si dice quella prima, come sul rullo). La prima riga di una parte sale in almeno SALITA secondi; le righe di una parte
  // restano finché la voce finisce, poi svaniscono in SVANISCE secondi; fine del film e nicchie restano quelli della tabella (la musica ha il colpo
  // finale lì). Senza àncore vale la tabella, come prima.
  const DOPO = 0.25, SALITA = 0.9, SVANISCE = 1.2, STACCO = 0.3;
  function puntiConVoce(A) {
    const pts = [[0, punto('inizio')]]; let t = 0;
    const metti = (tt, p) => { t = Math.max(tt, t + STACCO); pts.push([t, p]); };
    A.forEach((P, i) => {
      const n = i + 1;
      metti(i === 0 ? Math.max(1, P.t0 + DOPO - SALITA) : t + 0.2, punto('r' + n + 'a'));
      P.righe.forEach((r, j) => metti(j === 0 ? Math.max(r.t + DOPO, t + SALITA) : r.t + DOPO, r.p));
      if (i < A.length - 1) { metti(Math.max(t + 0.6, P.tfine + 0.2), punto('e' + n + 'a')); metti(t + SVANISCE, punto('e' + n + 'b')); }
    });
    TABELLA.filter(([, nm]) => nm === 'film' || nm === 'nicchie').forEach(([tt, nm]) => metti(tt, punto(nm)));
    return pts;
  }
  // la curva: i punti della tabella uniti da una curva che non torna mai indietro (Fritsch-Carlson), ferma al primo e all'ultimo punto
  function curva() {
    const A = (window.REGIA_CALCOLATA || {}).ancore;
    const pts = (A && A.length === 3 ? puntiConVoce(A) : TABELLA.map(([t, n]) => [t, punto(n)])).filter(p => Number.isFinite(p[1]));
    for (let i = 1; i < pts.length; i++) if (pts[i][1] < pts[i - 1][1]) pts[i][1] = pts[i - 1][1];
    const n = pts.length, d = [], m = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (pts[i + 1][0] - pts[i - 1][0]) / ((2 * pts[i + 1][0] - pts[i][0] - pts[i - 1][0]) / d[i - 1] + (pts[i + 1][0] + pts[i][0] - 2 * pts[i - 1][0]) / d[i]);
    // IL FILM ATTACCA SUBITO (1/12/2026; Franco: «quando si clicca il mirino sulla HOME il filmato parte dopo circa 2 secondi e invece vorrei che attaccasse
    // subito, una frazione di secondo dopo per evitare il rischio di scrolling»): prima la curva partiva da velocità zero (il film a un sedicesimo per un terzo
    // di secondo, al suo passo dopo uno e mezzo); ora dal primo istante va alla velocità del primo tratto.
    if (n > 1) m[0] = d[0];
    const T = pts[n - 1][0];
    const pos = t => {
      if (t <= pts[0][0]) return pts[0][1]; if (t >= T) return pts[n - 1][1];
      let i = 0; while (t > pts[i + 1][0]) i++;
      const h = pts[i + 1][0] - pts[i][0], s = (t - pts[i][0]) / h, s2 = s * s, s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * pts[i][1] + (s3 - 2 * s2 + s) * h * m[i] + (-2 * s3 + 3 * s2) * pts[i + 1][1] + (s3 - s2) * h * m[i + 1];
    };
    const tempo = p => { if (p <= pts[0][1]) return 0; if (p >= pts[n - 1][1]) return T; let a = 0, b = T; for (let k = 0; k < 40; k++) { const c = (a + b) / 2; if (pos(c) < p) a = c; else b = c; } return b; };
    return { pos, tempo, T };
  }

  // ---------- la discesa della home ----------
  let corsa = null;            // { tt, avviato, prima, messo, tastiera } mentre la pagina scende da sola
  let schedaCorsa = null;      // lo stesso, per la scheda di una stanza
  const evento = (nome, detail) => dispatchEvent(new CustomEvent('mirino:' + nome, { detail }));
  const ferma = motivo => {
    if (corsa) { corsa = null; evento('ferma', { motivo }); }
    if (schedaCorsa) { schedaCorsa = null; }
    togliGuardie(); aggiorna();
  };
  // un cambio di misura (rotazione, barra di Safari) sposta la pagina da solo: per un attimo non lo si scambia per la mano sulla barra (Codex, 30/11)
  let tregua = 0;
  const inTregua = () => performance.now() < tregua;
  // la voce: parte con il clic (gesto vero: il telefono la lascia suonare), dal punto del racconto in cui sta la pagina; si ferma con la discesa.
  // Officina (lazy-load-video-and-audio): all'apertura solo la durata (preload metadata), il resto lo scarica al clic: il film pesa già abbastanza.
  const voce = new Audio(); voce.preload = 'metadata'; voce.src = new URL(VOCE, location.href).href;
  const voceSuona = () => !voce.paused && !voce.ended && voce.readyState >= 2;
  // la sfumatura: all'arrivo la musica finisce da sola (il colpo finale e la sua eco), ma se si apre una stanza se ne va in 0,6 s, per non coprire il tunnel.
  // Sull'iPhone il volume di un elemento audio non si cambia da codice: lì, passati i 0,6 s, si ferma e basta.
  let sfumando = 0;
  function sfuma() {
    if (voce.paused || sfumando) return;
    const v0 = voce.volume, t0 = performance.now();
    sfumando = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / 600);
      try { voce.volume = v0 * (1 - k); } catch (e) {}
      if (k >= 1) { clearInterval(sfumando); sfumando = 0; voce.pause(); try { voce.volume = 1; } catch (e) {} }
    }, 40);
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.apri-nicchia')) sfuma(); }, true);
  function voceDa(t, mia) {
    if (!(t < (voce.duration || Infinity) - 0.2)) return false;   // oltre la fine del file resta muta
    if ((window.MIRINO && window.MIRINO.velocita || 1) !== 1) return false;   // le prove accelerate vanno senza voce
    if (sfumando) { clearInterval(sfumando); sfumando = 0; }
    try { voce.volume = 1; } catch (e) {}
    try { voce.currentTime = Math.max(0, t); } catch (e) {}
    const p = voce.play();   // se il browser non la lascia partire, la discesa va col suo orologio
    if (p && p.catch) p.catch(() => { if (corsa === mia) corsa.voce = false; });
    return true;
  }
  addEventListener('mirino:ferma', () => voce.pause());
  // all'arrivo la voce sola si ferma; con la musica il file va avanti da solo fino al suo colpo finale (8 s dopo l'arrivo)
  addEventListener('mirino:arriva', () => { if (VOCE === 'racconto-tullio.mp3') voce.pause(); });
  // sul mirino la discesa la ferma SOLO il suo clic (Codex, 1/12: con un segno a tempo, un dito tenuto premuto più di 1,5 s la faceva ripartire al rilascio,
  // e un lettore di schermo, che manda solo il clic, non la fermava): le guardie lasciano passare i gesti che cominciano sul mirino
  // (la rotella invece ferma anche sopra il mirino: con il mouse il mirino sta proprio sotto la freccia)
  const interrompi = e => { if (e && e.type !== 'wheel' && e.target && e.target.nodeType === 1 && mirino.contains(e.target)) return; ferma('mano'); };
  // i gesti che fermano la discesa: rotella, dito, tasto, clic o presa della barra (la barra si riconosce anche dallo scorrimento che non è il nostro)
  function mettiGuardie() {
    addEventListener('wheel', interrompi, { passive: true, capture: true });
    addEventListener('touchstart', interrompi, { passive: true, capture: true });
    addEventListener('pointerdown', interrompi, { capture: true });
    addEventListener('keydown', interrompi, { capture: true });
  }
  function togliGuardie() {
    removeEventListener('wheel', interrompi, { capture: true });
    removeEventListener('touchstart', interrompi, { capture: true });
    removeEventListener('pointerdown', interrompi, { capture: true });
    removeEventListener('keydown', interrompi, { capture: true });
  }
  const vai = y => { scrollTo({ top: y, left: 0, behavior: 'instant' }); return scrollY; };

  function parti(daTastiera) {
    if (corsa || schedaCorsa || FISSO) return;
    const m = misure();
    if (scrollY >= m.arrivo - 1) return;
    if (POCO.matches) { vai(m.arrivo); evento('arriva', { salto: true }); dopoArrivo(daTastiera); return; }
    const c = curva();
    const mia = corsa = { c, tt: c.tempo(posDiY(scrollY, m)), avviato: 0, prima: performance.now(), messo: scrollY, tastiera: daTastiera };
    evento('parte', { t: corsa.tt, T: c.T });
    mia.voce = voceDa(mia.tt, mia); mia.attesa = 0;
    aggiorna();   // il mirino resta dov'è e prende il nome «Ferma il racconto»
    // le guardie SUBITO (Codex, 30/11: nel primo fotogramma un tasto o la rotella non la fermavano). Il clic che la fa partire non le tocca: il suo
    // pointerdown è già passato, e con Invio il keydown in corso ha già superato la fase di cattura della finestra.
    mettiGuardie();
    requestAnimationFrame(ora => passo(ora, mia));
  }
  function passo(ora, mia) {
    if (!corsa || corsa !== mia) return;                                  // fermata e ripartita nello stesso fotogramma: questo giro è vecchio
    if (inTregua()) corsa.messo = scrollY;
    else if (Math.abs(scrollY - corsa.messo) > 3) return ferma('barra');  // qualcuno ha spostato la pagina (la barra, un tasto, il dito)
    const dt = Math.min(0.1, Math.max(0, (ora - corsa.prima) / 1000)); corsa.prima = ora; corsa.avviato += dt;
    // l'orologio è la voce finché suona (così le righe non scappano avanti né restano indietro); prima che parta e dopo che finisce, il nostro
    let est = null;
    if (window.MIRINO && typeof window.MIRINO.orologio === 'function') est = window.MIRINO.orologio();
    else if (corsa.voce) {
      if ((window.MIRINO.velocita || 1) !== 1) { corsa.voce = false; voce.pause(); }   // una prova accelerata a metà: senza voce
      else if (voceSuona()) {
        // appena la voce parte la si porta dove è arrivata la pagina (mentre si caricava la pagina non è stata ferma: il racconto comincia con 2,5 s di silenzio)
        if (!corsa.agganciata) { corsa.agganciata = true; if (Math.abs(voce.currentTime - corsa.tt) > 0.25) try { voce.currentTime = corsa.tt; } catch (e) {} }
        // la voce dice di suonare ma il suo tempo non va avanti (scheda in sottofondo, uscita audio assente): dopo 1,5 s la pagina va da sola
        if (voce.currentTime !== corsa.tVoce) { corsa.tVoce = voce.currentTime; corsa.attesa = 0; } else corsa.attesa += dt;
        if (corsa.attesa > 1.5) corsa.voce = false; else if (corsa.attesa === 0) est = voce.currentTime;
      }
      else if (voce.ended || corsa.tt >= (voce.duration || Infinity) - 0.2) corsa.voce = false;
      else { corsa.attesa += dt; if (corsa.attesa > 4) corsa.voce = false; }   // la voce si sta caricando: la pagina va col suo orologio (al massimo 4 s, poi senza voce)
    }
    corsa.c = curva();
    // mai indietro: se la voce resta un attimo indietro la pagina l'aspetta ferma, non risale (con un orologio esterno di prova invece si segue lui)
    if (Number.isFinite(est)) corsa.tt = corsa.voce ? Math.max(corsa.tt, est) : est; else corsa.tt += dt * (window.MIRINO.velocita || 1) * liscio(corsa.avviato / AVVIO);
    const m = misure();
    if (corsa.tt >= corsa.c.T) {
      corsa.messo = vai(m.arrivo);
      const daTastiera = corsa.tastiera; corsa = null; togliGuardie();
      evento('arriva', { salto: false }); dopoArrivo(daTastiera); return;
    }
    corsa.messo = vai(Math.min(m.arrivo, yDi(corsa.c.pos(corsa.tt), m)));
    requestAnimationFrame(ora => passo(ora, mia));
  }
  function dopoArrivo(daTastiera) {
    aggiorna();
    // da tastiera: il fuoco passa alla prima nicchia (senza muovere la pagina), così si continua da dove si è arrivati; non se intanto si è già fatto altro
    if (daTastiera) setTimeout(() => {
      const ora = document.activeElement;
      if (modo !== 'casa' || (ora && ora !== document.body && ora !== mirino)) return;
      const b = document.querySelector('.apri-nicchia:not([disabled])'); if (b) b.focus({ preventScroll: true });
    }, 600);
  }

  // ---------- nelle stanze: la scheda scende da sola ----------
  const inStanza = () => !!(viaggio && !viaggio.hidden && viaggio.dataset.attivo && colonna.classList.contains('arrivata')
    && !colonna.classList.contains('in-film') && !colonna.classList.contains('in-bicchiere'));
  const restaSotto = () => carta ? carta.scrollHeight - carta.clientHeight - carta.scrollTop : 0;
  function scendiScheda() {
    if (corsa || schedaCorsa || !inStanza()) return;
    const da = carta.scrollTop, a = carta.scrollHeight - carta.clientHeight;
    if (a - da < 2) return;
    if (POCO.matches) { carta.scrollTop = a; aggiorna(); return; }
    const durata = clamp((a - da) / VEL_SCHEDA, 1.2, 2.8);
    const mia = schedaCorsa = { da, durata, t0: performance.now(), messo: da };
    mirino.classList.add('spento');
    mettiGuardie();
    requestAnimationFrame(ora => passoScheda(ora, mia));
  }
  function passoScheda(ora, mia) {
    if (!schedaCorsa || schedaCorsa !== mia) return;
    if (!inStanza()) return ferma('mano');
    if (inTregua()) schedaCorsa.messo = carta.scrollTop;
    else if (Math.abs(carta.scrollTop - schedaCorsa.messo) > 3) return ferma('mano');
    // il fondo si rilegge a ogni fotogramma: se lo schermo gira a metà discesa la scheda arriva lo stesso tutta (Codex, 30/11)
    const a = carta.scrollHeight - carta.clientHeight;
    const k = clamp((ora - schedaCorsa.t0) / 1000 / schedaCorsa.durata), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    carta.scrollTop = k >= 1 ? a : schedaCorsa.da + (a - schedaCorsa.da) * e; schedaCorsa.messo = carta.scrollTop;
    if (k >= 1) { schedaCorsa = null; togliGuardie(); aggiorna(); return; }
    requestAnimationFrame(ora2 => passoScheda(ora2, mia));
  }

  // ---------- quando si vede, e dove sta ----------
  let modo = 'casa';
  function aggiorna() {
    const stanzaAperta = inStanza();
    const nuovo = stanzaAperta || (viaggio && !viaggio.hidden && viaggio.dataset.attivo) ? 'stanza' : 'casa';
    if (nuovo !== modo) {
      if (corsa && nuovo === 'stanza') { corsa = null; togliGuardie(); evento('ferma', { motivo: 'stanza' }); }   // una nicchia aperta a metà discesa la ferma
      modo = nuovo; staccato(); mirino.classList.add('spento');
      if (modo === 'stanza') colonna.appendChild(mirino); else aCasa();
    }
    mirino.setAttribute('aria-label', ETICHETTE[modo === 'casa' && corsa ? 'ferma' : modo]);
    let vede;
    // nelle stanze dei vini compare quando Nives ha finito di parlare (1/12, proposta di Claude, Franco: «Si»): stanza.js, NICCHIE.voceFinita() e l'evento nives:voce
    if (modo === 'stanza') vede = stanzaAperta && !schedaCorsa && restaSotto() > 8 && !(window.NICCHIE && NICCHIE.voceFinita && !NICCHIE.voceFinita());
    else {
      const m = misure();
      // nella home: prima delle nicchie, anche mentre la pagina scende da sola (per fermarla); quando le nicchie si toccano (si accendono) il mirino se ne va,
      // così non copre una nicchia sotto la freccia
      vede = scrollY < m.arrivo - 8 && !document.querySelector('.apri-nicchia:not([disabled])');
    }
    mirino.classList.toggle('spento', !vede);
    if (!vede && attaccato) staccato();
    if (vede && !attaccato) posa(); else if (!vede) { mirino.style.bottom = ''; mirino.style.right = ''; }
  }
  // nella stanza il mirino non copre mai la scheda (sul telefono la firma «Ramellino Nives» sta proprio nell'angolo, e la crema sulla carta chiara
  // non si vede): se la tocca, sale sopra la scheda; se così uscirebbe in alto (telefono di traverso, scheda a destra), si sposta a sinistra della scheda
  // Il suo angolo è quello dell'IMMAGINE (il film, la stanza): sul computer, con le bande nere ai lati, nell'angolo della finestra restava sospeso nel nero,
  // «staccato da tutto» (occhio fresco, 30/11). Sul telefono l'immagine è lo schermo intero e i due angoli coincidono.
  const quadro = () => modo === 'stanza' ? colonna : (scrollY < giu(stanza) ? scena.querySelector('.palco') : stanza.querySelector('.st-palco'));
  function posa() {
    mirino.style.bottom = ''; mirino.style.right = '';
    const q = quadro();
    if (q) {
      const qr = q.getBoundingClientRect(), base = parseFloat(getComputedStyle(mirino).right) || 0, fuori = innerWidth - qr.right;
      if (fuori > 1) mirino.style.right = (fuori + base).toFixed(0) + 'px';
    }
    if (modo !== 'stanza' || !carta) return;
    const r = mirino.getBoundingClientRect(), c = carta.getBoundingClientRect(), dentro = carta.querySelector('.dentro'), d = dentro ? dentro.getBoundingClientRect() : c;
    const alto = Math.max(d.top, c.top), sinistra = Math.max(d.left, c.left), destra = Math.min(d.right, c.right);
    if (!(r.right > sinistra && r.left < destra && r.bottom > alto && r.top < c.bottom)) return;
    if (alto - 14 - r.height >= 70) mirino.style.bottom = (innerHeight - alto + 14).toFixed(0) + 'px';
    else if (sinistra - 14 - r.width >= 0) mirino.style.right = (innerWidth - sinistra + 14).toFixed(0) + 'px';
  }

  // il mirino sotto la freccia (solo con il mouse): nel quadrante in basso a destra della finestra
  let attaccato = false, tVa = 0, angoloFermo = [0, 0];
  // «0px» quando lo spostamento in altezza è zero: il secondo numero può mancare
  const angolo = () => { const r = mirino.getBoundingClientRect(), tr = (getComputedStyle(mirino).translate || '').split(' '), tx = parseFloat(tr[0]) || 0, ty = parseFloat(tr[1]) || 0; return [r.left - tx + r.width / 2, r.top - ty + r.height / 2]; };
  function staccato() {
    if (!attaccato) return; attaccato = false; clearTimeout(tVa);
    mirino.classList.remove('va'); mirino.classList.add('torna-angolo'); mirino.style.translate = '0px 0px';
    tVa = setTimeout(() => mirino.classList.remove('torna-angolo'), 340);
  }
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !MOUSE.matches) return;
    const dentro = e.clientX > innerWidth / 2 && e.clientY > innerHeight / 2 && !mirino.classList.contains('spento');
    // sopra un pulsante o un link (nella stanza «Ordina», «Torna») il mirino torna nel suo angolo e lascia il clic a loro (Codex, 30/11)
    const sopraAltro = dentro && document.elementsFromPoint(e.clientX, e.clientY).some(el => el !== mirino && !mirino.contains(el) && el.matches('a[href], button, input, select, textarea, label, [role="button"], [tabindex]:not([tabindex="-1"])'));
    if (!dentro || sopraAltro) { staccato(); return; }
    const [cx, cy] = attaccato ? angoloFermo : (angoloFermo = angolo());
    mirino.style.translate = (e.clientX - cx).toFixed(1) + 'px ' + (e.clientY - cy).toFixed(1) + 'px';
    if (!attaccato) {   // entra nel quadrante: va sotto la freccia in un attimo, poi la segue senza ritardo
      attaccato = true; clearTimeout(tVa); mirino.classList.remove('torna-angolo'); mirino.classList.add('va');
      tVa = setTimeout(() => mirino.classList.remove('va'), 190);
    }
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', staccato);
  addEventListener('blur', staccato);

  // il clic: con il mouse conta solo con la freccia al centro del mirino (il cerchio piccolo); il dito e la tastiera valgono sempre
  mirino.addEventListener('click', e => {
    if (corsa) { staccato(); ferma('mirino'); return; }   // durante la discesa un clic qualsiasi sul mirino la ferma (Franco, 30/11); il prossimo la rifà partire
    const daTastiera = e.detail === 0;
    if (!daTastiera && e.pointerType === 'mouse') {
      const r = mirino.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) > r.width * 0.245) return;
    }
    staccato();
    if (modo === 'stanza') scendiScheda(); else parti(daTastiera);
  });
  // Invio tenuto premuto ripete il clic: solo il primo conta (se no ferma e riparte a ogni ripetizione; Codex, 1/12)
  mirino.addEventListener('keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); });
  // la rotella premuta (Franco la preme spesso senza volere) non fa partire niente, e lo scorrimento automatico di Chrome resta spento
  addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); }, { capture: true });

  addEventListener('scroll', aggiorna, { passive: true });
  addEventListener('resize', () => { tregua = performance.now() + 400; staccato(); aggiorna(); });
  if (carta) carta.addEventListener('scroll', aggiorna, { passive: true });
  if (viaggio) new MutationObserver(aggiorna).observe(viaggio, { attributes: true, attributeFilter: ['hidden', 'data-attivo', 'class'] });
  if (colonna) new MutationObserver(aggiorna).observe(colonna, { attributes: true, attributeFilter: ['class'] });
  const nicchie = document.querySelector('.st-scena .nicchie');
  if (nicchie) new MutationObserver(aggiorna).observe(nicchie, { attributes: true, subtree: true, attributeFilter: ['disabled'] });
  addEventListener('load', aggiorna);
  addEventListener('nives:voce', aggiorna);
  requestAnimationFrame(aggiorna);

  window.MIRINO = {
    tabella: TABELLA,
    orologio: null,
    velocita: 1,             // solo per le prove: quante volte più svelta va la discesa (la tabella non cambia)          // dopo: una funzione che dice i secondi della voce (audio.currentTime); se c'è, la discesa segue lei
    parti: () => modo === 'stanza' ? scendiScheda() : parti(false),
    curva: () => curva(),    // per le prove: curva().tempo(p) = a che secondo della discesa la pagina arriva al punto p

    ferma: () => ferma('prova'),
    stato: () => {
      const m = misure();
      return { modo, visibile: !mirino.classList.contains('spento'), attaccato, scende: !!corsa, scheda: !!schedaCorsa, t: corsa ? +corsa.tt.toFixed(2) : null,
               T: curva().T, pos: +posDiY(scrollY, m).toFixed(4), scrollY, arrivo: m.arrivo, restaSotto: modo === 'stanza' ? restaSotto() : null,
               voce: { conta: !!(corsa && corsa.voce), suona: voceSuona(), t: +voce.currentTime.toFixed(2), durata: voce.duration, pronta: voce.readyState, errore: voce.error && voce.error.code } };
    }
  };
})();
