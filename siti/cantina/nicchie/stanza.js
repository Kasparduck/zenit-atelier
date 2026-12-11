// LA STANZA DELLE NICCHIE: il codice (separato da nicchie/index.html il 29/11/2026, per usarlo anche dopo il film in frasi-film/index.html).
// Le parole di Franco e le prove (?p=, ?vai=, ?t=, ?nicchie=1, window.NICCHIE) sono in testa a nicchie/index.html; dopo il film il punto fermo è ?ps=.
(() => {
  const Q = new URLSearchParams(location.search);
  // DOVE STANNO I FILE (29/11/2026): la stanza vive anche nella pagina del film (frasi-film/index.html), che sta in un'altra cartella:
  // ogni file si cerca accanto a questo script. DOPO_FILM = la stanza sta sotto il film d'apertura (classe dopo-film sulla sua sezione):
  // lì niente ultimo fotogramma disegnato (il film vero è sotto, con le sue righe e la polvere), e il punto fermo per le prove è ?ps= (?p= è del film).
  const BASE = new URL('.', document.currentScript.src).href, qui = f => new URL(f, BASE).href;
  const DOPO_FILM = !!document.querySelector('.st-scena.dopo-film'), PARAM_P = DOPO_FILM ? 'ps' : 'p';
  const TOCCO = matchMedia('(pointer: coarse)').matches;
  let P_FISSO = Q.has(PARAM_P) ? +Q.get(PARAM_P) : null;
  const T_FISSO = Q.has('t') ? +Q.get('t') : null;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const liscio = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
  const piuLiscio = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
  const DPR = Math.min(2, devicePixelRatio || 1);

  // L'IMMAGINE DELLA STANZA (immagini/10-stanza-gpt-ambrata.png, 941 × 1672): fatta da GPT sulla stanza di Midjourney, su richiesta di Franco (24/11: «Non possiamo
  // farci aiutare da GPT e Midjourney? Così non mi convince»): volta liscia e ambrata, nicchie in penombra, niente tavola («perché se no non si vedevano le nicchie dietro»).
  // E dove stanno le cose, in pixel dell'immagine
  const IW = 941, IH = 1672;
  const ORIZZ = 760;                                  // l'altezza dell'occhio nella foto
  // LA FOTO DEL GIRO (giro-pano.jpg): la stanza srotolata su un cilindro, nella misura di A. Il giro intero è largo GC pixel; la colonna GUC è il centro di A
  // (GCX); GHOR è la riga dell'orizzonte; GF la distanza della camera, la stessa della foto A, così a giro finito il cilindro ridà esattamente A.
  const GC = 3226, GUC = 34, GCX = IW / 2, GHOR = IH / 2, GF = 3225.5 / (2 * Math.PI);
  const PAVIMENTO = [985, 1080];                      // il pavimento va in penombra fra queste due righe di A (copre lo scalino, che nel giro di Kling si stringeva)

  // LE FASI, in frazioni della scena che scorre
  // (tratti-fermi.js, 24/11: con la stanza che partiva a 0.10 la rotella girava a vuoto nel nero; ora riaffiora mentre l'ultima scena si spegne)
  // A fine giro (Franco, 24/11: «sul finale la transizione all'immagine originale è innaturale. O oscuri prima»): la stanza si oscura (oscura), nel buio la foto
  // lunga lascia il posto alla stanza ferma (stanza), poi la luce torna (riaccende). Nel buio non si vede che ai lati le due immagini non combaciano.
  // 29/11, Franco: il 1893 «un po' prima»: le sei si accendono più ravvicinate, tutte accese al 95,8% della scena di 800 schermi.
  // FINE_ACCESE (29/11, Codex: a fine stanza il dito faceva 183 px a vuoto, le ultime catture identiche): la scena finisce dove si accende l'ultima nicchia.
  // È alta 100 + 700 × 0,958 = 770,6 schermi (stanza.css) e le fasi qui sotto sono quelle di prima divise per 0,958: in pixel tutto resta dov'era.
  const FINE_ACCESE = 0.958;
  const F = Object.fromEntries(Object.entries({ buio: [0.02, 0.09], affiora: [0.055, 0.25], giro: [0.08, 0.85], oscura: [0.825, 0.862], stanza: [0.86, 0.868], riaccende: [0.866, 0.915], gesso: [0.90, 0.96] })
    .map(([k, r]) => [k, r.map(v => v / FINE_ACCESE)]));
  const BUIO_FINE = 0.92;                              // quanto si spegne la stanza nel passaggio (1 = nero)
  const sale = (r, p) => { const x = clamp((p - r[0]) / (r[1] - r[0])); return 1 - (1 - x) * (1 - x); };   // la luce sale svelta all'inizio e si posa piano
  const PASSO_GESSO = 0.008 / FINE_ACCESE, DUR_GESSO = 0.018 / FINE_ACCESE;   // una nicchia dopo l'altra; l'ultima è accesa a p = 1
  // CHI HA CHIESTO MENO MOVIMENTO (29/11, Codex: restava la panoramica di 360°): la stanza sta ferma, niente giro né buio di raccordo, niente avvicinamento
  const POCO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // LA LUCE (Franco, 24/11, sulla stanza al 66% con l'alone e il pavimento scuri: «sembra che ci sono loculi in una catacomba da cui deve sbucare fuori uno zombie»):
  // la stanza si accende tutta; la penombra è solo quella che l'immagine ha già (le nicchie). Mai più scura dell'immagine originale.
  const LUCE_STANZA = 1;

  // LE SEI NICCHIE ACCESE. x, y, w, h = l'apertura nella foto; gx, gy = dove sta il gesso. vino = indice in VINI.
  const VINI = [
    { annata: 2023, nome: 'Grignolino del Monferrato Casalese', prezzo: 14, scheda: ['La vigna sotto il paese, che prende il sole del mattino.', 'Sei mesi in acciaio. 12,5%. 4.200 bottiglie.'],
      // la riga di Nives: voce/testi-stanze.md, «Scelti da Franco» (24/11: la 1A con la chiusa n. 3). Le altre tre arrivano quando Franco le sceglie.
      voce: '«Attenta alle grignole», dicevi: ai vinaccioli. Il Grignolino ne ha più delle altre uve, e se il torchio li schiaccia il vino viene amaro. Tu davi mezzo giro alla stanga e aspettavi. «Attenta» adesso me lo dico da sola.',
      voceTempi: [0, 3.9, 9.8, 13.06], voceDura: 16.04 },   // 1/12/2026: la voce NUOVA di Nives (fatta da Franco), tempi con Whisper; musica di Suno «Half a Turn» (chitarra e clarinetto): node strumenti/mix-stanza.js grignolino 13 --durata=65.5 --sfuma=63 --letto=3 --rapporto=4 --dopo=3   // 29/11: la voce di Nives (voce/audio/voce-stanza-grignolino.mp3, nel file della stanza con la musica): dove comincia ogni frase
    { annata: 2022, nome: 'Monferrato Freisa', prezzo: 16, scheda: ['Il bricco sopra la strada, terra di marne bianche.', 'Un anno in botte grande. 13%. 2.800 bottiglie.'], voce: 'Pinin, il tuo amico della bocciofila, ti chiedeva Freisa frizzante, come la facevi tu, e la schiuma rosa gli restava sui baffi. Quando tanti estirpavano le viti, sul bricco sopra la strada ho tenuto i filari per Pinin. Se tornasse, gliela potrei ancora versare.', voceTempi: [0, 8.4, 14.12], voceDura: 16.77 },   // 1/12/2026: la voce NUOVA di Nives (fatta da Franco), tempi con Whisper; musica di Suno «Evening at the Bowls Club» (valzer di fisarmonica, contrabbasso e mandolino; Nino Rota, Amarcord), sfuma da 1:02 a 1:06: node strumenti/mix-stanza.js freisa 14 --durata=66 --sfuma=62 --letto=1 --rapporto=5 --dopo=3 (la fisarmonica è più forte: con --letto=3 sotto la voce stava a −26)   // 29/11 notte: la voce di Nives (voce/audio/voce-stanza-freisa.mp3) con la musica di Franco (fisarmonica, «Cellar Toast»)
    { annata: 2021, nome: 'Barbera del Monferrato', prezzo: 15, scheda: ['Le viti giovani della collina ripiantata.', 'Acciaio e qualche mese in botte. 13,5%. 6.000 bottiglie.'], voce: 'Tu le viti le innestavi in ginocchio nel filare, con la rafia tra i denti. Oggi arrivano dal vivaio già innestate, a mazzi da venticinque. Le ho messe dove le tue erano morte di vecchiaia, e questo è il loro primo Barbera. Per piantarle mi sono inginocchiata anch’io.', voceTempi: [0, 5.5, 9.76, 15.34], voceDura: 17.71 },   // 1/12/2026: la voce NUOVA di Nives (fatta da Franco), tempi con Whisper; musica di Suno «New Vines» (arpa, flauto, archi e un corno; John Barry, La mia Africa), sfuma da 0:58 a 1:03: node strumenti/mix-stanza.js barbera 15 --durata=63 --sfuma=58 --letto=4 --rapporto=4 --dopo=3   // 30/11 notte: la voce di Nives (voce/audio/voce-stanza-barbera.mp3) con la musica di Franco (violoncello, «Replanted Hill»)
    { annata: 2020, nome: 'Barbera del Monferrato Superiore «Due nicchie»', prezzo: 28, scheda: ['La collina di Giovanni, ripiantata da Tullio.', 'Diciotto mesi in botte, un anno nell’infernot. 14%. 1.900 bottiglie.'], voce: 'Papà, il mio secchio di acini marci lo rovesciasti nel tino: l’uva non si butta. Allora feci una botte a parte, con l’uva scelta, e in primavera te la feci assaggiare. Ti si distese la faccia. Poi spillasti un bicchiere della tua botte e me lo mettesti in mano, per sentire che cosa ne dicevo. Dall’anno dopo l’uva la scegliemmo insieme.', voceTempi: [0, 5.8, 11.24, 13.22, 18.96], voceDura: 21.55 }   // 1/12/2026: la voce nuova di Franco (voce/audio/voce-stanza-due-nicchie.mp3, tempi con Whisper) con la musica di Suno (pianoforte e violoncello, «A Mediterranean Reconciliation», tagliata a 1:05) che sale dopo le parole: node strumenti/mix-stanza.js due-nicchie 16 --durata=65 --sfuma=59 --letto=3 --rapporto=4 --dopo=3
  ];
  // LA FIRMA: «Ramellino Nives» nel corsivo a tratto singolo EMS Allure, un tratto per ogni alzata di penna, nell'ordine della mano (x = dove sta la lettera;
  // parola = qui comincia la seconda parola). Si rifà con: node strumenti/firma-a-mano.js "Ramellino Nives" (ricettario: «firma a mano che si scrive»).
  const FIRMA = {"vb":"-38 -778 6614 1014","tratti":[{"x":0,"d":"M498 -573 C484.8 -571.5 442.7 -576.0 419.0 -564.0 C395.3 -552.0 369.2 -522.0 356.0 -501.0 C342.8 -480.0 350.5 -465.8 340.0 -438.0 C329.5 -410.2 315.0 -374.0 293.0 -334.0 C271.0 -294.0 231.2 -239.5 208.0 -198.0 C184.8 -156.5 165.0 -112.3 154.0 -85.1 C143.0 -57.9 140.8 -48.3 142.0 -34.6 C143.2 -20.9 151.7 -5.8 161.0 -3.1 C170.3 -0.5 188.2 -13.1 198.0 -18.9 C207.8 -24.7 215.2 -33.6 220.0 -37.8 C224.8 -42.0 225.8 -43.0 227.0 -44.1","parola":0},{"x":0,"d":"M81.9 -369 C73.0 -377.3 38.4 -398.0 28.4 -419.0 C18.4 -440.0 17.8 -471.3 22.0 -495.0 C26.2 -518.7 30.3 -537.5 53.5 -561.0 C76.7 -584.5 124.3 -617.7 161.0 -636.0 C197.8 -654.3 233.2 -661.0 274.0 -671.0 C314.8 -681.0 358.7 -692.3 406.0 -696.0 C453.3 -699.7 513.8 -695.7 558.0 -693.0 C602.2 -690.3 635.3 -692.7 671.0 -680.0 C706.7 -667.3 748.3 -641.0 772.0 -617.0 C795.7 -593.0 810.3 -564.3 813.0 -536.0 C815.7 -507.7 810.7 -475.5 788.0 -447.0 C765.3 -418.5 716.0 -386.0 677.0 -365.0 C638.0 -344.0 594.8 -334.5 554.0 -321.0 C513.2 -307.5 468.7 -290.8 432.0 -284.0 C395.3 -277.2 372.3 -278.5 334.0 -280.0 C295.7 -281.5 224.7 -287.2 202.0 -293.0 C179.3 -298.8 179.7 -325.5 198.0 -315.0 C216.3 -304.5 281.5 -263.0 312.0 -230.0 C342.5 -197.0 350.0 -159.0 381.0 -117.0 C412.0 -75.0 457.0 -17.0 498.0 22.0 C539.0 61.0 583.0 91.3 627.0 117.0 C671.0 142.7 719.5 166.2 762.0 176.0 C804.5 185.8 851.5 182.2 882.0 176.0 C912.5 169.8 930.3 151.5 945.0 139.0 C959.7 126.5 964.8 113.2 970.0 101.0 C975.2 88.8 975.0 71.9 976.0 66.1","parola":0},{"x":639,"d":"M495 -183 C488.7 -174.5 471.8 -149.4 457.0 -132.0 C442.2 -114.6 427.0 -95.5 406.0 -78.8 C385.0 -62.0 353.5 -41.5 331.0 -31.5 C308.5 -21.5 285.7 -13.6 271.0 -18.9 C256.3 -24.1 245.7 -42.5 243.0 -63.0 C240.3 -83.5 246.2 -106.8 255.0 -142.0 C263.8 -177.2 292.3 -257.2 296.0 -274.0 C299.7 -290.8 297.0 -264.5 277.0 -243.0 C257.0 -221.5 210.6 -176.1 176.0 -145.0 C141.4 -114.0 101.8 -77.7 69.3 -56.7 C36.8 -35.7 3.2 -17.3 -18.9 -18.9 C-41.0 -20.5 -56.7 -43.6 -63.0 -66.1 C-69.3 -88.6 -73.0 -121.5 -56.7 -154.0 C-40.4 -186.5 0.5 -231.5 34.6 -261.0 C68.7 -290.5 115.4 -315.2 148.0 -331.0 C180.6 -346.8 202.7 -351.8 230.0 -356.0 C257.3 -360.2 296.3 -358.2 312.0 -356.0 C327.7 -353.8 322.0 -345.2 324.0 -343.0","parola":0},{"x":1165,"d":"M-31.5 -183 C-18.4 -195.0 29.4 -232.0 47.2 -255.0 C65.0 -278.0 89.2 -358.8 75.6 -321.0 C62.0 -283.2 -28.3 -64.6 -34.6 -28.4 C-40.9 7.8 4.2 -66.7 37.8 -104.0 C71.4 -141.3 134.5 -217.8 167.0 -252.0 C199.5 -286.2 214.2 -294.8 233.0 -309.0 C251.8 -323.2 268.5 -331.8 280.0 -337.0 C291.5 -342.2 297.2 -344.2 302.0 -340.0 C306.8 -335.8 310.0 -323.0 309.0 -312.0 C308.0 -301.0 312.8 -308.2 296.0 -274.0 C279.2 -239.8 204.3 -120.2 208.0 -107.0 C211.7 -93.8 285.5 -169.3 318.0 -195.0 C350.5 -220.7 374.2 -244.7 403.0 -261.0 C431.8 -277.3 483.7 -298.2 491.0 -293.0 C498.3 -287.8 462.2 -263.1 447.0 -230.0 C431.8 -196.9 405.7 -126.5 400.0 -94.5 C394.3 -62.5 401.0 -50.4 413.0 -37.8 C425.0 -25.2 447.3 -13.6 472.0 -18.9 C496.7 -24.1 530.5 -42.0 561.0 -69.3 C591.5 -96.6 639.3 -164.1 655.0 -183.0","parola":0},{"x":1852,"d":"M66.1 -170 C79.8 -176.8 122.8 -197.8 148.0 -211.0 C173.2 -224.2 199.7 -233.2 217.0 -249.0 C234.3 -264.8 248.3 -289.2 252.0 -306.0 C255.7 -322.8 251.0 -341.7 239.0 -350.0 C227.0 -358.3 209.3 -366.5 180.0 -356.0 C150.7 -345.5 90.4 -304.3 63.0 -287.0 C35.6 -269.7 32.1 -267.8 15.8 -252.0 C-0.5 -236.2 -21.0 -210.8 -34.6 -192.0 C-48.3 -173.2 -59.8 -156.3 -66.1 -139.0 C-72.4 -121.7 -75.0 -104.0 -72.4 -88.2 C-69.8 -72.4 -67.7 -57.2 -50.4 -44.1 C-33.1 -31.0 -5.2 -9.4 31.5 -9.4 C68.2 -9.4 139.6 -32.0 170.0 -44.1 C200.4 -56.2 196.2 -66.8 214.0 -81.9 C231.8 -97.1 260.2 -118.2 277.0 -135.0 C293.8 -151.8 308.7 -175.0 315.0 -183.0","parola":0},{"x":2198,"d":"M-25.2 -176 C-5.8 -190.8 47.4 -223.0 91.4 -265.0 C135.4 -307.0 196.6 -374.0 239.0 -428.0 C281.4 -482.0 320.2 -550.0 346.0 -589.0 C371.8 -628.0 388.2 -642.0 394.0 -662.0 C399.8 -682.0 394.7 -699.7 381.0 -709.0 C367.3 -718.3 335.0 -723.8 312.0 -718.0 C289.0 -712.2 270.3 -705.0 243.0 -674.0 C215.7 -643.0 181.7 -587.7 148.0 -532.0 C114.3 -476.3 70.4 -395.7 41.0 -340.0 C11.6 -284.3 -13.2 -240.5 -28.4 -198.0 C-43.6 -155.5 -51.5 -113.9 -50.4 -85.1 C-49.3 -56.3 -37.8 -36.2 -22.0 -25.2 C-6.3 -14.2 20.4 -14.2 44.1 -18.9 C67.8 -23.6 94.8 -34.8 120.0 -53.6 C145.2 -72.5 176.7 -110.4 195.0 -132.0 C213.3 -153.6 224.2 -174.5 230.0 -183.0","parola":0},{"x":2459,"d":"M-25.2 -176 C-5.8 -190.8 47.4 -223.0 91.4 -265.0 C135.4 -307.0 196.6 -374.0 239.0 -428.0 C281.4 -482.0 320.2 -550.0 346.0 -589.0 C371.8 -628.0 388.2 -642.0 394.0 -662.0 C399.8 -682.0 394.7 -699.7 381.0 -709.0 C367.3 -718.3 335.0 -723.8 312.0 -718.0 C289.0 -712.2 270.3 -705.0 243.0 -674.0 C215.7 -643.0 181.7 -587.7 148.0 -532.0 C114.3 -476.3 70.4 -395.7 41.0 -340.0 C11.6 -284.3 -13.2 -240.5 -28.4 -198.0 C-43.6 -155.5 -51.5 -113.9 -50.4 -85.1 C-49.3 -56.3 -37.8 -36.2 -22.0 -25.2 C-6.3 -14.2 20.4 -14.2 44.1 -18.9 C67.8 -23.6 94.8 -34.8 120.0 -53.6 C145.2 -72.5 176.7 -110.4 195.0 -132.0 C213.3 -153.6 224.2 -174.5 230.0 -183.0","parola":0},{"x":2720,"d":"M-31.5 -183 C-20.0 -191.8 22.6 -211.8 37.8 -236.0 C53.0 -260.2 72.5 -353.1 59.9 -328.0 C47.3 -302.9 -24.7 -136.1 -37.8 -85.1 C-50.9 -34.1 -34.1 -35.1 -18.9 -22.0 C-3.7 -8.9 28.3 1.6 53.5 -6.3 C78.7 -14.2 110.4 -48.8 132.0 -69.3 C153.6 -89.8 168.8 -110.0 183.0 -129.0 C197.2 -147.9 211.3 -174.0 217.0 -183.0","parola":0},{"x":2720,"d":"M123 -476 L94.5 -438","parola":0},{"x":2969,"d":"M148 -328 C130.2 -277.5 35.2 -48.9 41.0 -25.2 C46.8 -1.5 144.7 -143.5 183.0 -186.0 C221.3 -228.5 245.8 -258.0 271.0 -280.0 C296.2 -302.0 315.7 -308.5 334.0 -318.0 C352.3 -327.5 371.0 -338.0 381.0 -337.0 C391.0 -336.0 402.3 -335.7 394.0 -312.0 C385.7 -288.3 348.3 -230.2 331.0 -195.0 C313.7 -159.8 296.3 -125.6 290.0 -101.0 C283.7 -76.4 286.7 -61.4 293.0 -47.2 C299.3 -33.0 312.3 -19.5 328.0 -15.8 C343.7 -12.1 366.7 -16.3 387.0 -25.2 C407.3 -34.1 429.0 -51.5 450.0 -69.3 C471.0 -87.1 496.7 -113.0 513.0 -132.0 C529.3 -150.9 542.2 -174.5 548.0 -183.0","parola":0},{"x":3549,"d":"M195 -337 C186.2 -341.7 163.5 -368.7 142.0 -365.0 C120.5 -361.3 90.8 -337.0 66.1 -315.0 C41.4 -293.0 11.5 -258.7 -6.3 -233.0 C-24.1 -207.3 -32.5 -187.2 -40.9 -161.0 C-49.3 -134.8 -65.6 -100.9 -56.7 -75.6 C-47.8 -50.3 -13.7 -15.2 12.6 -9.4 C38.9 -3.7 72.6 -24.1 101.0 -40.9 C129.4 -57.7 161.5 -82.2 183.0 -110.0 C204.5 -137.8 220.7 -185.3 230.0 -208.0 C239.3 -230.7 237.5 -233.3 239.0 -246.0 C240.5 -258.7 242.2 -277.7 239.0 -284.0 C235.8 -290.3 223.2 -284.0 220.0 -284.0","parola":0},{"x":3549,"d":"M167 -158 C169.7 -148.5 175.2 -115.3 183.0 -101.0 C190.8 -86.7 202.0 -76.6 214.0 -72.4 C226.0 -68.2 241.3 -69.3 255.0 -75.6 C268.7 -81.9 278.7 -92.1 296.0 -110.0 C313.3 -127.9 348.5 -170.8 359.0 -183.0","parola":0},{"x":4318,"d":"M-230 37.8 C-226.8 46.7 -223.7 76.7 -211.0 91.4 C-198.3 106.1 -178.2 123.4 -154.0 126.0 C-129.8 128.6 -98.1 122.2 -66.1 107.0 C-34.1 91.8 5.3 70.3 37.8 34.6 C70.3 -1.1 99.6 -56.1 129.0 -107.0 C158.4 -157.9 189.8 -216.8 214.0 -271.0 C238.2 -325.2 256.2 -383.7 274.0 -432.0 C291.8 -480.3 308.3 -523.3 321.0 -561.0 C333.7 -598.7 343.7 -696.8 350.0 -658.0 C356.3 -619.2 353.8 -406.2 359.0 -328.0 C364.2 -249.8 366.3 -237.9 381.0 -189.0 C395.7 -140.1 426.0 -69.3 447.0 -34.6 C468.0 0.0 486.0 7.4 507.0 18.9 C528.0 30.4 550.3 37.8 573.0 34.6 C595.7 31.5 616.7 27.3 643.0 0.0 C669.3 -27.3 706.8 -83.3 731.0 -129.0 C755.2 -174.7 772.3 -216.8 788.0 -274.0 C803.7 -331.2 817.7 -419.5 825.0 -472.0 C832.3 -524.5 833.0 -560.0 832.0 -589.0 C831.0 -618.0 824.8 -626.0 819.0 -646.0 C813.2 -666.0 792.8 -709.5 797.0 -709.0 C801.2 -708.5 831.3 -660.3 844.0 -643.0 C856.7 -625.7 864.0 -614.5 873.0 -605.0 C882.0 -595.5 889.2 -591.8 898.0 -586.0 C906.8 -580.2 921.3 -572.7 926.0 -570.0","parola":1},{"x":4318,"d":"M158 -513 C160.0 -513.7 153.3 -509.5 170.0 -517.0 C186.7 -524.5 237.5 -545.0 258.0 -558.0 C278.5 -571.0 281.3 -578.3 293.0 -595.0 C304.7 -611.7 322.2 -647.5 328.0 -658.0","parola":0},{"x":4318,"d":"M158 -513 C160.0 -513.7 153.3 -509.5 170.0 -517.0 C186.7 -524.5 237.5 -545.0 258.0 -558.0 C278.5 -571.0 281.3 -578.3 293.0 -595.0 C304.7 -611.7 322.2 -647.5 328.0 -658.0","parola":0},{"x":5250,"d":"M-31.5 -183 C-20.0 -191.8 22.6 -211.8 37.8 -236.0 C53.0 -260.2 72.5 -353.1 59.9 -328.0 C47.3 -302.9 -24.7 -136.1 -37.8 -85.1 C-50.9 -34.1 -34.1 -35.1 -18.9 -22.0 C-3.7 -8.9 28.3 1.6 53.5 -6.3 C78.7 -14.2 110.4 -48.8 132.0 -69.3 C153.6 -89.8 168.8 -110.0 183.0 -129.0 C197.2 -147.9 211.3 -174.0 217.0 -183.0","parola":0},{"x":5250,"d":"M123 -476 L94.5 -438","parola":0},{"x":5499,"d":"M-31.5 -183 C-16.8 -198.2 39.4 -252.5 56.7 -274.0 C74.0 -295.5 70.4 -301.5 72.5 -312.0 C74.6 -322.5 75.6 -329.7 69.3 -337.0 C63.0 -344.3 46.1 -352.8 34.6 -356.0 C23.1 -359.2 5.8 -356.0 0.0 -356.0","parola":0},{"x":5499,"d":"M41 -334 C38.9 -306.7 35.2 -211.5 28.4 -170.0 C21.6 -128.5 4.7 -111.9 0.0 -85.1 C-4.7 -58.3 -21.0 7.4 0.0 -9.4 C21.0 -26.3 88.7 -137.7 126.0 -186.0 C163.3 -234.3 192.0 -266.5 224.0 -299.0 C256.0 -331.5 288.2 -358.8 318.0 -381.0 C347.8 -403.2 381.5 -425.7 403.0 -432.0 C424.5 -438.3 439.7 -421.2 447.0 -419.0","parola":0},{"x":5820,"d":"M66.1 -170 C79.8 -176.8 122.8 -197.8 148.0 -211.0 C173.2 -224.2 199.7 -233.2 217.0 -249.0 C234.3 -264.8 248.3 -289.2 252.0 -306.0 C255.7 -322.8 251.0 -341.7 239.0 -350.0 C227.0 -358.3 209.3 -366.5 180.0 -356.0 C150.7 -345.5 90.4 -304.3 63.0 -287.0 C35.6 -269.7 32.1 -267.8 15.8 -252.0 C-0.5 -236.2 -21.0 -210.8 -34.6 -192.0 C-48.3 -173.2 -59.8 -156.3 -66.1 -139.0 C-72.4 -121.7 -75.0 -104.0 -72.4 -88.2 C-69.8 -72.4 -67.7 -57.2 -50.4 -44.1 C-33.1 -31.0 -5.2 -9.4 31.5 -9.4 C68.2 -9.4 139.6 -32.0 170.0 -44.1 C200.4 -56.2 196.2 -66.8 214.0 -81.9 C231.8 -97.1 260.2 -118.2 277.0 -135.0 C293.8 -151.8 308.7 -175.0 315.0 -183.0","parola":0},{"x":6166,"d":"M-31.5 -183 C-24.7 -188.7 -1.6 -204.0 9.4 -217.0 C20.5 -230.0 25.2 -242.5 34.6 -261.0 C44.0 -279.5 52.4 -305.8 66.1 -328.0 C79.8 -350.2 86.5 -374.2 117.0 -394.0 C147.5 -413.8 219.7 -437.0 249.0 -447.0 C278.3 -457.0 277.3 -454.5 293.0 -454.0 C308.7 -453.5 333.5 -450.8 343.0 -444.0 C352.5 -437.2 350.0 -423.5 350.0 -413.0 C350.0 -402.5 346.7 -389.0 343.0 -381.0 C339.3 -373.0 330.5 -367.7 328.0 -365.0","parola":0},{"x":6166,"d":"M53.5 -274 C56.7 -267.2 54.6 -248.2 72.5 -233.0 C90.4 -217.8 140.1 -199.3 161.0 -183.0 C181.9 -166.7 192.3 -150.8 198.0 -135.0 C203.7 -119.2 202.8 -104.9 195.0 -88.2 C187.2 -71.5 170.4 -50.4 151.0 -34.6 C131.6 -18.9 98.7 -4.2 78.8 6.3 C58.9 16.8 48.8 24.2 31.5 28.4 C14.2 32.6 -14.2 33.1 -25.2 31.5 C-36.2 29.9 -33.0 26.8 -34.6 18.9 C-36.2 11.0 -37.7 -6.9 -34.6 -15.8 C-31.5 -24.7 -18.9 -31.5 -15.8 -34.6","parola":0}]};
  const NICCHIE = [
    // fuoco = il soggetto della camera, in frazioni dell'immagine (resta fuori dalla scheda)
    { x: 163, y: 722, w: 104, h: 140, gx: 163, gy: 815, gesso: '2023', vino: 0, camera: 'c-13-camera-grignolino.jpg', film: 'c-13-camera-grignolino.mp4', suono: 'c-13-tunnel-suono.mp3', musica: 'c-13-camera-musica.mp3', fuoco: [0.45, 0.53], fuocoFine: [0.4, 0.7], tunnel: 'c-13-tunnel.mp4', tunnelMs: 4600, senzaBuio: true, sovraFilm: 100, intero: true, collo: 0.583 },   // 30/11 pomeriggio, come il Barbera: l'etichetta RAMELLINO la fa GPT sulla foto (immagini/16c), la bottiglia di GPT incollata nel tunnel dai fotogrammi 52 in poi (seguita all'indietro dall'ultimo fotogramma, guadagno di luce per il buio d'ingresso), lo zoom di 5 s dall'ultimo fotogramma del tunnel (filmati/28, 1 → 1,6 verso la bottiglia, fondo all'84,5%, collo al 58,3%)   // 28/11: filmato di Midjourney in HD (720 × 1280, 5,2 s; la camera gira verso la porta sulla vigna, Franco: «Una bottiglia vista un po' più da lontano non fa niente»), etichetta nostra seguita con segui-etichetta.js (riquadro 313,1244,59,80 nella foto 1x, --grado=5); fuocoFine misurato: l'etichetta scende da 0,77 a 0,86 dell'altezza   // 27/11 sera: tunnel di materia, dentro le doghe di una botte (Kling; la camera si muove fino all'ultimo fotogramma), niente tinta. Kling bucava la porta in fondo invece di aprirla: tolti i fotogrammi 50-59 dell'originale (filmati/11-…), buio rapido sulla giunta (Franco: «forse lì basta fare una transizione»)   // 27/11: il torchio con l'uva appena portata dentro e la porta sulla vigna (Midjourney fotografico, affinata da GPT, scelta da Franco: «Prendiamo questa»); etichetta disegnata in codice
    { x: 312, y: 726, w: 114, h: 140, gx: 312, gy: 815, gesso: '2022', vino: 1, camera: 'c-14-camera-freisa.jpg', film: 'c-14-camera-freisa.mp4', suono: 'c-14-tunnel-suono.mp3', musica: 'c-14-camera-musica.mp3', fuoco: [0.4, 0.55], fuocoFine: [0.4, 0.62], tunnel: 'c-14-tunnel.mp4', tunnelMs: 3600, intero: true, collo: 0.266 },   // 30/11 sera (Franco: la 2022 «immagine e scheda troppo in alto»; «ChatGPT uno zoom… senza storpiare le scritte»): come il Barbera, lo zoom sulla foto con l'etichetta di GPT (immagini/15c, filmati/30), da 1,2 a 1,38 con il fondo della bottiglia fermo all'84,5%: il calice non si muove più, la bottiglia resta intera   // 27/11 sera: tunnel di materia nella marna bianca, rifatto (Kling, filmati/13-…; immagine d'inizio 23c con il tunnel che finisce sull'arco della stanza), niente tinta. Franco: «Rallenta e togli quella spuma senza senso» (il vino che sale e trabocca): tenuti i primi 53 fotogrammi, prima che il vino si muova, rallentati 1,6 volte con fotogrammi inventati (minterpolate) = 3,4 s; poi il filmato della stanza dentro il buio rapido   // 26/11: la bocciofila sotto l'arco, Midjourney per l'idea e GPT per la pulizia, scelta da Franco («mi convinceva di più»)
    { x: 482, y: 735, w: 134, h: 122, gx: 482, gy: 815, gesso: '2021', vino: 2, camera: 'c-15-camera-barbera.jpg', film: 'c-15-camera-barbera.mp4', suono: 'c-15-tunnel-suono.mp3', musica: 'c-15-camera-musica.mp3', fuoco: [0.5, 0.58], fuocoFine: [0.5, 0.655], tunnel: 'c-15-tunnel.mp4', tunnelMs: 6700, senzaBuio: true, sovraFilm: 100, intero: true, collo: 0.46 },   // 30/11: il tunnel rifatto da Franco con Kling 4.0 (su ElevenLabs) e la bottiglia di GPT come ultimo fotogramma (7 s, si posa a 6,3 s),   // 28/11: tunnel di materia nell'argilla (Kling, filmati/14-…; immagine d'inizio 24 di Midjourney), niente tinta; esce un attimo sul campo e rientra da un arco di mattoni: Franco: «Non è un difetto, fa il giro dell'angolo. È bello, teniamolo così»   // 27/11: la porta sul filare appena piantato, i rametti con le punte rosse (Midjourney fotografico, scelta da Franco); etichetta in codice, seguita sul filmato (strumenti/bottiglia-ferma/segui-camera-che-avanza.js)
    { x: 642, y: 728, w: 116, h: 136, gx: 642, gy: 815, gesso: '2020', vino: 3, camera: 'c-16-camera-due-nicchie.jpg', film: 'c-16-camera-due-nicchie.mp4', suono: 'c-16-tunnel-suono.mp3', musica: 'c-16-camera-musica.mp3', fuoco: [0.5, 0.55], fuocoFine: [0.5, 0.565], tunnel: 'c-16-tunnel.mp4', tunnelMs: 4300, senzaBuio: true, sovraFilm: 100, intero: true, collo: 0.249 },   // 30/11 sera (Franco: la 2020 «immagine e scheda troppo in alto e fascia nera in basso»): come il Grignolino, etichetta di GPT (immagini/20c) incollata nel tunnel dai fotogrammi 55 in poi (seguita all'indietro, comparsa in 5 fotogrammi), zoom da 1 a 1,18 dall'ultimo fotogramma del tunnel (filmati/31), fondo della bottiglia all'79,5%, collo al 24,9%   // tunnel di materia (Franco, 27/11: «invece dei colori»): scavato nella pietra degli infernot, niente tinta   // 27/11: la botte grande con la spina e la botte piccola con il calice (GPT, scelta da Franco); filmato di Midjourney in HD, etichetta in codice seguita con strumenti/bottiglia-ferma/segui-etichetta.js
    // la Visita (28/11): in fondo c'è il filmato con la voce di Nives e la musica (filmati/21-visita-voce-musica.mp4, versione leggera); camera = il suo primo fotogramma
    { x: 795, y: 720, w: 100, h: 140, gx: 795, gy: 815, gesso: 'Visita', tipo: 'visita', camera: 'c-17-visita-primo.jpg', filmVisita: 'c-17-visita.mp4' },
    // il 1893 è la nicchia con la bottiglia sola, in basso al centro (dov'era il tavolo): il gesso sta sotto, sul bordo di pietra
    // 28/11: prima della bottiglia il bicchiere dei due vini (filmati/23b-bicchiere-senza-date.mp4, versione leggera; primo = il suo primo fotogramma)
    { x: 478, y: 903, w: 146, h: 134, gx: 478, gy: 1014, gesso: '1893', tipo: 'storia', camera: 'c-09-bottiglia-etichetta.jpg', intera: true, bicchiere: 'c-18-bicchiere-musica.mp4', primo: 'c-18-bicchiere-primo.jpg' }
  ];
  NICCHIE.forEach(n => ['film', 'tunnel', 'filmVisita', 'bicchiere', 'suono', 'musica'].forEach(k => { if (n[k]) n[k] = qui(n[k]); }));   // i filmati, con il loro indirizzo intero
  const euro = n => n.toLocaleString('it-IT') + ' €';

  const scena = document.querySelector('.st-scena'), palco = scena.querySelector('.st-palco'), sala = palco.querySelector('.sala'), ctx = sala.getContext('2d');
  const strato = palco.querySelector('.nicchie'), scorri = palco.querySelector('.scorri'), invito = palco.querySelector('.invito');
  const viaggio = document.querySelector('.viaggio'), colonna = viaggio.querySelector('.colonna'), tunnel = viaggio.querySelector('.tunnel'), tctx = tunnel.getContext('2d');
  const torna = viaggio.querySelector('.torna'), carta = viaggio.querySelector('.carta');
  invito.textContent = (TOCCO ? 'Tocca' : 'Apri') + ' una nicchia: i vini, la visita (con voce), il 1893';   // giudice, 24/11: l'invito deve dire che cosa c'è dentro

  const carica = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = qui(src); });
  let stanza, ultimo, giroImg, pano;
  const camere = {};

  // la cover con un punto da tenere in vista (fy): di traverso si guarda la fascia delle nicchie e la tavola
  const trasforma = (W, H, iw, ih, fy) => { const sc = Math.max(W / iw, H / ih); return { sc, ox: (W - iw * sc) / 2, oy: Math.min(0, Math.max(H - ih * sc, H / 2 - fy * sc)) }; };
  const fuoco = (W, H) => W > H ? 800 : IH / 2;      // di traverso un po' più in basso: il gesso «1893» stava a 8 px dal fondo (Codex, 24/11)

  function preparaPano() {
    // la foto del giro (dopo la fine c'è già un margine uguale all'inizio, così il giro si chiude senza giunta). Nessuna sfumatura nel buio, né in alto
    // né in basso: curvata dal cilindro, al centro dello schermo faceva una mezzaluna scura sulla volta e un «buco enorme al centro del pavimento» (Franco, 24/11)
    pano = giroImg;
  }

  // IL GIRO: ogni colonna dello schermo guarda un punto del cilindro su cui è srotolata la foto del giro; a yaw = 0 e a yaw = 2π si vede la stanza A com'è
  function disegnaFascia(c, W, H, T, yaw) {
    // le strisce si contano in pixel veri dello schermo, larghe 4 e una accanto all'altra senza sovrapporsi: dove la foto sfuma, la trasparenza
    // non si somma due volte (giudice, 24/11: righine verticali nella volta e nel pavimento)
    const SD = 4, Wd = c.canvas.width, PH = pano.height;
    const ango = x => Math.atan(((x - T.ox) / T.sc - GCX) / GF);           // l'angolo con cui la camera guarda la colonna x dello schermo
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    for (let xd = 0; xd < Wd; xd += SD) {
      // il giro avanza di GC esatti (Codex, 24/11: con yaw * GF si chiudeva mezzo pixel più in là)
      const x = xd / DPR, x2 = (xd + SD) / DPR, a = GUC + yaw * GC / (2 * Math.PI) + ango(x) * GF, du = (ango(x2) - ango(x)) * GF, u = ((a % GC) + GC) % GC;
      const ic = 1 / Math.cos(ango((x + x2) / 2));                            // lontano dal centro il cilindro si vede più alto (come nella foto A)
      c.drawImage(pano, u, 0, Math.max(0.5, du), PH, xd, (T.oy + GHOR * (1 - ic) * T.sc) * DPR, SD, PH * ic * T.sc * DPR);
    }
    c.restore();
  }

  // LA PENOMBRA: buio ai bordi e in basso, un poco di luce calda dall'alto (la lampadina della storia), poi la luce generale
  function penombra(c, W, H, T, luce) {
    bicchiereDiLuce(c, T);                               // il bicchiere di luce, sotto la penombra (che lo spegne con la stanza)
    const yh = T.oy + ORIZZ * T.sc;
    const r = c.createRadialGradient(W / 2, yh - H * 0.14, H * 0.06, W / 2, yh - H * 0.08, Math.max(W, H) * 0.66);   // il buio pesa sul pavimento, non sulla volta
    r.addColorStop(0, 'rgba(11,8,6,0)'); r.addColorStop(0.6, 'rgba(11,8,6,0.06)'); r.addColorStop(1, 'rgba(11,8,6,0.4)');
    c.fillStyle = r; c.fillRect(0, 0, W, H);
    // il pavimento in penombra subito sotto le nicchie (24/11: copre lo scalino, che nel giro di Kling si stringeva)
    const p0 = T.oy + PAVIMENTO[0] * T.sc, p1 = T.oy + PAVIMENTO[1] * T.sc;
    const pv = c.createLinearGradient(0, p0, 0, p1);
    pv.addColorStop(0, 'rgba(11,8,6,0)'); pv.addColorStop(1, 'rgba(11,8,6,0.22)');   // appena: nel giro sulla foto lunga lo scalino è fermo, non serve più coprirlo
    c.fillStyle = pv; c.fillRect(0, p0, W, H - p0);
    c.globalCompositeOperation = 'screen';
    const l = c.createRadialGradient(W / 2, yh - H * 0.32, 0, W / 2, yh - H * 0.32, H * 0.56);   // la lampadina illumina la volta, ambra
    l.addColorStop(0, `rgba(255,178,92,${(0.1 * luce).toFixed(3)})`); l.addColorStop(0.6, `rgba(255,170,84,${(0.04 * luce).toFixed(3)})`); l.addColorStop(1, 'rgba(255,170,84,0)');   // la volta è già ambrata nell'immagine di GPT: qui solo un respiro
    c.fillStyle = l; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
    if (luce < 1) { c.fillStyle = `rgba(11,8,6,${(1 - luce).toFixed(3)})`; c.fillRect(0, 0, W, H); }
  }

  // LA LUCE DENTRO UNA NICCHIA (27/11, Franco: «quella luce bianchina all'interno delle nicchie non mi convince» → «Facciamola con GPT allora»):
  // non più un alone dipinto sopra, ma la luce vera della stanza di ChatGPT con le nicchie accese. stanza.jpg è la stessa foto con le nicchie spente;
  // luce-<gesso>.png è la parte accesa di ogni nicchia, con i bordi morbidi (le fa luci-nicchie.js). Si posa sopra la spenta con l'opacità della luce.
  const luci = {};
  // (29/11: le luci e le foto delle camere si scaricano quando la stanza si avvicina, non all'apertura della pagina: vedi caricaNicchie)
  const caricaLuci = () => NICCHIE.forEach(n => {
    if (n.suono) { const a = new Audio(); a.preload = 'auto'; a.src = n.suono; } if (n.musica) { const a = new Audio(); a.preload = 'auto'; a.src = n.musica; } const im = new Image(); im.decoding = 'async'; im.src = qui('luce-' + n.gesso + '.png'); im.onload = () => { luci[n.gesso] = im; sporco = true; }; });
  function luceNicchia(c, T, n, g) {
    const im = luci[n.gesso]; if (!im || g <= 0.002) return;
    c.globalAlpha = Math.min(1, g);
    c.drawImage(im, T.ox + Math.round(n.x - n.w / 2 - 14) * T.sc, T.oy + Math.round(n.y - n.h / 2 - 14) * T.sc, im.width * T.sc, im.height * T.sc);
    c.globalAlpha = 1;
  }

  // la stanza intera, ferma, in penombra, con le nicchie accese (serve al palco e all'inizio del viaggio)
  function stanzaFerma(c, W, H, T, luci, alfa = 1) {
    c.globalAlpha = alfa; c.drawImage(stanza, T.ox, T.oy, IW * T.sc, IH * T.sc); c.globalAlpha = 1;
  }

  // IL BICCHIERE DI LUCE (29/11/2026). L'idea è di Franco, sulla stanza che gira: «nella camera in basso c'è una specie di semicerchio di luce in alto
  // (soffitto circolare) e un semicerchio dove c'è il pavimento… si deforma. L'effetto è un po' disturbante. Come prima modifica pensavo di fare contenere
  // il semicerchio di luce in alto entro il fondo della coppa di un bicchiere di vino e il semicerchio in basso nel piede del bicchiere. Lo stelo tra coppa
  // e piede diventa una colonnina al centro della camera. Questo per dare un senso di simmetria o armonia maggiore». Scelta la variante «fatto di luce»
  // («Si, la 2 va bene»): la coppa è la luce sulla volta, lo stelo un raggio, il piede la pozza di luce sul pavimento; trasparente, non copre le nicchie.
  // 1) VOLTA E PAVIMENTO FERMI: nel giro girano solo i muri con le nicchie (fra BANDA[1] e BANDA[2]); sopra e sotto resta la foto del giro a yaw 0.
  //    Erano loro a cambiare forma girando: la foto lunga viene da tre inquadrature di Kling con la volta a tre altezze diverse.
  // 2) IL BICCHIERE: fermo e simmetrico, in pixel della foto A (si posa con T, come la stanza). Fuori dalla coppa e dal piede la volta e il pavimento
  //    scuriscono (la luce sta DENTRO il bicchiere); dentro, una luce calda più piena in basso nella coppa, come il vino. Disegnato piccolo e ingrandito:
  //    così i bordi sono morbidi su ogni telefono (il filtro blur della tela non c'è dappertutto). ?bicchiere=0 lo spegne (per confrontare).
  const BIC_SI = Q.get('bicchiere') !== '0';
  const BANDA = [575, 640, 1012, 1070];                                   // fisso sopra 575, gira fra 640 e 1012, fisso sotto 1070 (righe della foto A)
  const BIC = { cx: 472, larga: 300, fondo: 468, stelo: 7, piede: { y: 1112, rx: 236, ry: 36 } };
  let fermi = null, bicScuro = null, bicLuce = null, bicT = null, bicAlfa = 1;   // bicAlfa: nel viaggio il bicchiere sfuma mentre la camera entra nella nicchia
  function coppa(p, X, Y) {                                               // la coppa: fianchi quasi dritti in alto, che si chiudono in un fondo tondo
    const { cx, larga, fondo } = BIC;
    p.moveTo(X(cx - larga), Y(-120));
    p.bezierCurveTo(X(cx - larga), Y(fondo - 150), X(cx - larga * 0.52), Y(fondo), X(cx), Y(fondo));
    p.bezierCurveTo(X(cx + larga * 0.52), Y(fondo), X(cx + larga), Y(fondo - 150), X(cx + larga), Y(-120));
    p.closePath();
  }
  function piede(p, X, Y, sc, k = 1) { const f = BIC.piede; p.ellipse(X(BIC.cx), Y(f.y), f.rx * sc * k, f.ry * sc * k, 0, 0, Math.PI * 2); }
  function preparaLuceBicchiere() {
    if (!pano || !T || !vicina) return;                  // le tele si preparano quando la stanza si avvicina (29/11, Codex: 15 MB già all'avvio)
    // 1) volta e pavimento fermi: il giro a yaw 0, solo sopra e sotto la fascia delle nicchie (con meno movimento il giro non c'è: non servono)
    if (!POCO) {
    fermi = fermi || document.createElement('canvas'); fermi.width = sala.width; fermi.height = sala.height;
    const f = fermi.getContext('2d'); f.setTransform(DPR, 0, 0, DPR, 0, 0); f.clearRect(0, 0, W, H);
    disegnaFascia(f, W, H, T, 0);
    const y0 = T.oy + BANDA[0] * T.sc, y3 = T.oy + BANDA[3] * T.sc, q = v => (v - BANDA[0]) / (BANDA[3] - BANDA[0]);
    const m = f.createLinearGradient(0, y0, 0, y3);
    m.addColorStop(0, '#000'); m.addColorStop(q(BANDA[1]), 'rgba(0,0,0,0)'); m.addColorStop(q(BANDA[2]), 'rgba(0,0,0,0)'); m.addColorStop(1, '#000');
    f.globalCompositeOperation = 'destination-in'; f.fillStyle = m; f.fillRect(0, 0, W, H); f.globalCompositeOperation = 'source-over';
    }
    if (!BIC_SI) { bicScuro = bicLuce = null; return; }
    // 2) il bicchiere, disegnato a un quinto e ingrandito (bordi morbidi)
    const S = 5, w = Math.ceil(W / S), h = Math.ceil(H / S), sc = T.sc / S;
    const X = v => (T.ox + v * T.sc) / S, Y = v => (T.oy + v * T.sc) / S;
    const piccola = (k = 1) => { const cv = document.createElement('canvas'); cv.width = Math.ceil(w / k); cv.height = Math.ceil(h / k); return cv; };
    const grande = (src, cv) => { cv = cv || document.createElement('canvas'); cv.width = sala.width; cv.height = sala.height; const g = cv.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, cv.width, cv.height); return cv; };
    // il buio fuori: forte negli angoli della volta, niente sulle nicchie, un poco sul pavimento; la coppa e il piede lo bucano
    const sv = piccola(2), s = sv.getContext('2d'); s.scale(0.5, 0.5);   // il buio a un decimo: il bordo della coppa sfuma come luce, non come una sagoma
    const gs = s.createLinearGradient(0, Y(0), 0, Y(IH));
    const r = v => v / IH;
    gs.addColorStop(0, 'rgba(11,8,6,0.62)'); gs.addColorStop(r(BANDA[0] - 60), 'rgba(11,8,6,0.5)'); gs.addColorStop(r(BANDA[1]), 'rgba(11,8,6,0)');
    gs.addColorStop(r(BANDA[2]), 'rgba(11,8,6,0)'); gs.addColorStop(r(BANDA[3] + 30), 'rgba(11,8,6,0.4)'); gs.addColorStop(1, 'rgba(11,8,6,0.5)');
    s.fillStyle = gs; s.fillRect(0, 0, w, h);
    s.globalCompositeOperation = 'destination-out';
    const pc = new Path2D(); coppa(pc, X, Y); s.fillStyle = '#000'; s.fill(pc);
    const pp = new Path2D(); piede(pp, X, Y, sc, 1.08); s.fill(pp);
    bicScuro = grande(sv, bicScuro);
    // la luce dentro: la coppa più piena in basso (il vino di luce), lo stelo sottile con un alone, il piede che sfuma verso il bordo
    const lv = piccola(), l = lv.getContext('2d');
    const gc = l.createLinearGradient(0, Y(-120), 0, Y(BIC.fondo));
    gc.addColorStop(0, 'rgba(255,178,108,0)'); gc.addColorStop(0.55, 'rgba(255,178,108,0.04)'); gc.addColorStop(0.86, 'rgba(255,184,116,0.1)'); gc.addColorStop(1, 'rgba(255,190,124,0.15)');
    l.fillStyle = gc; l.fill(pc);
    const st = (largo, a) => { l.strokeStyle = `rgba(255,198,136,${a})`; l.lineWidth = Math.max(1, largo * sc); l.lineCap = 'round';
      l.beginPath(); l.moveTo(X(BIC.cx), Y(BIC.fondo - 6)); l.lineTo(X(BIC.cx), Y(BIC.piede.y)); l.stroke(); };
    st(60, 0.05); st(26, 0.1); st(BIC.stelo * 2, 0.24);
    const gp = l.createRadialGradient(X(BIC.cx), Y(BIC.piede.y), 0, X(BIC.cx), Y(BIC.piede.y), BIC.piede.rx * sc);
    gp.addColorStop(0, 'rgba(255,192,124,0.24)'); gp.addColorStop(0.7, 'rgba(255,186,116,0.13)'); gp.addColorStop(1, 'rgba(255,186,112,0.05)');
    l.save(); l.translate(X(BIC.cx), Y(BIC.piede.y)); l.scale(1, BIC.piede.ry / BIC.piede.rx); l.translate(-X(BIC.cx), -Y(BIC.piede.y));
    l.fillStyle = gp; l.beginPath(); l.arc(X(BIC.cx), Y(BIC.piede.y), BIC.piede.rx * sc, 0, Math.PI * 2); l.fill(); l.restore();
    bicLuce = grande(lv, bicLuce);
    bicT = { ox: T.ox, oy: T.oy, W, H };
  }
  // si posa sopra la stanza (anche nel viaggio, con la stanza spostata e ingrandita: Tq dice dove sta la stanza adesso)
  function bicchiereDiLuce(c, Tq) {
    if (!bicScuro || !bicT || bicAlfa <= 0.003) return;
    const dx = Tq.ox - bicT.ox, dy = Tq.oy - bicT.oy, a0 = c.globalAlpha;
    c.globalAlpha = a0 * bicAlfa;
    c.drawImage(bicScuro, dx, dy, bicT.W, bicT.H);
    c.globalCompositeOperation = 'screen'; c.drawImage(bicLuce, dx, dy, bicT.W, bicT.H); c.globalCompositeOperation = 'source-over';
    c.globalAlpha = a0;
  }

  let W = 0, H = 0, T = null, bottoni = [], gessi = [], accesa = -1;
  let vicina = false;                                     // la stanza è vicina (o in vista): la tela della sala ha la sua misura vera e si disegna
  function misura() {
    const r = palco.getBoundingClientRect(); W = r.width; H = r.height;
    if (vicina) { sala.width = Math.round(W * DPR); sala.height = Math.round(H * DPR); }
    T = trasforma(W, H, IW, IH, fuoco(W, H));
    NICCHIE.forEach((n, i) => {
      const b = bottoni[i], s = T.sc;
      // il 1893 comincia sotto il gesso della fila alta, così i bersagli non si accavallano (Codex: a 360 px «1893» prendeva 8 px di «2021»)
      const larg = Math.max(48, n.w * s * 1.15), top = T.oy + (n.y - n.h / 2) * s - 4, fondo = T.oy + n.gy * s + (n.tipo === 'storia' ? 14 : 7);
      Object.assign(b.style, { left: (T.ox + n.x * s - larg / 2) + 'px', top: top + 'px', width: larg + 'px', height: Math.max(48, fondo - top) + 'px' });
      Object.assign(gessi[i].style, { left: (T.ox + n.gx * s) + 'px', top: (T.oy + n.gy * s) + 'px' });
    });
    if (Q.get('nicchie') === '1') {
      strato.querySelectorAll('.contorno').forEach(e => e.remove());
      NICCHIE.forEach(n => { const d = document.createElement('div'); d.className = 'contorno'; Object.assign(d.style, { left: (T.ox + (n.x - n.w / 2) * T.sc) + 'px', top: (T.oy + (n.y - n.h / 2) * T.sc) + 'px', width: n.w * T.sc + 'px', height: n.h * T.sc + 'px' }); strato.appendChild(d); });
    }
    preparaLuceBicchiere();
    sporco = true;
  }

  const progresso = () => { if (P_FISSO !== null) return clamp(P_FISSO); const r = scena.getBoundingClientRect(), corsa = r.height - innerHeight; return corsa > 0 ? clamp(-r.top / corsa) : 0; };
  let pV = -1, sporco = true, stato = {};
  const gessoDi = (i, p) => liscio(F.gesso[0] + i * PASSO_GESSO, F.gesso[0] + i * PASSO_GESSO + DUR_GESSO, p);

  function disegna() {
    requestAnimationFrame(disegna);
    // nel viaggio la sala non si ridisegna; mentre il viaggio sfuma (chiudendo) sì: sotto deve esserci già la stanza (29/11: una misura durante il viaggio
    // svuota la tela, e chiudendo la Visita per 0,3 s sotto si vedeva il buio al posto della stanza)
    if (!stanza || !vicina || (viaggio.dataset.attivo && !chiudendo)) return;
    const p = progresso();
    if (Math.abs(p - pV) < 0.00005 && !sporco) return;
    pV = p; sporco = false;
    const c = ctx; c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.fillStyle = '#0b0806'; c.fillRect(0, 0, W, H);
    // meno movimento: la stanza ferma fin da subito (niente giro, niente buio per il cambio d'immagine), che affiora e accende le nicchie
    const luce = LUCE_STANZA * sale(F.affiora, p) * (POCO ? 1 : 1 - BUIO_FINE * (liscio(F.oscura[0], F.oscura[1], p) - liscio(F.riaccende[0], F.riaccende[1], p)));
    const aStanza = POCO ? 1 : liscio(F.stanza[0], F.stanza[1], p);
    const yaw = POCO ? 0 : 2 * Math.PI * liscio(F.giro[0], F.giro[1], p);
    if (luce > 0) {
      if (aStanza < 1) { disegnaFascia(c, W, H, T, yaw); if (fermi) c.drawImage(fermi, 0, 0, W, H); }   // girano solo i muri: volta e pavimento fermi
      if (aStanza > 0) stanzaFerma(c, W, H, T, null, aStanza);
      // prima le luci, poi la penombra sopra tutto: così la nicchia accesa e il muro intorno restano nella stessa luce (niente toppa più chiara)
      NICCHIE.forEach((n, i) => luceNicchia(c, T, n, aStanza * gessoDi(i, p) * (accesa === -1 || accesa === i ? 1 : 0.75)));
      penombra(c, W, H, T, luce);
    }
    // l'ultima scena del film, che si spegne (la luce della lampadina che va via) e si avvicina appena
    const aUlt = 1 - liscio(F.buio[0], F.buio[1], p);
    if (DOPO_FILM) raccordo(p, aUlt);
    if (aUlt > 0 && ultimo) {
      const T2 = trasforma(W, H, ultimo.width, ultimo.height, ultimo.height / 2), z = POCO ? 1 : 1 + 0.05 * liscio(0, F.buio[1], p);
      c.save(); c.globalAlpha = aUlt; c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2);
      c.drawImage(ultimo, T2.ox, T2.oy, ultimo.width * T2.sc, ultimo.height * T2.sc); c.restore();
    }
    const pronte = [];
    // le date sono incise: ci sono sempre quando si vede la stanza ferma (appena, nel buio), e prendono luce quando la loro nicchia si accende
    NICCHIE.forEach((n, i) => { const g = gessoDi(i, p); gessi[i].style.opacity = (aStanza * luce * (0.55 + 0.45 * g)).toFixed(3); gessi[i].style.setProperty('--g', (g * (accesa === -1 || accesa === i ? 1 : 0.6)).toFixed(3)); bottoni[i].disabled = g < 0.5; if (g >= 0.5) pronte.push(n.gesso); });
    // GLI INVITI (29/11, Codex: per quattro schermi e mezzo le nicchie si vedono ma toccarle non fa niente, e non lo dice nessuno): «Scorri» resta finché
    // la stanza è in vista e nessuna nicchia è accesa; quando si accende la prima, al suo posto «Tocca una nicchia…»
    const inVista = aUlt < 0.5 && sale(F.affiora, p) > 0.2;   // la luce di fondo, non quella del buio di raccordo: «Scorri» non si spegne nel cambio d'immagine
    scorri.style.opacity = (!DOPO_FILM && p <= 0.01) || (inVista && !pronte.length) ? 1 : 0;
    invito.hidden = !pronte.length;
    stato = { bicchiere: !!bicScuro, p: +p.toFixed(3), fase: aUlt > 0.5 ? 'ultima scena' : luce < 0.05 ? 'buio' : aStanza < 0.5 ? 'giro' : 'stanza', giro: Math.round(yaw * 180 / Math.PI), luce: +luce.toFixed(2), accese: pronte };
  }

  // DOPO IL FILM (29/11/2026; Franco, 24/11: «Le nicchie sotterranee, dopo l'ultima scena e una fase di transizione tipo fade out o altro potrebbero riaffiorare
  // gradualmente nella camera sotterranea, anche se, come dire, in penombra o altro»). Sotto la tela c'è il film vero fermo sull'ultimo fotogramma, con le
  // ultime righe («Sotto “Ramellino Giovanni, 1893” scrivesti “Ramellino Tullio, 1961”») e la polvere: la tela sale con lo scorrimento (opacità 1 - aUlt), quindi tutto
  // insieme si spegne nel buio e la stanza riaffiora. IL FERMO IMMAGINE (1/12/2026; Franco: «l'ultimo fotogramma che inquadra la bottiglia del 1893 in fondo,
  // balla un po'», poi «Non puoi fare un fermo immagine?»): qui il film si avvicinava del 5% con una scala CSS cambiata a ogni fotogramma, a scatti con lo
  // scorrimento, e la bottiglia ferma tremava. Ora resta fermo: niente transform sul palco del film (lo controlla strumenti/spia-film.js --leggi).
  let aV = -1;
  function raccordo(p, aUlt) {
    const a = +(1 - aUlt).toFixed(3);
    if (a !== aV) { sala.style.opacity = a; sala.style.visibility = a > 0 ? 'visible' : 'hidden'; aV = a; }   // nascosta finché non sale: non è un disegno vuoto, non c'è ancora
  }

  // IL VIAGGIO: la nicchia si ingrandisce, il tunnel (veloce), la camera
  // chi ha chiesto meno movimento arriva subito nella camera (revisione di Codex, 24/11)
  // (POCO è in testa, con le fasi della stanza)
  const AV = POCO ? 0 : 650, TU = POCO ? 0 : 1100, AR = POCO ? 1 : 700;   // millisecondi: avvicinarsi, il tunnel, l'arrivo
  // vFr: a che punto della stanza si era (frazione), per tornarci anche se il telefono si gira dentro la nicchia (29/11, Codex: con i pixel si finiva nel quaderno)
  // dopoChiudi: dove porta un tasto della scheda («Prenota la visita», «Ordina») invece di tornare nella stanza
  let vT0 = 0, vN = null, vPt = null, vW = 0, vH = 0, vFr = 1, chiudendo = 0, dopoChiudi = null;
  const misuraViaggio = () => { const rc = colonna.getBoundingClientRect(); vW = rc.width; vH = rc.height; tunnel.width = Math.round(vW * DPR); tunnel.height = Math.round(vH * DPR); return rc; };

  // I SUONI DEI TUNNEL (29/11/2026). Franco: «per non stare in silenzio, che non sta bene nella fase di attraversamento del tunnel, vorrei fare degli effetti
  // sonori»; «macchinari ed utensili legati alla vita in campagna o in una vineria»; «Dobbiamo trovare qualcosa di forte». Uno per tunnel (n.suono), fatto da
  // Franco su ElevenLabs Sound Effects e portato a -14 LUFS (testi e file in voce/audio/): parte dal tocco sulla nicchia, che lo permette, e il colpo finale cade
  // sull'arrivo nella camera (circa 0,45 s + tunnelMs + 0,7 s). Se chi guarda ha tolto il suono (il tasto della Visita e del 1893) resta muto; «Torna» lo ferma.
  const suonoT = new Audio(); suonoT.preload = 'none'; let suonoTolto = false;
  // LE MUSICHE DELLE STANZE (29/11/2026 sera). Franco: «Mettere una musica breve quando dopo il tunnel e dopo gli effetti sonori che abbiamo fatto si entra nella
  // stanza del vino e compaiono le scritte di Nives»; «Non voglio una musica tutta uguale sai»: una per stanza (n.musica), fatte da Franco su ElevenLabs Music
  // (testi in testi-immagini.md, «Le musiche delle stanze»). Parte all'arrivo nella camera, quando compaiono la scheda e la scrittura di Nives (arriva()); tace se
  // chi guarda ha tolto il suono; «Torna» la ferma. Al tocco sulla nicchia l'elemento si sblocca (play e pausa, muto): sul telefono il play all'arrivo, 5 s dopo il
  // tocco, altrimenti potrebbe essere rifiutato.
  const musicaS = new Audio(); musicaS.preload = 'none';
  const preparaMusica = n => { if (!n.musica || suonoTolto || T_FISSO !== null) return; musicaS.src = n.musica; musicaS.muted = true; const p = musicaS.play(); if (p) p.then(() => { musicaS.pause(); musicaS.currentTime = 0; musicaS.muted = false; }).catch(() => { musicaS.muted = false; }); else { musicaS.pause(); musicaS.muted = false; } };
  const suonaMusica = n => { if (!n || !n.musica || suonoTolto || T_FISSO !== null) return; if (musicaS.getAttribute('src') !== n.musica) musicaS.src = n.musica; musicaS.muted = false; musicaS.currentTime = 0; const p = musicaS.play(); if (p) p.catch(() => {}); };
  const suonaTunnel = n => { if (!n.suono || suonoTolto || T_FISSO !== null) return; if (suonoT.getAttribute('src') !== n.suono) suonoT.src = n.suono; suonoT.currentTime = 0; suonoT.volume = 1; const p = suonoT.play(); if (p) p.catch(() => {}); };
  function apri(i) {
    if (viaggio.dataset.attivo) return;                // un secondo tocco o Invio non fa ripartire il viaggio
    const n = NICCHIE[i]; vN = n;
    suonaTunnel(n);                                    // dal tocco: il suono è permesso
    preparaMusica(n);                                  // e si sblocca la musica della stanza, che partirà all'arrivo
    const r = palco.getBoundingClientRect(), rs = scena.getBoundingClientRect(), corsaS = rs.height - innerHeight;
    vFr = corsaS > 0 ? clamp(-rs.top / corsaS) : 1; dopoChiudi = null;
    caricaNicchie();
    viaggio.hidden = false; viaggio.classList.remove('via'); viaggio.dataset.attivo = '1'; colonna.classList.remove('arrivata');
    // la scheda si accende all'arrivo; «Torna» c'è dal primo istante, anche nel tunnel (29/11, Codex: era invisibile e inerte, nel Grignolino per più di 5 s)
    carta.inert = true; torna.inert = false;
    document.documentElement.style.overflow = 'hidden';
    const rc = misuraViaggio();
    // dove sta la nicchia nella colonna del viaggio (il palco può essere un po' salito, se la scena è finita; la colonna può spostarsi di lato quando sparisce la barra)
    vPt = { x: r.left - rc.left + T.ox + n.x * T.sc, y: r.top - rc.top + T.oy + n.y * T.sc, dx: r.left - rc.left, dy: r.top - rc.top };
    riempiCarta(n);
    colonna.classList.toggle('bottiglia-sola', !!n.intera);   // il 1893: la scheda più giù (stanza.css)
    preparaCorsa(n);
    preparaFilm(n);
    preparaVisita(n);
    preparaBicchiere(n);
    if (!Q.has('vai')) history.pushState({ nicchia: i }, '');   // il tasto o il gesto Indietro del telefono chiude la camera, non la pagina
    colonna.focus({ preventScroll: true });
    vT0 = performance.now();
    requestAnimationFrame(passoViaggio);
  }

  // i tempi del viaggio: il tunnel parte SOV ms prima che finisca lo zoom e la nicchia ingrandita sfuma sopra di lui (giudice, 24/11: prima c'era un taglio)
  const SOV = POCO ? 0 : 200, T_TUN = AV - SOV;
  let TU_V = TU, T_CAM = T_TUN + TU;   // con il tunnel filmato (n.tunnel) la durata è quella del filmato (n.tunnelMs)

  // IL TUNNEL FILMATO (27/11, Franco sugli archi disegnati in codice: «fai una cosa fatta bene e usa qualche strumento per favore. Sono schifezze queste»):
  // Kling 4.0 con la sola immagine finale = la camera, così il tunnel finisce ESATTO sulla camera (niente buco ad arco che si apre). Parte quando
  // comincia il tunnel; si scarica quando si apre la nicchia. Se non è ancora pronto si aspetta sulla nicchia ingrandita (al massimo ATTESA_CORSA ms),
  // poi la stanza sale dal buio. Collaudo: ?t=ms lo ferma.
  // IL TUNNEL DISEGNATO IN CODICE NON C'È PIÙ (27/11 sera, Franco: «non hai imparato nulla su quella merda di diaframma finale che continui ad aprire»):
  // bocciato il 27/11 alle 14:45, era rimasto come ripiego in quattro nicchie. Senza filmato la stanza sale dal buio (salaDalBuio); strumenti/bocciati.js
  // ferma la pagina se torna.
  const corsa = viaggio.querySelector('.corsa');
  const ATTESA_CORSA = 1500;
  let corsaVia = false, corsaNo = false, corsaT = -1, corsaAttesa = 0;
  const conCorsa = n => !!(n && n.tunnel) && !POCO && !corsaNo;
  corsa.addEventListener('error', () => { corsaNo = true; });
  function preparaCorsa(n) {
    corsaVia = false; corsaNo = false; corsaT = -1; corsaAttesa = 0;
    TU_V = conCorsa(n) ? n.tunnelMs : TU; T_CAM = T_TUN + TU_V;
    if (!conCorsa(n)) { corsa.pause(); return; }
    if (corsa.getAttribute('src') !== n.tunnel) corsa.src = n.tunnel;
    corsa.muted = true; corsa.preload = 'auto';
    if (corsa.readyState >= 1) corsa.currentTime = 0;
    if (T_FISSO !== null) return;
    const p = corsa.play(); if (p) p.then(() => { if (!corsaVia) { corsa.pause(); corsa.currentTime = 0; } }).catch(() => {});   // il primo play() dal tocco, come il filmato della camera
  }
  // IL COLORE DI OGNI TUNNEL (27/11 sera, Franco sulla pagina colori-tunnel.html: «A per il Grignolino, A per la Freisa, B per il Barbera ma con un verde più scuro
  // e intenso»): fusione «color» del canvas (tinta e saturazione dal colore, luce dal filmato) e, per scurire, una «multiply»; nessuna delle due schiarisce.
  // Il colore è pieno nel cunicolo e si spegne da 1,4 a 2,6 s del filmato, prima della stanza, che arriva come Franco l'ha scelta.
  // IL VELO DEL VIAGGIO (30/11/2026, il Barbera; Franco: «c'è qualcosa che mi salta all'occhio e non saprei dirti che tipo di difetto. Ombreggia lo schermo
  // come avevi fatto per le scritte a mano di Nives e vediamo se si risolve»): lo stesso velo della Visita (OMBRA_A 0,34, «L'OMBRA SULLE PERSONE»), uniforme,
  // dal primo fotogramma del tunnel; nella camera si scioglie mentre il filmato va da velo[0] a velo[1] secondi. Solo le nicchie con velo; ?velo=no lo spegne.
  const VELO_A = 0.56, VELO_SI = Q.get('velo') !== 'no';
  const veloK = () => { if (!VELO_SI || !vN || !vN.velo) return 0; const [v0, v1] = vN.velo, ft = film.readyState >= 1 && !film.paused || film.currentTime > 0 ? film.currentTime : 0; return 1 - clamp((ft - v0) / (v1 - v0)); };
  function veloViaggio(c, Wv, Hv, k) { if (!VELO_SI || !vN || !vN.velo || k <= 0.002) return; c.fillStyle = 'rgba(11,8,6,' + (VELO_A * k).toFixed(3) + ')'; c.fillRect(0, 0, Wv, Hv); }
  function tingiCorsa(c, x, y, w, h, ti, s) {
    if (!ti) return;
    const k = 1 - liscio(1.4, 2.6, s);
    if (k <= 0.002) return;
    c.save();
    c.globalCompositeOperation = 'color'; c.globalAlpha = ti.forza * k; c.fillStyle = ti.colore; c.fillRect(x, y, w, h);
    if (ti.scuro) { c.globalCompositeOperation = 'multiply'; c.globalAlpha = ti.scuro * k; c.fillStyle = ti.colore; c.fillRect(x, y, w, h); }
    c.restore();
  }
  // disegna il fotogramma del tunnel filmato nello stesso posto della camera; false se non c'è ancora un fotogramma
  function disegnaCorsa(c, Wv, Hv, t) {
    if (corsa.readyState < 2) return false;
    if (T_FISSO !== null) { const s = Math.min((t - T_TUN) / 1000, corsa.duration - 0.03); if (Math.abs(s - corsaT) > 0.01) { corsaT = s; corsa.currentTime = s; } }
    else if (!corsaVia) { corsaVia = true; corsa.currentTime = 0; const p = corsa.play(); if (p) p.catch(() => { corsaNo = true; }); }
    // 30/11 sera (Franco sulla Freisa: «ce l'ha la fascia nera in basso. A differenza di quelli… che vanno benissimo»): il tunnel a tutta altezza anche
    // nelle stanze con la scheda sotto, dove fra tunnel e stanza c'è il buio (il cambio di misura avviene al buio); con senzaBuio resta come la stanza, se no salterebbe
    const altoT = vN.intero || !vN.senzaBuio ? 1 : altoCorsa();
    const F = posaCamera(Wv, Hv, { width: corsa.videoWidth, height: corsa.videoHeight }, vN, null, altoT), fw = corsa.videoWidth * F.sc, fh = corsa.videoHeight * F.sc;
    c.drawImage(corsa, F.ox, F.oy, fw, fh);
    tingiCorsa(c, F.ox, F.oy, fw, fh, vN.tinta, corsa.currentTime);
    veloViaggio(c, Wv, Hv, 1);
    if (F.oy + fh < Hv) { const g = c.createLinearGradient(0, F.oy + fh - 70, 0, F.oy + fh); g.addColorStop(0, 'rgba(11,8,6,0)'); g.addColorStop(1, 'rgba(11,8,6,1)'); c.fillStyle = g; c.fillRect(F.ox, F.oy + fh - 70, fw, 70); }
    return true;
  }
  // LA STANZA CHE SALE DAL BUIO (27/11 sera, scelta di Franco per le nicchie senza tunnel filmato): la nicchia ingrandita sfuma nel buio e la stanza
  // affiora intera, già un poco vicina (1,12), poi all'arrivo si posa (1,12 → 1). Nessuna forma ritagliata, nessuna apertura; la luce sale fino
  // a quella di riposo e mai oltre (27/11: «perché schiarisci sempre in fondo al tunnel?»; lo controlla strumenti/luce-passaggio.js).
  function salaDalBuio(c, Wv, Hv, x) { disegnaCamera(c, Wv, Hv, 1.12, piuLiscio(x)); }

  function passoViaggio(ora) {
    if (!viaggio.dataset.attivo || chiudendo) return;   // chiudendo (anche a metà tunnel): il viaggio resta sull'ultimo fotogramma e sfuma
    let t = T_FISSO !== null ? T_FISSO : ora - vT0;
    // il tunnel filmato non ha ancora un fotogramma: si resta sulla nicchia ingrandita (l'orologio del viaggio si ferma); oltre ATTESA_CORSA si rinuncia
    // al filmato per questo viaggio e la stanza sale dal buio, con i tempi di sempre
    if (T_FISSO === null && t >= T_TUN && !corsaVia && conCorsa(vN) && corsa.readyState < 2) {
      if (!corsaAttesa) corsaAttesa = ora;
      if (ora - corsaAttesa < ATTESA_CORSA) { vT0 = ora - T_TUN; t = T_TUN; }
      else { corsaNo = true; corsa.pause(); TU_V = TU; T_CAM = T_TUN + TU; }
    }
    const c = tctx, Wv = vW, Hv = vH, cx = Wv / 2, cy = Hv / 2;
    c.setTransform(DPR, 0, 0, DPR, 0, 0); c.fillStyle = '#0b0806'; c.fillRect(0, 0, Wv, Hv);
    const Tv = { sc: T.sc, ox: T.ox + vPt.dx, oy: T.oy + vPt.dy };
    if (vN.tipo === 'visita') { if (passoVisita(c, Wv, Hv, t, Tv)) requestAnimationFrame(passoViaggio); return; }   // l'arco nell'arco, poi il filmato
    if (bic) { if (passoBicchiere(c, Wv, Hv, t, Tv)) requestAnimationFrame(passoViaggio); return; }                  // il 1893: il bicchiere, poi la bottiglia
    if (t < T_CAM) {
      // 2 · il tunnel filmato di Kling, oppure (nicchie senza filmato) la stanza che sale dal buio; sotto lo zoom, che sfuma
      if (t >= T_TUN && !(conCorsa(vN) && disegnaCorsa(c, Wv, Hv, t))) {
        if (conCorsa(vN)) { c.fillStyle = '#0b0806'; c.fillRect(0, 0, Wv, Hv); }   // in attesa del primo fotogramma: buio, mai la stanza prima del tunnel
        else salaDalBuio(c, Wv, Hv, Math.min(1, (t - T_TUN) / TU));
      }
      // il filmato della stanza parte SOVRA_FILM ms prima che il tunnel si fermi, nascosto (27/11, Franco, due volte: «tra l'immagine statica in fondo al tunnel e
      // l'animazione passa pure troppo tempo»); il cambio avviene SALTO_FILM ms prima della fine del tunnel, dentro un buio rapido (Franco: «Oscura solo velocemente
      // tra l'immagine statica e quella in movimento… diversamente c'è una transizione brutta tipo salto»; buioSalto)
      if (t >= T_CAM - (vN.sovraFilm ?? SOVRA_FILM) && saltoConFilm()) {   // sovraFilm (30/11, il Barbera: «Fa uno scatto»): nelle stanze senza buio la dissolvenza parte quando il tunnel si è posato, se no salta l'ultimo tratto della frenata (giunte-nicchie.js lo misura)
        if (!filmVia) avviaFilm();
        if (vN.senzaBuio) { if (alfaFilm() > 0) disegnaSoloFilm(c, Wv, Hv, alfaFilm()); }   // stessa stanza ai due lati: dissolvenza incrociata, niente buio
        else if (t >= T_CAM - SALTO_FILM && film.readyState >= 2 && alfaFilm() > 0) { disegnaSoloFilm(c, Wv, Hv, 1); if (!vN.intero) arriva(); }   // la scheda sale con la stanza, mentre il buio si scioglie: sotto non resta nero (30/11 sera)
      }
      oscuraSalto(c, Wv, Hv, t);
      if (t < AV) {
        // 1 · la nicchia si ingrandisce e viene al centro: zoom a velocità costante, la stanza si spegne, l'interno della nicchia resta
        const e = clamp(t / AV), e2 = e * e, z = Math.exp(Math.log(16) * e2);
        const qx = vPt.x + (cx - vPt.x) * piuLiscio(e), qy = vPt.y + (cy - vPt.y) * piuLiscio(e);
        c.save(); c.globalAlpha = t < T_TUN ? 1 : 1 - piuLiscio((t - T_TUN) / SOV);
        c.setTransform(DPR * z, 0, 0, DPR * z, DPR * (qx - vPt.x * z), DPR * (qy - vPt.y * z));
        bicAlfa = 1 - piuLiscio(clamp(e * 1.6));   // lo stelo non resta sopra la nicchia in cui si entra
        stanzaFerma(c, Wv, Hv, Tv);
        luceNicchia(c, Tv, vN, 1);
        penombra(c, Wv, Hv, Tv, LUCE_STANZA);
        bicAlfa = 1;
        c.setTransform(DPR, 0, 0, DPR, 0, 0);
        c.fillStyle = `rgba(11,8,6,${(0.6 * e2).toFixed(3)})`; c.fillRect(0, 0, Wv, Hv);
        c.restore();
      }
    } else {
      // 3 · la camera: l'immagine si posa, poi la carta
      const e = piuLiscio((t - T_CAM) / AR);
      if (!filmVia) avviaFilm();
      disegnaCamera(c, Wv, Hv, conCorsa(vN) ? 1 : 1.12 - 0.12 * e, 1);   // il tunnel filmato finisce già sull'inquadratura giusta: niente avvicinamento
      oscuraSalto(c, Wv, Hv, t);                                         // la coda del buio rapido, se il cambio è appena avvenuto
      if (!colonna.classList.contains('arrivata') && (e > 0.35 || POCO)) arriva();
      if (e >= 1 && T_FISSO === null && !filmVivo()) return;      // la camera resta ferma: niente altro movimento (se ha un filmato, finché va)
    }
    if (T_FISSO !== null && t >= T_CAM) arriva();
    if (T_FISSO === null || t < T_CAM + AR) requestAnimationFrame(passoViaggio);
  }

  // LA VISITA: «L'ARCO NELL'ARCO» (28/11/2026). Franco ha scelto il passaggio 1: «Si, la 1. Dobbiamo stare attenti alla sovrapposizione transizione tra i due
  // archi solamente per evitare quel salto nel montaggio che disturba». La volta della nicchia «Visita» e la finestra ad arco della sala del 1893 (primo
  // fotogramma del filmato) sono due mezzi cerchi, misurati sui pixel: la nicchia ha raggio 51 in stanza.jpg, la finestra 160,5 nel filmato a 1076 px.
  // Per tutta la spinta il filmato resta AGGANCIATO alla nicchia: stessa cima, stesso centro, stesso raggio sullo schermo; tutti e due si ingrandiscono
  // attorno allo stesso punto X (stanza di z, filmato di z / K). La dissolvenza sta nell'ultimo tratto, quando la spinta rallenta e si posa sull'inquadratura
  // del filmato, che ha la camera ferma: all'arrivo la velocità è zero, quindi nessun salto. Intanto l'arancio del tufo prende il seppia del 1893.
  // Il filmato parte con il suono dal tocco sulla nicchia: la musica arriva un attimo prima dell'immagine, come in un montaggio.
  // Prove: ?vai=4&t=ms ferma il passaggio a quel tempo (con il primo fotogramma); window.NICCHIE.visita() dice a che punto è.
  const visita = viaggio.querySelector('.visita-film'), salta = viaggio.querySelector('.salta'), silenzio = viaggio.querySelector('.silenzio');
  const velo = document.createElement('canvas'), vctx = velo.getContext('2d');
  const VW = 720, VH = 1288;                                                               // il filmato leggero e il suo primo fotogramma
  const ARCO_N = { cx: 792, cima: 649.5, r: 51 };                                          // l'apertura della nicchia in stanza.jpg
  const ARCO_F = { cx: 547 / 1076 * VW, cima: 622.5 / 1924 * VH, r: 160.5 / 1076 * VW };   // la finestra della sala, nel filmato
  const TV = POCO ? 0 : 1600, DIS = [0.5, 0.9], SEPIA = 'rgb(145,139,114)';             // la spinta (ms); la dissolvenza (frazioni della spinta); il seppia del filmato
  // la curva della spinta: parte piano, prende velocità, poi rallenta a lungo fino a fermarsi (cubic-bezier 0.42, 0, 0.12, 1)
  const curvaSpinta = u => { if (u <= 0) return 0; if (u >= 1) return 1; let lo = 0, hi = 1, k = u;
    for (let i = 0; i < 28; i++) { k = (lo + hi) / 2; const x = 3 * (1 - k) * (1 - k) * k * 0.42 + 3 * (1 - k) * k * k * 0.12 + k * k * k; if (x < u) lo = k; else hi = k; }
    return 3 * (1 - k) * k * k + k * k * k; };
  let vis = null, saltaT = 0;
  // il filmato nella colonna: dritto, a tutta altezza (di traverso nella parte sinistra, perché a destra arriva la scheda)
  const posaVisita = (Wv, Hv) => { const largo = Wv > Hv, sc = largo ? Hv / VH : Math.max(Wv / VW, Hv / VH), Rw = largo ? Wv * 0.48 : Wv; return { sc, ox: (Rw - VW * sc) / 2, oy: (Hv - VH * sc) / 2 }; };
  // L'OMBRA SULLE PERSONE (29/11/2026 sera). Franco: «la schermatura la metterei sulle persone in basso perché è lì che c'è qualcosa che non mi convince»; «non si
  // può fare solo un'ombra scura tenue come avevamo fatto sotto le frasi scritte da Nives?». La stessa fascia della scrittura di Nives (stanza.css, «PIÙ LEGGIBILI»),
  // Prima prova: la fascia sopra le persone fino a 8 s. Franco: «No, la vorrei più chiara ma che compare già dal primo fotogramma e non successivamente. Ha più
  // senso che prenda tutto lo schermo però e si dissolva gradualmente con la rondine che vola fuori». Quindi: un velo scuro uniforme (OMBRA_A) su tutto il filmato,
  // dal primo fotogramma (anche mentre il filmato cresce dentro l'arco della nicchia: lo disegna disegnaFonte nella tela con la stessa trasparenza), che si scioglie
  // mentre la rondine si alza dal quaderno (12 s), passa l'arco (14 s) ed è nel cielo aperto (15,5 s). Sotto la tela c'è il div con lo stesso velo. ?ombra=no lo spegne.
  const ombraP = document.createElement('div'); ombraP.className = 'ombra-persone'; ombraP.setAttribute('aria-hidden', 'true'); visita.after(ombraP);
  const OMBRA_P = Q.get('ombra') !== 'no', OMBRA_A = 0.34, RONDINE_FUORI = [12.0, 15.5];
  const veloOmbra = t => OMBRA_P ? 1 - clamp((t - RONDINE_FUORI[0]) / (RONDINE_FUORI[1] - RONDINE_FUORI[0])) : 0;
  const ombraPersone = () => { ombraP.style.opacity = (vis ? veloOmbra(visita.currentTime || 0) : 0).toFixed(3); };
  visita.addEventListener('timeupdate', ombraPersone); visita.addEventListener('seeked', ombraPersone);
  const posizionaVisita = () => { const F = posaVisita(vW, vH), r = { left: F.ox + 'px', top: F.oy + 'px', width: VW * F.sc + 'px', height: VH * F.sc + 'px' }; Object.assign(visita.style, r); Object.assign(ombraP.style, r); };
  const aggiornaSilenzio = () => { silenzio.textContent = (bic ? bicchiere : visita).muted ? 'Rimetti il suono' : 'Togli il suono'; };   // il tasto serve la Visita e il 1893
  const accendiSalta = ms => { salta.classList.add('vivo'); clearTimeout(saltaT); saltaT = setTimeout(() => salta.classList.remove('vivo'), ms); };
  // play() con il suono; se il telefono non lo lascia, parte muto e il tasto dice «Rimetti il suono»
  const suonaVisita = () => { const p = visita.play(); if (p) p.catch(() => { if (!vis) return; if (!visita.muted) { visita.muted = true; aggiornaSilenzio(); suonaVisita(); } else vis.no = true; }); };
  function preparaVisita(n) {
    visita.pause(); clearTimeout(saltaT); colonna.classList.remove('in-film'); silenzio.hidden = true; salta.classList.remove('vivo');
    vis = n.tipo === 'visita' ? {} : null;
    ombraP.style.opacity = vis && OMBRA_P ? 1 : 0;
    avviaScritteVisita();                                  // le scritte della voce (si accendono all'arrivo nella sala)
    if (!vis) return;
    velo.width = tunnel.width; velo.height = tunnel.height;
    if (visita.getAttribute('src') !== n.filmVisita) visita.src = n.filmVisita;
    visita.preload = 'auto'; visita.style.opacity = 1; visita.volume = 1; visita.muted = false;
    salta.textContent = (TOCCO ? 'Tocca' : 'Clic') + ' per saltare';
    posizionaVisita();
    if (T_FISSO !== null) return;
    if (visita.readyState >= 1 && visita.currentTime) visita.currentTime = 0;
    suonaVisita();                                         // dal tocco sulla nicchia: il suono è permesso
  }
  // quanto si vede il filmato che va sopra il suo primo fotogramma fermo: 0 finché non si muove, poi sale in 0,25 s (i due sono quasi uguali: la camera è ferma)
  function alfaVisita() {
    if (!vis || T_FISSO !== null || vis.no) return 0;
    if (!vis.su) { if (visita.readyState < 2 || visita.paused || visita.currentTime <= 0) return 0; vis.su = performance.now(); }
    return piuLiscio((performance.now() - vis.su) / 250);
  }
  function disegnaFonte(c, ox, oy, fw, fh) {
    const img = camere[vN.camera], a = alfaVisita();
    if (img && a < 1) c.drawImage(img, ox, oy, fw, fh);
    if (a > 0) { c.save(); c.globalAlpha *= a; c.drawImage(visita, ox, oy, fw, fh); c.restore(); }
    const o = OMBRA_A * veloOmbra(a > 0 ? visita.currentTime || 0 : 0);   // il velo scuro dal primo fotogramma, come il div sotto la tela
    if (o > 0.002) { c.save(); c.fillStyle = `rgba(11,8,6,${o.toFixed(3)})`; c.fillRect(ox, oy, fw, fh); c.restore(); }
  }
  // il filmato agganciato alla nicchia, con i bordi morbidi dove ancora non arriva al bordo dello schermo (finché s < 1 non copre la colonna)
  function velaFilm(c, Wv, Hv, ox, oy, sc, s, a) {
    const fw = VW * sc, fh = VH * sc, f = Math.max(0, (1 - s) * Math.min(Wv, Hv) * 1.3);
    const fl = Math.max(0, f + Math.min(0, ox)), ft = Math.max(0, f + Math.min(0, oy)), fr = Math.max(0, f - Math.max(0, ox + fw - Wv)), fb = Math.max(0, f - Math.max(0, oy + fh - Hv));
    const v = vctx;
    v.setTransform(1, 0, 0, 1, 0, 0); v.globalCompositeOperation = 'source-over'; v.clearRect(0, 0, velo.width, velo.height);
    v.setTransform(DPR, 0, 0, DPR, 0, 0); disegnaFonte(v, ox, oy, fw, fh);
    const bordo = (g, a0, a1, tot) => { g.addColorStop(0, a0 > 0.5 ? 'rgba(0,0,0,0)' : '#000'); g.addColorStop(clamp(a0 / tot), '#000'); g.addColorStop(clamp(1 - a1 / tot), '#000'); g.addColorStop(1, a1 > 0.5 ? 'rgba(0,0,0,0)' : '#000'); return g; };
    if (fl + ft + fr + fb > 0.5) {
      v.globalCompositeOperation = 'destination-in';
      v.fillStyle = bordo(v.createLinearGradient(0, oy, 0, oy + fh), ft, fb, fh); v.fillRect(ox, oy, fw, fh);
      v.fillStyle = bordo(v.createLinearGradient(ox, 0, ox + fw, 0), fl, fr, fw); v.fillRect(ox, oy, fw, fh);
      v.globalCompositeOperation = 'source-over';
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(velo, 0, 0); c.restore();
  }
  // un passo del viaggio nella Visita; true = ridisegnare al prossimo fotogramma
  function passoVisita(c, Wv, Hv, t, Tv) {
    if (!vis) return false;
    const u = TV ? clamp(t / TV) : 1, Fr = posaVisita(Wv, Hv);
    if (u < 1) {
      const A0x = Tv.ox + ARCO_N.cx * Tv.sc, A0y = Tv.oy + ARCO_N.cima * Tv.sc, R0 = ARCO_N.r * Tv.sc;
      const A1x = Fr.ox + ARCO_F.cx * Fr.sc, A1y = Fr.oy + ARCO_F.cima * Fr.sc, R1 = ARCO_F.r * Fr.sc;
      const K = R1 / R0, z = Math.exp(Math.log(K) * curvaSpinta(u)), s = z / K;
      const Xx = Math.abs(1 - K) < 0.01 ? A1x : (A1x - K * A0x) / (1 - K), Xy = Math.abs(1 - K) < 0.01 ? A1y : (A1y - K * A0y) / (1 - K);
      // 1 · la stanza, ingrandita attorno a X
      c.save(); c.setTransform(DPR * z, 0, 0, DPR * z, DPR * Xx * (1 - z), DPR * Xy * (1 - z));
      bicAlfa = 1 - piuLiscio(clamp(u * 2));
      stanzaFerma(c, Wv, Hv, Tv); luceNicchia(c, Tv, vN, 1); penombra(c, Wv, Hv, Tv, LUCE_STANZA);
      bicAlfa = 1;
      c.restore();
      // 2 · il tufo perde l'arancio e prende il seppia del 1893: stessa luce, cambia solo il colore (fusione «color»)
      // (primo tentativo: dal 10% della spinta e all'85%, la stanza diventava grigiastra già a metà strada: ora comincia al 22% e arriva al 75%)
      const sep = liscio(0.22, DIS[0] + 0.16, u);
      if (sep > 0) { c.save(); c.globalCompositeOperation = 'color'; c.globalAlpha = 0.75 * sep; c.fillStyle = SEPIA; c.fillRect(0, 0, Wv, Hv); c.restore(); }
      // 3 · il filmato, agganciato: ingrandito attorno allo stesso X di s = z / K, che a fine spinta vale 1 (la sua inquadratura)
      const a = piuLiscio((u - DIS[0]) / (DIS[1] - DIS[0]));
      if (a > 0) velaFilm(c, Wv, Hv, Xx + (Fr.ox - Xx) * s, Xy + (Fr.oy - Xy) * s, Fr.sc * s, s, a);
      vis.stato = { u: +u.toFixed(3), s: +s.toFixed(3), dissolvenza: +a.toFixed(2), arcoNicchia: [+(Xx + (A0x - Xx) * z).toFixed(1), +(Xy + (A0y - Xy) * z).toFixed(1), +(R0 * z).toFixed(1)], arcoFilm: [+(Xx + (Fr.ox + ARCO_F.cx * Fr.sc - Xx) * s).toFixed(1), +(Xy + (Fr.oy + ARCO_F.cima * Fr.sc - Xy) * s).toFixed(1), +(R1 * s).toFixed(1)] };
      return true;
    }
    if (!vis.arrivata) arrivaVisita();
    vis.stato = { u: 1, film: +visita.currentTime.toFixed(2), suono: !visita.muted, fine: !!vis.fine };
    if (vis.no) { disegnaFonte(c, Fr.ox, Fr.oy, VW * Fr.sc, VH * Fr.sc); finisciVisita(); return false; }
    // il filmato vero va (sotto la tela): la tela si svuota e lo lascia vedere, nello stesso riquadro
    if (vis.fine || alfaVisita() >= 1) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, tunnel.width, tunnel.height); return false; }
    disegnaFonte(c, Fr.ox, Fr.oy, VW * Fr.sc, VH * Fr.sc);
    return true;
  }
  function arrivaVisita() {
    vis.arrivata = true;
    colonna.classList.add('arrivata', 'in-film'); torna.inert = false; silenzio.hidden = false; aggiornaSilenzio(); accendiSalta(4500);
    if (T_FISSO === null && visita.paused && !vis.no) suonaVisita();   // se il primo play non era partito (rete lenta), ci riprova
  }
  // la fine del filmato, o il salto: il paese di notte resta fermo e sale la scheda «Prenota la visita»
  function finisciVisita() {
    if (!vis || vis.fine) return;
    vis.fine = true; colonna.classList.remove('in-film'); silenzio.hidden = true; carta.inert = false;
  }
  function saltaVisita() {
    if (!vis || vis.fine || !colonna.classList.contains('in-film')) return;
    finisciVisita();
    // la voce si spegne in un quarto di secondo (sul computer; sull'iPhone il volume non si comanda e si ferma e basta), il filmato va nel buio e torna sull'ultimo fotogramma
    const v0 = visita.volume, t0 = performance.now(), giu = () => { const k = clamp((performance.now() - t0) / 250); visita.volume = v0 * (1 - k); if (k < 1) requestAnimationFrame(giu); };
    giu(); visita.style.opacity = 0;
    setTimeout(() => {
      visita.pause();
      const vai = () => { visita.addEventListener('seeked', () => { visita.style.opacity = 1; }, { once: true }); visita.currentTime = Math.max(0, visita.duration - 0.1); };
      if (visita.readyState >= 1) vai(); else visita.addEventListener('loadedmetadata', vai, { once: true });
    }, 260);
  }
  // la scheda arriva a 45 s, mentre la musica sfuma (Franco, 28/11: «ha più senso, per chi vuole godersi il filmato e la voce vederlo fino alla fine… Al 45esimo
  // secondo o giù di lì. Come tutte le scritte di un film che appaiono alla fine del film e non sul film stesso»; bocciata la scheda a 42 s, quando finisce la voce)
  const SCHEDA_VISITA = 45;
  visita.addEventListener('timeupdate', () => { if (vis && !vis.fine && visita.currentTime >= SCHEDA_VISITA) finisciVisita(); });
  visita.addEventListener('ended', finisciVisita);
  visita.addEventListener('error', () => { if (vis) vis.no = true; });
  // LE SCRITTE DELLA VOCE NELLA VISITA (2/12/2026). Franco, 1/12 sera: «Anche qui proverei a mettere le scritte sincronizzate con la voce come nella HOME Claude.
  // Nella fascia più in basso e trasparenti. Così quella fascia regge bene la continuita del filmato nella sua fluidità anche sulle persone che cambiano per le
  // varie epoche» (il 28/11 aveva detto «Non scrivere nulla»: l'ha cambiato lui). Una frase alla volta, nel carattere della HOME (Georgia avorio con l'ombra
  // morbida), dentro una fascia scura leggera in fondo al filmato che resta FERMA per tutta la voce (è lei che tiene insieme le epoche): cambiano solo le frasi.
  // Ogni frase compare quando Nives la comincia e sfuma quando passa alla successiva, o un secondo dopo averla finita se la pausa è lunga. Le frasi lunghe sono
  // spezzate dove la voce respira, perché in fondo allo schermo stiano su due righe; lo spazio che non va a capo (U+00A0) lega le parole che non vanno separate a capo («allo stesso», «una è entrata»: occhio fresco, 2/12). I secondi: Whisper parola per parola (strumenti/allinea-voce.py) su
  // voce/audio/visita-filmato-nives.mp3, che nel filmato parte a 1 s (mix-filmato.js, voceRit). Se si rifà la voce, si rifanno i secondi. Ogni passo legge
  // l'orologio del filmato: anche col suono tolto le scritte restano al loro posto. ?scritte=no le spegne. window.NICCHIE.scritteVisita() dice che cosa si vede.
  const VOCE_RIT = 1.0, SCR_VIS = Q.get('scritte') !== 'no', SV_ENTRA = 0.25, SV_ESCE = 0.3;
  const FRASI_VISITA = [   // [inizio, fine] in secondi del file della voce (la prima e l'ultima parola della frase), la frase
    [0.26, 2.1, 'Le rondini tornano allo stesso nido,'],
    [2.6, 3.44, 'sulla stessa trave,'],
    [4.26, 6.28, 'passano il mare e il deserto,'],
    [6.66, 8.38, 'dormono in canneti che non vedrò mai,'],
    [9.06, 12.4, 'e rifanno col fango della vigna quello che l’inverno ha rotto;'],
    [13.26, 14.8, 'ma ogni primavera sono meno.'],
    [16.44, 19.0, 'Quest’anno a fine aprile la trave era ancora vuota.'],
    [20.22, 22.72, 'Il nove maggio una è entrata dall’arco'],
    [22.86, 24.26, 'e si è posata sul libro aperto,'],
    [25.14, 28.22, 'e io ho trattenuto il fiato come a undici anni.'],
    [29.66, 32.04, 'In centotrentatré anni nessuno di noi'],
    [32.04, 34.0, 'ha mai scritto il giorno che se ne vanno.'],
    [35.0, 36.33, 'L’ultima non la vedi partire.'],
    [37.94, 40.8, 'Te ne accorgi dopo, che la trave è vuota.']
  ].map(([a, b, testo], i, tutte) => ({ testo, da: a - 0.12, a: i + 1 < tutte.length ? Math.min(tutte[i + 1][0] - 0.12, b + 1.0) : b + 2.2 }));
  const SV_DA = FRASI_VISITA[0].da - 0.6, SV_A = FRASI_VISITA[FRASI_VISITA.length - 1].a + 0.8;   // la fascia: un attimo prima della prima frase, un attimo dopo l'ultima
  const fasciaV = document.createElement('div'); fasciaV.className = 'fascia-voce'; fasciaV.setAttribute('aria-hidden', 'true');   // doppia la voce che si sente, come «Clic per saltare»
  const fraseV = document.createElement('p'); fraseV.className = 'frase-voce'; fasciaV.appendChild(fraseV); salta.before(fasciaV);
  let svGiro = 0, svPosto = '', svFrase = -1, svArrivo = 0, svFine = 0, svStato = null;
  function passoScritteVisita() {
    svGiro = 0;
    if (!vis || !SCR_VIS || vis.no) { fasciaV.style.opacity = 0; svFrase = -1; svStato = null; return; }
    const ora = performance.now();
    if (vis.arrivata && !svArrivo) svArrivo = ora;
    if (vis.fine && !svFine) svFine = ora;
    // il posto: la parte del filmato che si vede, in fondo (sul telefono il filmato esce un poco ai lati; di traverso sta nella metà sinistra)
    const F = posaVisita(vW, vH), l = Math.max(0, F.ox), r = Math.min(vW, F.ox + VW * F.sc), b = Math.min(vH, F.oy + VH * F.sc);
    const stretto = r - l < 300, fs = stretto ? 15 : Math.round(clamp((r - l) * 0.05, 17, 22)), posto = `${l.toFixed(1)}|${(r - l).toFixed(1)}|${(vH - b).toFixed(1)}|${fs}`;
    if (posto !== svPosto) {
      svPosto = posto; Object.assign(fasciaV.style, { left: l + 'px', width: (r - l) + 'px', bottom: (vH - b) + 'px', fontSize: fs + 'px' });
      fraseV.style.paddingInline = stretto ? '4%' : '';   // di traverso il filmato è largo 200 px: carattere più piccolo e margini stretti, al massimo tre righe (giudice, 2/12: quattro righe coprivano le persone)
      // la fascia non cambia altezza fra una frase e l'altra («quella fascia regge bene la continuità»): prende l'altezza della frase più lunga a questa larghezza
      // (si misura tutto nello stesso istante, prima che il browser disegni: non si vede niente)
      const prima = fraseV.textContent; fraseV.style.minHeight = '0';
      const alta = Math.max(...FRASI_VISITA.map(f => { fraseV.textContent = f.testo; return fraseV.offsetHeight; }));
      fraseV.textContent = prima; fraseV.style.minHeight = Math.max(alta, fs * 1.42 * 2) + 'px';
    }
    // l'orologio è quello del filmato; la fascia entra con l'arrivo nella sala (non dentro l'arco della nicchia) ed esce in un quarto di secondo se si salta
    const t = (visita.currentTime || 0) - VOCE_RIT, entra = svArrivo ? piuLiscio((ora - svArrivo) / 200) : 0, esce = svFine ? 1 - clamp((ora - svFine) / 250) : 1;
    const aF = entra * esce * Math.min(liscio(SV_DA, SV_DA + 0.6, t), 1 - liscio(SV_A - 0.8, SV_A, t));
    const i = FRASI_VISITA.findIndex(f => t >= f.da && t < f.a), f = FRASI_VISITA[i];
    const aT = f ? Math.min(clamp((t - f.da) / SV_ENTRA), clamp((f.a - t) / SV_ESCE)) : 0;
    if (i !== svFrase && i >= 0) fraseV.textContent = f.testo;
    svFrase = i;
    fasciaV.style.opacity = aF.toFixed(3); fraseV.style.opacity = aT.toFixed(3);
    svStato = { t: +t.toFixed(2), frase: i, testo: f ? f.testo : '', fascia: +aF.toFixed(2), scritta: +aT.toFixed(2) };
    if (esce > 0) svGiro = requestAnimationFrame(passoScritteVisita); else svStato = null;
  }
  const avviaScritteVisita = () => { cancelAnimationFrame(svGiro); svArrivo = 0; svFine = 0; svFrase = -1; svPosto = ''; fraseV.textContent = ''; fasciaV.style.opacity = 0; if (vis && SCR_VIS && T_FISSO === null) svGiro = requestAnimationFrame(passoScritteVisita); };   // con ?t= il filmato è fermo: niente giro a vuoto
  silenzio.addEventListener('click', () => { if (bic) { bicchiere.muted = !bicchiere.muted; aggiornaSilenzio(); if (bicchiere.paused && !bic.salto) suonaBicchiere(); return; }
    visita.muted = !visita.muted; aggiornaSilenzio(); if (visita.paused && vis && !vis.fine) suonaVisita(); });
  silenzio.addEventListener('click', () => { suonoTolto = (bic ? bicchiere : visita).muted; });   // vale anche per i suoni dei tunnel
  // un tocco o un clic ovunque (non sui tasti) salta il filmato, anche sulle fasce nere ai lati della colonna, sul computer (28/11, Franco: «Non vedo nulla,
  // vedo Clicca per saltare»: il clic stava solo sulla colonna); con la tastiera Invio o spazio sulla colonna
  viaggio.addEventListener('click', e => { if (e.target.closest('button')) return; if (colonna.classList.contains('in-film')) saltaVisita(); else if (inBicchiere()) saltaBicchiere(); });
  colonna.addEventListener('keydown', e => { if (e.target !== colonna || (e.key !== 'Enter' && e.key !== ' ')) return; if (colonna.classList.contains('in-film')) { e.preventDefault(); saltaVisita(); } else if (inBicchiere()) { e.preventDefault(); saltaBicchiere(); } });

  // IL BICCHIERE DEL 1893: «DUE VINI NELLO STESSO BICCHIERE» (28/11/2026; scelta di Franco tra otto varianti, piani/nicchie/goccia-1893.html, la 1). La nicchia si
  // ingrandisce e va nel buio; dal buio il bicchiere antico: cade il 1893 in bianco e nero (solo il vino è rosso), poi il 1961 a colori (idea di Franco nel montaggio:
  // «Con la mia idea preferisco»). Le date le scrive la pagina, in carattere dritto, e restano visibili durante l'animazione («se rimane visibile durante l'animazione va bene la 2»):
  // «1893» per tutto il primo versamento, «1961» dal secondo alla fine, sul tempo del filmato. Alla fine la camera entra nello scuro del vino, buio, e dallo scuro
  // la camera si allarga sul vetro scuro della bottiglia con l'etichetta (la schiuma rosata dell'ultimo secondo la copre il passaggio). Un tocco ovunque salta
  // al passaggio; la rotella e il dito accendono «Tocca per saltare». Meno movimento: la bottiglia sale dal buio, come prima.
  // LA VOCE DEL FIGLIO (28/11 notte, testo approvato da Franco in voce/testi.md, registrata da lui su ElevenLabs: voce/audio/voce-figlio-1893.mp3, 57 s; «Dura un po' a
  // lungo… però mi piace molto»; «Vai pure» al piano: le immagini seguono la voce). Il filmato c-18-bicchiere-voce.mp4 (58,6 s, con la voce dentro: immagini e
  // parole non si separano mai) è montato sulla voce: 2 s fermi sul primo fotogramma (il passaggio «la stessa pietra»; «Padre,» a 0,3 s), poi il bicchiere vuoto
  // e la prima versata a metà velocità (fotogrammi ricostruiti con minterpolate) sulla prima parte; il vino che si posa, molto lento, fino a «Tu il mio lo
  // sputasti nel secchio» (24,2 s), dove parte la seconda versata a metà velocità; a 29,8 s la camera entra nel vino; la terza parte va sulla bottiglia ferma,
  // che si avvicina pianissimo finché la voce finisce (57,4 s); poi la scheda. Il filmato parte con il suono dal tocco sulla nicchia (come la Visita; se il
  // telefono non lo lascia, parte muto e il tasto dice «Rimetti il suono»). Un tocco ovunque salta: la voce si spegne e si va alla bottiglia con la scheda.
  // Ricetta del montaggio nel ricettario, «Filmato rallentato sulla voce».
  // Prove: ?vai=5&t=ms ferma tutto a quel tempo (ms dal tocco = tempo del filmato); window.NICCHIE.bicchiere().
  const bicchiere = viaggio.querySelector('.bicchiere-film'), dataDritta = viaggio.querySelector('.data-dritta');
  // LA MUSICA (1/12/2026, Suno, «Two Answers, One Chord»: violoncello per il padre, violino per il figlio, insieme su «Due vini versati nello stesso vetro»):
  // parte a 6,9 s, così il violino entra sul secondo vino (24,2 s); il filmato dura 66,5 s, le immagini restano 58,6 s e poi la bottiglia ferma: la musica
  // finisce sotto la scheda. node strumenti/mix-filmato.js 1893 --ritardo=6.9 --dopo=3. B_DUR = le immagini, non il file.
  const BW = 716, BH = 1280, B_DUR = 58.6;
  const G0 = 2000, ATTESA_BIC = 3000;                            // il passaggio «la stessa pietra» dura 2 s (calmo); senza filmato dopo 3 s si va avanti
  const PASS0 = 29.8, PASS_MS = 1000, PASS_Z = 4.5;              // a 29,8 s del filmato (finita la seconda parte della voce) la camera entra nel vino (1 s, fino a 4,5 volte)
  const BOT_MS = 1500, BOT_S0 = 3;                               // la bottiglia: da 3 volte a 1 in 1,5 s
  const VOCE_FINE = 57.4, BOT_PIU = 0.045;                       // la voce finisce: arriva la scheda; intanto la bottiglia si è avvicinata del 4,5%
  const PUNTO_VINO = [0.5, 0.425], PUNTO_VETRO = [0.5, 0.367];   // lo scuro del vino nel filmato, sotto la schiuma (che così esce subito di scena); il vetro scuro fra sigillo ed etichetta in c-09
  // secondi del filmato montato sulla voce: «1893» c'è già dall'inizio (arriva dalla pietra della nicchia) e sfuma quando torna il colore; «1961» con la seconda versata
  const DATA_TEMPI = [{ an: '1893', su: -1, via: [22.8, 24.1] }, { an: '1961', su: 24.45, via: null }];
  // il centro della data al 94% dell'altezza del filmato, sul basamento (Franco: «un po' più in basso»; era all'88,5%); il carattere alto il 3,7% del filmato (Georgia 46 px su 1280, come nel filmato approvato)
  const DATA_Y = 0.94, DATA_H = 0.037;
  let bic = null, datePos = '';
  const conBicchiere = n => !!(n && n.bicchiere) && !POCO;
  const inBicchiere = () => colonna.classList.contains('in-bicchiere') && !colonna.classList.contains('arrivata');
  bicchiere.addEventListener('error', () => { if (bic) bic.no = true; });
  // play() con il suono; se il telefono non lo lascia, parte muto e il tasto dice «Rimetti il suono» (come la Visita)
  const suonaBicchiere = () => { const p = bicchiere.play(); if (p) p.catch(() => { if (!bic) return; if (!bicchiere.muted) { bicchiere.muted = true; aggiornaSilenzio(); suonaBicchiere(); } else bic.no = true; }); };
  function preparaBicchiere(n) {
    bicchiere.pause(); colonna.classList.remove('in-bicchiere', 'su-bottiglia'); nascondiDate();
    bic = conBicchiere(n) ? { avviato: false, no: false, salto: false, tPass: null, stato: {} } : null;
    // il filmato del calice esiste solo nel 1893 (29/11, Codex: dopo «1893 → Torna → Visita» il calice fermo restava sopra il filmato della Visita,
    // perché nel markup viene dopo e la Visita svuota la tela per far vedere il suo filmato)
    bicchiere.hidden = !bic;
    if (!bic) return;
    datePos = '';
    salta.textContent = (TOCCO ? 'Tocca' : 'Clic') + ' per saltare';
    if (bicchiere.getAttribute('src') !== n.bicchiere) bicchiere.src = n.bicchiere;   // si scarica solo quando si apre la nicchia
    bicchiere.muted = false; bicchiere.volume = 1; bicchiere.preload = 'auto';
    if (bicchiere.readyState >= 1 && bicchiere.currentTime) bicchiere.currentTime = 0;
    silenzio.hidden = false; aggiornaSilenzio();
    if (T_FISSO !== null) return;
    suonaBicchiere();                                     // dal tocco sulla nicchia: il suono è permesso, e il filmato (2 s fermi) corre insieme al passaggio
  }
  function posizionaDate(F) {
    const x = F.ox + BW * F.sc / 2, y = F.oy + BH * F.sc * DATA_Y, fs = Math.max(14, BH * F.sc * DATA_H), chiave = `${x | 0},${y | 0},${fs | 0}`;
    if (chiave === datePos) return; datePos = chiave;
    Object.assign(dataDritta.style, { left: x + 'px', top: y + 'px', fontSize: fs.toFixed(1) + 'px' });
  }
  function aggiornaDate(vt, alfa, F) {                   // «1893» e «1961» compaiono in mezzo secondo e restano; la prima sfuma quando torna il colore
    posizionaDate(F);
    let txt = '', ad = 0;
    for (const d of DATA_TEMPI) {
      const vis = vt < d.su ? 0 : alfa * (d.via ? 1 - liscio(d.via[0], d.via[1], vt) : 1);
      if (vis > 0.001) { txt = d.an; ad = vis * clamp((vt - d.su) / 0.5); }
    }
    if (dataDritta.textContent !== txt) dataDritta.textContent = txt;
    dataDritta.style.opacity = ad.toFixed(3);
  }
  function nascondiDate() { dataDritta.style.opacity = 0; if (dataIncisa) dataIncisa.style.opacity = 0; }
  // il filmato nella colonna: a tutta altezza, al centro (di traverso a tutta altezza, con il nero ai lati)
  const posaBicchiere = (Wv, Hv) => { const sc = Wv > Hv ? Hv / BH : Math.max(Wv / BW, Hv / BH); return { sc, ox: (Wv - BW * sc) / 2, oy: (Hv - BH * sc) / 2 }; };
  // la bottiglia che si allarga: il vetro scuro parte al centro dello schermo, 3 volte più grande, e si posa al suo posto (con k = 1 è disegnaCamera, uguale)
  function disegnaBottiglia(c, Wv, Hv, b, piu = 1) {     // piu: l'avvicinamento lento mentre parla la voce (1 = fermo)
    c.fillStyle = '#000'; c.fillRect(0, 0, Wv, Hv);
    const img = camere[vN.camera]; if (!img) return;
    const P = posaCamera(Wv, Hv, img, vN), iw = img.width * P.sc, ih = img.height * P.sc, Bx = P.ox + PUNTO_VETRO[0] * iw, By = P.oy + PUNTO_VETRO[1] * ih;
    const k = 1 - Math.pow(1 - b, 3), s = (1 + (BOT_S0 - 1) * (1 - k)) * piu, Ax = Wv / 2 + (Bx - Wv / 2) * k, Ay = Hv / 2 + (By - Hv / 2) * k;
    c.save(); c.setTransform(DPR * s, 0, 0, DPR * s, DPR * (Ax - s * Bx), DPR * (Ay - s * By)); c.drawImage(img, P.ox, P.oy, iw, ih); c.restore();
    const buio = 1 - piuLiscio(b / 0.6);
    if (buio > 0.002) { c.fillStyle = `rgba(0,0,0,${buio.toFixed(3)})`; c.fillRect(0, 0, Wv, Hv); }
  }
  // un passo del viaggio nel 1893; true = ridisegnare al prossimo fotogramma
  // 1 · «LA STESSA PIETRA» (28/11 sera, scelta di Franco tra tre idee, piani/nicchie/passaggio-1893.html: «Proviamo con la 1. e vediamo come viene»; bocciato il
  // primo passaggio, lo zoom nel buio: «La transizione tra la nicchia e l'animazione non è il massimo»). La nicchia e il filmato hanno la stessa figura: una cosa
  // in piedi sulla pietra e sotto «1893». La camera scende sulla nicchia finché il suo piano cade sul piede del bicchiere e la data incisa sul posto della data
  // del filmato; la data incisa è il punto fermo della spinta: resta sempre sulla sua pietra, cresce con la camera (meno della pietra), si schiarisce e diventa
  // la data dritta. Intorno la nicchia perde il colore, il buio stringe fuori dall'apertura (la pietra sotto resta) e il primo fotogramma del bicchiere, in
  // bianco e nero, le sale sopra fermo al suo posto. Poi il filmato parte. Collaudo: ?vai=5&t=0..2000.
  const PAV_1893 = 977, PIEDE = 0.844;         // il piano della nicchia del 1893 in stanza.jpg (misurato); il piede del bicchiere nel filmato (frazione dell'altezza)
  const dataIncisa = viaggio.querySelector('.data-incisa');
  // il basamento scuro (Franco, 28/11: «scurisci proprio tutto il basamento, quello su cui poggia il bicchiere»): sul fotogramma del bicchiere, dal piano di pietra
  // in giù il buio sale fino all'88% (il piede del bicchiere resta appena visibile; la data, sopra, resta chiara). Nel passaggio e per tutto il filmato.
  function scurisciBase(c, x, y, w, h) {
    const y0 = y + 0.785 * h, y1 = y + 0.86 * h, g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.88)'); c.fillStyle = g; c.fillRect(x, y0, w, y + h - y0);
  }
  function pietra(c, Wv, Hv, Tv, F, u) {
    const n = vN, fh = BH * F.sc, e = piuLiscio(u);
    const P0x = Tv.ox + n.gx * Tv.sc, P0y = Tv.oy + n.gy * Tv.sc, Dx = F.ox + BW * F.sc / 2, Dy = F.oy + DATA_Y * fh;
    const zFine = (DATA_Y - PIEDE) * fh / ((n.gy - PAV_1893) * Tv.sc);   // fra il piano e la data ci sono 37 px di pietra: diventano la distanza fra piede e data
    const z = Math.exp(Math.log(zFine) * e), Px = P0x + (Dx - P0x) * e, Py = P0y + (Dy - P0y) * e;
    c.save(); c.setTransform(DPR * z, 0, 0, DPR * z, DPR * (Px - z * P0x), DPR * (Py - z * P0y));
    bicAlfa = 1 - piuLiscio(clamp(u * 1.6));
    stanzaFerma(c, Wv, Hv, Tv); luceNicchia(c, Tv, n, 1); penombra(c, Wv, Hv, Tv, LUCE_STANZA);
    bicAlfa = 1;
    // le altre date incise (nella stanza stanno sulla pagina, sotto il viaggio) restano al loro posto e se ne vanno piano, invece di sparire al tocco
    const ga = 1 - liscio(0, 0.3, u);
    if (ga > 0.01) {
      c.font = '600 15px Georgia, "Times New Roman", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; if ('letterSpacing' in c) c.letterSpacing = '2.4px';
      NICCHIE.forEach(m => { if (m === n) return; const x = Tv.ox + m.gx * Tv.sc + 1.2, y = Tv.oy + m.gy * Tv.sc;
        c.globalAlpha = ga; c.fillStyle = 'rgba(255,196,128,.46)'; c.fillText(m.gesso, x, y + 1); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(m.gesso, x, y - 1); c.fillStyle = 'rgba(34,16,5,.82)'; c.fillText(m.gesso, x, y); });
      c.globalAlpha = 1; if ('letterSpacing' in c) c.letterSpacing = '0px';
    }
    c.restore();
    // il colore se ne va (fusione «saturation» con un grigio: resta la luce, sparisce la tinta), verso il bianco e nero del 1893
    const ds = liscio(0.25, 0.85, u);
    if (ds > 0.002) { c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = ds; c.fillStyle = '#808080'; c.fillRect(0, 0, Wv, Hv); c.restore(); }
    // il buio stringe fuori dall'apertura della nicchia; la pietra sotto, dove sta la data, resta
    const vg = 0.88 * liscio(0.2, 0.9, u);
    if (vg > 0.002) {
      const cx = Px + z * (Tv.ox + n.x * Tv.sc - P0x), cy = Py + z * (Tv.oy + PAV_1893 * Tv.sc - P0y), r = z * n.w * Tv.sc;
      c.save(); c.translate(cx, cy); c.scale(1, 1.3);
      const g = c.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 1.45); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${vg.toFixed(3)})`);
      c.fillStyle = g; c.fillRect(-Wv * 4, -Hv * 4, Wv * 8, Hv * 8); c.restore();
    }
    // il primo fotogramma del bicchiere sale sopra, fermo al suo posto (la spinta lì rallenta fino a fermarsi), con il basamento già scuro
    // un breve oscuramento (Franco, 29/11: «un breve oscuramento da fade out e fade in nella transizione tra la nicchia e il calice»; prima la nicchia sfumava
    // direttamente nel bicchiere): la nicchia va nel nero in 0,4 s, nel nero cambia la scena, il calice sale dal nero in 0,4 s. La data resta, sopra il nero.
    const fuori = liscio(0.55, 0.75, u), dentro = liscio(0.8, 1, u), img = camere[n.primo];
    if (fuori > 0.002) { c.fillStyle = `rgba(0,0,0,${fuori.toFixed(3)})`; c.fillRect(0, 0, Wv, Hv); }
    if (u >= 0.775) {
      c.fillStyle = '#000'; c.fillRect(0, 0, Wv, Hv);
      if (img) { c.drawImage(img, F.ox, F.oy, BW * F.sc, fh); scurisciBase(c, F.ox, F.oy, BW * F.sc, fh); }
      if (dentro < 1) { c.fillStyle = `rgba(0,0,0,${(1 - dentro).toFixed(3)})`; c.fillRect(0, 0, Wv, Hv); }
    }
    // la data: sempre sul punto fermo; da incisa (come le date della stanza) diventa la data chiara del filmato
    const fsF = Math.max(14, fh * DATA_H), fsz = 15 * Math.exp(Math.log(fsF / 15) * e), ls = (0.16 - 0.1 * e).toFixed(3) + 'em', k = liscio(0.35, 0.95, u);
    for (const el of [dataIncisa, dataDritta]) Object.assign(el.style, { left: Px + 'px', top: Py + 'px', fontSize: fsz.toFixed(2) + 'px', letterSpacing: ls, paddingLeft: ls });
    if (dataDritta.textContent !== '1893') dataDritta.textContent = '1893';
    dataIncisa.style.opacity = (1 - k).toFixed(3); dataDritta.style.opacity = k.toFixed(3);
    datePos = '';
  }
  function passoBicchiere(c, Wv, Hv, t, Tv) {
    const v = bicchiere, F = posaBicchiere(Wv, Hv), fw = BW * F.sc, fh = BH * F.sc;
    if (t < G0) { pietra(c, Wv, Hv, Tv, F, t / G0); bic.stato = { fase: 'pietra', u: +(t / G0).toFixed(2) }; return true; }
    // 2 · il bicchiere: il tempo è quello del filmato (partito al tocco, con la voce dentro), così date, versate e parole restano insieme anche se il filmato si inceppa
    if (!bic.avviato) {
      bic.avviato = true; colonna.classList.add('in-bicchiere'); torna.inert = false;
      dataIncisa.style.opacity = 0; dataDritta.style.letterSpacing = ''; dataDritta.style.paddingLeft = ''; datePos = '';
      if (T_FISSO === null) accendiSalta(4500);
    }
    let vt;
    if (T_FISSO !== null) { vt = Math.min(t / 1000, B_DUR - 0.05); if (v.readyState >= 1 && !v.seeking && Math.abs(v.currentTime - vt) > 0.02) v.currentTime = vt; }
    else vt = v.currentTime;
    const usaFilm = v.readyState >= 2 && (T_FISSO !== null || vt > 0.04);
    if (T_FISSO !== null) bic.tPass = t >= PASS0 * 1000 ? PASS0 * 1000 : null;
    else if (bic.tPass === null && (vt >= PASS0 || v.ended || bic.no || (!usaFilm && t - G0 > ATTESA_BIC))) bic.tPass = t;
    const q = bic.tPass === null ? 0 : clamp((t - bic.tPass) / PASS_MS);
    if (q < 1) {
      // il bicchiere sale dal buio; alla fine la camera entra nello scuro del vino (sempre più svelta) e tutto va nel nero
      const aG = 1, z = Math.exp(Math.log(PASS_Z) * q * q), k = piuLiscio(q);   // (il bicchiere è già salito nella pietra)
      const px = F.ox + PUNTO_VINO[0] * fw, py = F.oy + PUNTO_VINO[1] * fh, qx = px + (Wv / 2 - px) * k, qy = py + (Hv / 2 - py) * k;
      const src = usaFilm ? v : camere[vN.primo];       // finché il filmato non va, il suo primo fotogramma (il bicchiere vuoto, fermo per 0,8 s anche nel filmato)
      if (src) { c.save(); c.globalAlpha = aG; c.setTransform(DPR * z, 0, 0, DPR * z, DPR * (qx - px * z), DPR * (qy - py * z)); c.drawImage(src, F.ox, F.oy, fw, fh); scurisciBase(c, F.ox, F.oy, fw, fh); c.restore(); }
      const buio = Math.pow(liscio(0.3, 1, q), 1.4);
      if (buio > 0.002) { c.fillStyle = `rgba(0,0,0,${buio.toFixed(3)})`; c.fillRect(0, 0, Wv, Hv); }
      aggiornaDate(vt, aG * (1 - liscio(0.1, 0.55, q)), F);
      bic.stato = { fase: q > 0 ? 'nel vino' : 'bicchiere', film: +vt.toFixed(2), filmVero: usaFilm, passaggio: +q.toFixed(2) };
      return true;
    }
    // 3 · la bottiglia: dallo scuro la camera si allarga; resta mentre la voce dice la terza parte, avvicinandosi pianissimo; quando la voce finisce, la scheda
    nascondiDate(); colonna.classList.add('su-bottiglia');
    const b = clamp((t - bic.tPass - PASS_MS) / BOT_MS), h0 = PASS0 + (PASS_MS + BOT_MS) / 1000;
    if (!bic.salto) bic.piu = 1 + BOT_PIU * liscio(h0, VOCE_FINE, vt);   // dopo un salto la bottiglia resta dov'era arrivata
    disegnaBottiglia(c, Wv, Hv, b, bic.piu || 1);
    const finita = bic.salto || bic.no || v.ended || vt >= VOCE_FINE;
    if (finita && b > 0.55 && !colonna.classList.contains('arrivata')) { arriva(); colonna.classList.remove('in-bicchiere'); silenzio.hidden = true; }
    bic.stato = { fase: 'bottiglia', bottiglia: +b.toFixed(2), film: +vt.toFixed(2), voce: !finita, suono: !v.muted };
    return !(colonna.classList.contains('arrivata') && b >= 1);
  }
  // un tocco durante il bicchiere o la bottiglia: la voce si spegne in un quarto di secondo (sull'iPhone il volume non si comanda e si ferma e basta),
  // la camera entra subito nel vino (se non c'era già) e arriva la scheda
  function saltaBicchiere() {
    if (!bic || !bic.avviato || bic.salto || T_FISSO !== null) return;
    bic.salto = true; salta.classList.remove('vivo');
    if (bic.tPass === null) bic.tPass = performance.now() - vT0;
    const v0 = bicchiere.volume, t0 = performance.now(), giu = () => { const k = clamp((performance.now() - t0) / 250); bicchiere.volume = v0 * (1 - k); if (k < 1) requestAnimationFrame(giu); else bicchiere.pause(); };
    giu();
  }

  function arriva() {
    if (colonna.classList.contains('arrivata')) return;
    colonna.classList.add('arrivata'); colonna.classList.toggle('intera', !!vN.intero); carta.inert = false; torna.inert = false;   // intera: la scheda appoggiata al fondo (stanza.css)
    if (T_FISSO === null) torna.focus({ preventScroll: true });
    setTimeout(scriviFirma, POCO ? 0 : 450);              // la scheda compare (0,6 s), e la penna parte
    iniziaScritta(vN);                                     // e sull'immagine la mano di Nives scrive la sua voce
    suonaMusica(vN);                                       // e parte la musica della stanza
    impaginaScheda();                                      // la scheda finisce con la riga del quaderno (il taglio pulito)
  }
  // IL TAGLIO PULITO (1/12/2026, Franco: «altre idee per la scritta tagliata in basso nella scheda che potrebbe disturbare un po'?»; scelta la 1: «Dai, vediamo
  // la 1»): nelle stanze intere, a riposo, la scheda finisce esattamente con la riga del quaderno (Annata / Chi, la firma di Nives) e sotto non spunta mezzo
  // titolo. Lo spazio vuoto sopra la scheda si allunga o si accorcia finché il fondo della riga cade a GAP_RIGA dal fondo dello schermo (il suo margine: il
  // titolo comincia proprio sul bordo). Il resto arriva scorrendo o con il mirino blu (mirino.js). Telefono di traverso: la scheda è il pannello a destra, niente.
  // Officina (css-layout): nessun modo solo CSS per allineare la fine di un blocco al fondo del contenitore; si misura, e si rimisura con un ResizeObserver
  // sulla scheda (anche quando la barra del browser del telefono entra o esce), non solo al resize della finestra.
  const GAP_RIGA = 14, TRAVERSO = matchMedia('(orientation: landscape) and (max-height: 500px) and (max-width: 899px)');
  function impaginaScheda() {
    const vuoto = carta.querySelector('.vuoto'), rq = carta.querySelector('.riga-quad');
    if (!vuoto || !rq) return;
    vuoto.style.height = '';
    if (!colonna.classList.contains('intera') || !colonna.classList.contains('arrivata') || TRAVERSO.matches) return;
    const fondo = rq.getBoundingClientRect().bottom - carta.getBoundingClientRect().top + carta.scrollTop;
    vuoto.style.height = Math.max(0, vuoto.offsetHeight + (carta.clientHeight - GAP_RIGA) - fondo).toFixed(0) + 'px';
  }
  let altaCarta = 0;
  new ResizeObserver(() => { if (carta.clientHeight !== altaCarta) { altaCarta = carta.clientHeight; impaginaScheda(); } }).observe(carta);

  // le camere arrivano per conto loro: se una non c'è ancora, la si disegna appena arriva
  // dove sta l'immagine della camera: il soggetto (fuoco) nella parte che la scheda lascia libera, cioè il 60% alto (di traverso, la metà sinistra)
  // (giudice, 24/11: la scheda copriva la bottiglia). intera = l'immagine tutta dentro quella parte (la bottiglia del 1893 sul nero)
  // 30/11/2026: provati e TOLTI il tunnel a tutta altezza che saliva al suo posto («si alza come un muro») e il fondo sfocato sotto («un brulicare schifoso»):
  // la camera sta nel 60% alto come sempre (Franco: «nel filmato era giusto e non so che merda hai aggiunto»).
  const altoCorsa = () => null;   // con intero: true (la riga della nicchia) tunnel e stanza si vedono interi, a tutta altezza (Franco, 30/11: «metti quello che ho scaricato nelle sue misure ed esatto come è»)
  function posaCamera(Wv, Hv, img, n, fu, alto) {
    const largo = Wv > Hv, Rw = largo ? Wv * 0.5 : Wv, Rh = largo ? Hv : Hv * (alto || (n.intero ? 1 : 0.6)), [fx, fy] = fu || n.fuoco || [0.5, 0.5];
    // la bottiglia del 1893 grande e al centro (Franco, 28/11: «Alla fine la bottiglia di vino appare troppo piccola e in alto. Meglio più grande e centrale»):
    // più grande possibile, e il fondo della bottiglia finisce 18 px sopra la prima riga della scheda (Franco: «Stacca un po' la bottiglia dalla scritta RAVA
    // GIOVANNI solo, perché si toccano»). Nell'immagine la bottiglia va dal 7,4% al 92,5% dell'altezza. Di traverso resta a sinistra, con la scheda a destra.
    if (n.intera && !largo) {
      // 1/12, Franco: «Abbassa adesso solo di 2 mm o 3 le scritte in basso che in cima toccano il fondo della bottiglia»: la scheda scende di 10 px (stanza.css,
      // .bottiglia-sola) e la bottiglia resta dov'era, quindi fra il fondo e la prima riga 28 px invece di 18
      const chi = carta.querySelector('.chi'), giu = chi ? chi.getBoundingClientRect().top - colonna.getBoundingClientRect().top - 28 : Hv * 0.72;
      // 1/12/2026, Franco: «abbassi la Bottiglia del 1893… Adesso è troppo in alto per i miei gusti»: il fondo resta sopra la scheda, quindi la bocca scende
      // di un 7% dello schermo sotto il tasto «Torna» (prima toccava il tasto) e la bottiglia è un poco più piccola
      const cima = 64 + 0.07 * Hv;
      const sc = Math.min(Wv * 0.96 / img.width, Hv * 0.95 / img.height, (giu - cima) / 0.851 / img.height), ih = img.height * sc;
      return { sc, ox: (Wv - img.width * sc) / 2, oy: giu - 0.925 * ih, cx: Wv / 2, cy: giu - 0.46 * ih };
    }
    if (n.intera) { const sc = Math.min(Rw / img.width, Rh / img.height) * 0.94; return { sc, ox: (Rw - img.width * sc) / 2, oy: (Rh - img.height * sc) / 2 + (largo ? 0 : 10), cx: Rw / 2, cy: Rh / 2 }; }
    const sc = Math.max(Rw / img.width, Rh / img.height, largo ? 0 : Wv / img.width), iw = img.width * sc, ih = img.height * sc;
    return { sc, ox: clamp(Rw / 2 - fx * iw, Rw - iw, 0), oy: clamp(Rh / 2 - fy * ih, Rh - ih, 0), cx: Rw / 2, cy: Rh / 2 };
  }
  // IL FILMATO DELLA CAMERA (26/11, la Freisa): durante il tunnel c'è l'immagine ferma; quando la camera si posa il filmato parte e le sfuma sopra (il suo
  // primo fotogramma è la stessa immagine), va una volta e resta sull'ultimo fotogramma; rientrando nella camera riparte da capo. Chi ha chiesto meno
  // movimento, o un telefono che non lo lascia partire, vede l'immagine ferma. Prove: ?film=no (solo l'immagine), ?film=12.5 (fermo a quel secondo)
  const film = viaggio.querySelector('.film');
  const FILM_Q = Q.get('film'), FILM_FISSO = FILM_Q && FILM_Q !== 'no' ? +FILM_Q : null;
  let filmVia = false, filmSu = 0, filmNo = false;   // filmVia: la camera si è posata; filmSu: quando è comparso il primo fotogramma che si muove; filmNo: non parte
  const conFilm = n => !!(n && n.film) && !POCO && FILM_Q !== 'no';
  film.addEventListener('error', () => { filmNo = true; });
  function preparaFilm(n) {
    filmVia = false; filmSu = 0; filmNo = false;
    if (!conFilm(n)) { film.pause(); return; }
    if (film.getAttribute('src') !== n.film) film.src = n.film;   // si scarica solo quando si apre la sua nicchia
    film.muted = true; film.preload = 'auto';
    if (film.readyState >= 1) film.currentTime = 0;
    if (FILM_FISSO !== null) return;
    // il primo play() parte dal tocco sulla nicchia: sui telefoni a risparmio energetico un filmato muto parte solo così; poi aspetta la camera
    const p = film.play(); if (p) p.then(() => { if (!filmVia) { film.pause(); film.currentTime = 0; } }).catch(() => {});
  }
  function avviaFilm() {
    filmVia = true;
    if (!conFilm(vN)) return;
    if (FILM_FISSO !== null) {
      const vai = () => { film.addEventListener('seeked', () => { filmSu = 1; ridisegnaCamera(); }, { once: true }); film.currentTime = Math.min(FILM_FISSO, film.duration - 0.05); };
      if (film.readyState >= 1) vai(); else film.addEventListener('loadedmetadata', vai, { once: true });
      return;
    }
    if (film.currentTime) film.currentTime = 0;           // se è già all'inizio niente salto: il salto fa ricaricare e ritarda la partenza (27/11)
    const p = film.play(); if (p) p.catch(() => { filmNo = true; });
  }
  // quanto si vede il filmato sopra l'immagine ferma: 0 finché non si muove, poi sale in 0,3 s (27/11, Franco: «tra l'immagine statica in fondo al tunnel e
  // l'animazione passa pure troppo tempo»: prima mezzo secondo, e il tunnel finiva con 1-1,5 s fermi, che ora si saltano con tunnelMs)
  function alfaFilm() {
    if (!filmVia || filmNo || !conFilm(vN) || film.readyState < 2) return 0;
    if (FILM_FISSO !== null) return filmSu ? 1 : 0;
    if (!filmSu) { if (film.paused || film.currentTime <= 0) return 0; filmSu = performance.now(); }
    return piuLiscio((performance.now() - filmSu) / 300);
  }
  // si continua a disegnare finché il filmato deve ancora partire, va, o sta sfumando; finito, resta l'ultimo fotogramma
  // la camera del filmato si avvicina e l'etichetta scende (dal fondo a 0,83 dell'altezza fino a 0,96): l'inquadratura scende con lei, piano, da fuoco
  // a fuocoFine, così resta sopra la scheda fino all'ultimo fotogramma (26/11: sul telefono alla fine si vedeva solo «RAVA»)
  const fuocoFilm = () => { const f0 = vN.fuoco || [0.5, 0.5], f1 = vN.fuocoFine || f0, k = film.duration ? liscio(0, film.duration, film.currentTime) : 0; return [f0[0] + (f1[0] - f0[0]) * k, f0[1] + (f1[1] - f0[1]) * k]; };
  const filmVivo = () => filmVia && conFilm(vN) && !filmNo && FILM_FISSO === null && (!film.ended || performance.now() - filmSu < 600);
  const ridisegnaCamera = () => { if (!colonna.classList.contains('arrivata')) return; tctx.setTransform(DPR, 0, 0, DPR, 0, 0); tctx.fillStyle = '#0b0806'; tctx.fillRect(0, 0, vW, vH); disegnaCamera(tctx, vW, vH, 1, 1); };

  // il filmato della stanza da solo, sopra l'ultimo tratto del tunnel (vedi passoViaggio, SOVRA_FILM e SALTO_FILM)
  const SOVRA_FILM = 500, SALTO_FILM = 200, BUIO_PICCO = 0.92, BUIO_SU = 400, BUIO_GIU = 600;   // 29/11, Franco: «il fade out e fade in di transizione tra la fine del tunnel e la bottiglia deve essere più lungo» (prima 170 e 260 ms, picco 0.88)
  const saltoConFilm = () => corsaVia && conCorsa(vN) && conFilm(vN) && T_FISSO === null;
  // il buio intorno al cambio: sale in BUIO_SU ms fino a BUIO_PICCO, il cambio avviene al buio, poi scende in BUIO_GIU ms (un secondo in tutto dal 29/11)
  function oscuraSalto(c, Wv, Hv, t) {
    if (!(conCorsa(vN) && conFilm(vN)) || vN.senzaBuio) return;   // anche col tempo fermo (?t=ms), così il buio si può fotografare istante per istante
    // senzaBuio (29/11, Franco sulle Due nicchie: «c'è una transizione alla fine prima della bottiglia che andrebbe tolta perché siamo già nella stanza»):
    // il tunnel finisce sulla stessa inquadratura del filmato della camera, quindi niente buio; il filmato sale sopra il tunnel in 0,3 s (alfaFilm)
    const d = t - (T_CAM - SALTO_FILM);
    const b = d < -BUIO_SU || d > BUIO_GIU ? 0 : d <= 0 ? BUIO_PICCO * piuLiscio((d + BUIO_SU) / BUIO_SU) : BUIO_PICCO * (1 - piuLiscio(d / BUIO_GIU));
    if (b > 0.002) { c.fillStyle = `rgba(11,8,6,${b.toFixed(3)})`; c.fillRect(0, 0, Wv, Hv); }
  }
  function disegnaSoloFilm(c, Wv, Hv, a) {
    if (film.readyState < 2) return;
    const F = posaCamera(Wv, Hv, { width: film.videoWidth, height: film.videoHeight }, vN, fuocoFilm(), altoCorsa()), fw = film.videoWidth * F.sc, fh = film.videoHeight * F.sc;
    c.globalAlpha = a; c.drawImage(film, F.ox, F.oy, fw, fh); veloViaggio(c, Wv, Hv, veloK());
    if (F.oy + fh < Hv) { const g = c.createLinearGradient(0, F.oy + fh - 70, 0, F.oy + fh); g.addColorStop(0, 'rgba(11,8,6,0)'); g.addColorStop(1, 'rgba(11,8,6,1)'); c.fillStyle = g; c.fillRect(F.ox, F.oy + fh - 70, fw, 70); }
    c.globalAlpha = 1;
  }
  function disegnaCamera(c, Wv, Hv, scala, luce) {
    const vCam = camere[vN.camera];
    if (!vCam) return;
    const P = posaCamera(Wv, Hv, vCam, vN, null, altoCorsa()), iw = vCam.width * P.sc, ih = vCam.height * P.sc;
    if (vN.intera) { c.fillStyle = '#000'; c.fillRect(0, 0, Wv, Hv); }   // la bottiglia del 1893 è su un nero pieno: niente riquadro più chiaro intorno
    c.save(); c.translate(P.cx, P.cy); c.scale(scala, scala); c.translate(-P.cx, -P.cy);
    const a = alfaFilm();
    let fine = P.oy + ih, x0 = P.ox, lw = iw;
    if (a < 1) c.drawImage(vCam, P.ox, P.oy, iw, ih);
    if (a > 0) {   // il filmato nello stesso posto, con le sue misure (928 × 1664, appena diverse dall'immagine); a filmato pieno l'immagine sotto non serve più
      const F = posaCamera(Wv, Hv, { width: film.videoWidth, height: film.videoHeight }, vN, fuocoFilm(), altoCorsa()), fw = film.videoWidth * F.sc, fh = film.videoHeight * F.sc;
      c.globalAlpha = a; c.drawImage(film, F.ox, F.oy, fw, fh); c.globalAlpha = 1;
      if (a >= 1) { fine = F.oy + fh; x0 = F.ox; lw = fw; } else { fine = Math.max(fine, F.oy + fh); x0 = Math.min(x0, F.ox); lw = Math.max(iw, fw); }
    }
    // dove l'immagine finisce prima del fondo, sfuma nel buio (sotto c'è la scheda)
    if (fine < Hv) { const g = c.createLinearGradient(0, fine - 70, 0, fine); g.addColorStop(0, 'rgba(11,8,6,0)'); g.addColorStop(1, 'rgba(11,8,6,1)'); c.fillStyle = g; c.fillRect(x0, fine - 70, lw, 70); }
    c.restore();
    veloViaggio(c, Wv, Hv, veloK());
    if (luce < 1) { c.fillStyle = `rgba(11,8,6,${(1 - luce).toFixed(3)})`; c.fillRect(0, 0, Wv, Hv); }
  }

  // la firma che si scrive: ogni tratto si traccia dopo il precedente, a velocità di penna; fra una parola e l'altra la penna si alza un attimo
  let firmaPezzi = null, firmaTot = 0, firmaRaf = 0;
  const firmaSVG = () => `<svg class="mano" viewBox="${FIRMA.vb}" role="img" aria-label="Ramellino Nives"><g fill="none" stroke="#25304a" stroke-width="46" stroke-linecap="round" stroke-linejoin="round">${FIRMA.tratti.map(t => `<path transform="translate(${t.x} 0)" d="${t.d}"/>`).join('')}</g></svg>`;
  function preparaFirma() {
    cancelAnimationFrame(firmaRaf); firmaPezzi = null; firmaTot = 0;
    const svg = carta.querySelector('.mano'); if (!svg) return;
    firmaPezzi = [...svg.querySelectorAll('path')].map((el, i) => {
      const l = el.getTotalLength(), pausa = i === 0 ? 0 : FIRMA.tratti[i].parola ? 1100 : 140;
      el.style.strokeDasharray = `${l} ${l + 1}`; el.style.strokeDashoffset = l; firmaTot += pausa + l;
      return { el, l, pausa };
    });
    firma(0);
  }
  function firma(p) {                                     // p da 0 a 1: quanta firma è scritta
    if (!firmaPezzi) return;
    let L = clamp(p) * firmaTot;
    for (const s of firmaPezzi) { L -= s.pausa; const v = clamp(L / s.l); s.el.style.strokeDashoffset = (s.l * (1 - v)).toFixed(1); s.el.style.opacity = v > 0 ? 1 : 0; L -= s.l; }   // opacity: il tratto non ancora scritto lasciava un puntino (la punta tonda)
  }
  function scriviFirma() {
    if (!firmaPezzi) return;
    if (Q.has('firma')) return firma(+Q.get('firma'));    // collaudo: ?firma=0.5 ferma la scrittura a metà
    if (POCO) return firma(1);
    const t0 = performance.now(), DUR = 2600;
    const passo = now => { const x = clamp((now - t0) / DUR); firma(0.5 - 0.5 * Math.cos(Math.PI * x)); if (x < 1) firmaRaf = requestAnimationFrame(passo); };
    firmaRaf = requestAnimationFrame(passo);
  }

  // LA MANO DI NIVES (27/11 sera, scelta di Franco; vedi lo stile .scritta): le frasi della voce scritte sull'immagine, una alla volta, con la penna della firma.
  // Ogni frase: si scrive (290 ms a parola), resta il tempo di leggerla (52 ms a lettera, almeno 2,4 s), sfuma in 0,7 s; l'ultima resta. Un tocco finisce la frase
  // che si sta scrivendo, o passa alla dopo. Meno movimento: le frasi compaiono già scritte. Zona: n.scrittaZona [x0, y0, x1, y1] in frazioni della colonna.
  // Collaudo: ?vai=2&t=9000&scritta=ms ferma la scrittura a quel punto (ms dall'inizio della prima frase).
  const scritta = viaggio.querySelector('.scritta'), scrittaSvg = scritta.querySelector('svg'), scrittaChi = scritta.querySelector('.scritta-chi');
  // più leggibili (29/11; parole di Franco nello stile, «PIÙ LEGGIBILI»; scelta la striscia: «Direi la 1»): una striscia scura leggera dietro la scritta (?scr=no la spegne)
  const striscia = Q.get('scr') !== 'no' ? document.createElement('div') : null;
  if (striscia) { striscia.className = 'striscia-scritta'; striscia.setAttribute('aria-hidden', 'true'); scritta.after(striscia); scritta.parentNode.classList.add('con-striscia'); }
  const voci = {}, RITARDO_SCR = 500, ZONA_SCR = [0.05, 0.11, 0.95, 0.37];
  let scr = null, scrRaf = 0;
  // i tratti arrivano con uno <script> (voci/<annata>.js), che funziona anche con la pagina aperta dal computer, dove fetch di un file locale non va
  const voceDi = an => voci[an] || (voci[an] = new Promise(ok => { const s = document.createElement('script'); s.src = qui('voci/' + an + '.js'); s.onload = () => ok((window.VOCI_NIVES || {})[an] || null); s.onerror = () => ok(null); document.head.appendChild(s); }));
  const tempoScritta = () => (Q.has('scritta') ? +Q.get('scritta') : performance.now() - scr.t0);
  // LA FINE DELLA VOCE (1/12/2026): il mirino blu delle stanze compare quando Nives ha finito di parlare (proposta di Claude, Franco: «Si»), per non disturbare
  // la scritta a mano. voceDura (nella riga del vino) = i secondi della voce sola; la voce parte con la scrittura (RITARDO_SCR dopo la musica). Evento nives:voce.
  let voceVia = true, voceT = 0;
  const segnaVoce = finita => { voceVia = finita; dispatchEvent(new Event('nives:voce')); };
  function fermaScritta() { cancelAnimationFrame(scrRaf); scr = null; scritta.classList.remove('pronta'); clearTimeout(voceT); voceVia = true; }
  function iniziaScritta(n) {
    fermaScritta();
    const v = n && n.vino !== undefined ? VINI[n.vino] : null;
    if (!v || !v.voce) return;
    if (v.voceDura && T_FISSO === null) { segnaVoce(false); voceT = setTimeout(() => segnaVoce(true), RITARDO_SCR + (v.voceDura + 3) * 1000); }   // di riserva, se la scritta non parte
    const z = n.scrittaZona || ZONA_SCR;
    Object.assign(scritta.style, { left: z[0] * 100 + '%', top: z[1] * 100 + '%', width: (z[2] - z[0]) * 100 + '%', height: (z[3] - z[1]) * 100 + '%' });
    const mio = { tempi: v.voceTempi }; scr = mio;
    voceDi(v.annata).then(d => {
      if (scr !== mio || !d) return;
      mio.d = d; scrittaChi.textContent = 'Nives, a suo padre Tullio (1906-1991)';
      impaginaScritta(); mio.t0 = performance.now() + RITARDO_SCR;
      if (!voceVia) { clearTimeout(voceT); voceT = setTimeout(() => segnaVoce(true), RITARDO_SCR + v.voceDura * 1000); }
      scritta.classList.add('pronta'); passoScritta();
    });
  }
  // va a capo secondo la larghezza di adesso, con la scrittura più grande che entra nella zona (da 44 a 26 px); ogni tratto è un <path> con la sua lunghezza
  function impaginaScritta() {
    const d = scr.d, W = scritta.clientWidth, H = scritta.clientHeight - scrittaChi.offsetHeight - 6, NS = 'http://www.w3.org/2000/svg';
    // mg: margine interno di un terzo di lettera ai due lati (27/11, Franco: «sulla sinistra tutte le lettere sono un po' tagliate»: L, v e B sporgono a sinistra
    // del loro punto di partenza, e con il bordino uscivano dalla zona)
    const misure = em => { const k = em / 1000, mg = em * 0.33, rigaH = (d.basso - d.alto) * k * 0.86, sp = d.spazio * k * 0.8;
      let alt = 0; const pos = d.frasi.map(parole => { let x = mg, riga = 0; const p = parole.map(pa => { const w = pa.w * k; if (x > mg && x + w > W - mg) { x = mg; riga++; } const r = [x, riga]; x += w + sp; return r; }); alt = Math.max(alt, (riga + 1) * rigaH); return p; });
      return { k, rigaH, pos, alt: alt + (d.basso - d.alto) * k * 0.15 }; };
    let em = 30, m = misure(em); while (m.alt > H && em > 22) { em -= 2; m = misure(em); }   // 27/11 sera, Franco: «le scritte sono davvero troppo grosse»: da 44 a 30 px
    // il bordino nero (Franco: «meglio se le fai con un bordino nero»): il tratto allargato di 1 px, in nero, sotto il tratto chiaro
    // il riquadro del filtro in pixel della scritta, 20 px oltre ogni bordo (27/11 sera, Franco: «la prima scritta è tagliata a sinistra sulla parola vinaccioli»:
    // misurato in percentuale del riquadro di ogni frase, tagliava la v che sporge a sinistra all'inizio della seconda riga)
    scrittaSvg.innerHTML = `<defs><filter id="bordino" filterUnits="userSpaceOnUse" x="-20" y="-20" width="${W + 40}" height="${Math.ceil(m.alt) + 40}"><feMorphology in="SourceAlpha" operator="dilate" radius="2" result="largo"/>`
      + '<feFlood flood-color="#000"/><feComposite in2="largo" operator="in" result="nero"/>'
      + '<feMerge><feMergeNode in="nero"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
    scr.frasi = d.frasi.map((parole, i) => {
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'frase'); g.setAttribute('filter', 'url(#bordino)'); g.style.opacity = 0; scrittaSvg.appendChild(g);
      const pezzi = [];
      parole.forEach((pa, j) => {
        const [x, riga] = m.pos[i][j], pg = document.createElementNS(NS, 'g');
        pg.setAttribute('transform', `translate(${x.toFixed(1)} ${(-d.alto * m.k + riga * m.rigaH).toFixed(1)}) scale(${m.k})`); g.appendChild(pg);
        // la v a inizio parola parte con un trattino corto a metà altezza e sembra mozzata (27/11 sera, Franco: «la prima scritta è tagliata a sinistra sulla
        // parola vinaccioli»): le si dà l'entrata della penna dal basso a sinistra, come una v corsiva scritta a mano; in mezzo alla parola resta com'è
        pa.t.forEach(([tx, td], q) => { if (q === 0 && tx === 0 && td.startsWith('M-31 -183 C-17 -198 39 -252')) td = 'M-135 -8 C-112 -62 -70 -146 -31 -183 ' + td.slice(td.indexOf('C'));
          const el = document.createElementNS(NS, 'path'); el.setAttribute('d', td); el.setAttribute('transform', `translate(${tx} 0)`); el.style.strokeWidth = 64; pg.appendChild(el); pezzi.push({ el, pausa: q ? 30 : j ? 140 : 0 }); });
      });
      pezzi.forEach(s => { s.l = s.el.getTotalLength(); s.el.style.strokeDasharray = `${s.l} ${s.l + 1}`; s.el.style.strokeDashoffset = s.l; s.el.style.opacity = 0; });
      return { g, pezzi, scrivi: parole.length * 290 + 300, legge: Math.max(900, (d.testo[i] || '').length * 16), totL: pezzi.reduce((a, s) => a + s.l, 0), totP: pezzi.reduce((a, s) => a + s.pausa, 0) };
    });
    scrittaSvg.setAttribute('viewBox', `0 0 ${W} ${m.alt.toFixed(1)}`); scrittaSvg.style.height = m.alt + 'px';
    if (striscia) { striscia.style.top = (scritta.offsetTop - 22) + 'px'; striscia.style.height = (scrittaChi.offsetHeight + 6 + m.alt + 44).toFixed(0) + 'px'; }
    // LA VOCE CHE ACCOMPAGNA LA SCRITTURA (29/11 sera, Franco: «Faccio la voce di Nives che accompagna anche le scritte»): se il vino ha voceTempi (i secondi in
    // cui la voce comincia ogni frase, misurati sulle pause del file), ogni frase si scrive mentre Nives la dice; la penna si sbriga se la frase dopo arriva
    // prima, e la frase resta finché comincia la successiva. La voce nel file della stanza parte RITARDO_SCR dopo la musica, insieme alla scrittura.
    const vt = scr.tempi;
    if (vt && vt.length === scr.frasi.length) scr.frasi.forEach((f, i) => { f.inizio = vt[i] * 1000; if (i < vt.length - 1) { const spazio = (vt[i + 1] - vt[i]) * 1000; f.scrivi = Math.min(f.scrivi, spazio - 450 - 900); f.legge = spazio - f.scrivi - 450; } });
    else { let t = 0; scr.frasi.forEach(f => { f.inizio = t; t += f.scrivi + f.legge + 450; }); }   // ancora più corto (Franco: «se no ti da' il tempo di un'attesa inutile perché tempo per leggere ce n'è»): 16 ms a lettera, sfumatura 0,4 s, pausa 0,05 s   // 27/11, Franco: «troppo tempo tra una scritta che appare e l'altra»: lettura 32 ms a lettera (era 52), sfumatura 0,5 s, pausa 0,1 s
  }
  function passoScritta() {
    if (!scr || !scr.frasi) return;
    const e = tempoScritta(), ult = scr.frasi.length - 1;
    scr.frasi.forEach((f, i) => {
      const loc = e - f.inizio;
      const vis = loc < 0 ? 0 : i === ult || loc < f.scrivi + f.legge ? 1 : Math.max(0, 1 - (loc - f.scrivi - f.legge) / 400);
      if (+f.g.style.opacity !== vis) f.g.style.opacity = vis;
      if (vis <= 0 || f.scritta) return;
      // le pause tra i tratti prendono al massimo il 45% della frase: in una frase corta con tanti tratti superavano il tempo intero e la penna non partiva (27/11)
      const fp = Math.min(1, f.scrivi * 0.45 / Math.max(1, f.totP)), ms = (f.scrivi - f.totP * fp) / f.totL;   // ms = millisecondi per unità di tratto
      let resto = POCO ? Infinity : Math.max(0, loc);
      for (const s of f.pezzi) { resto -= s.pausa * fp; const x = clamp(resto / (s.l * ms)); s.el.style.strokeDashoffset = (s.l * (1 - x)).toFixed(1); s.el.style.opacity = x > 0 ? 1 : 0; resto -= s.l * ms; }
      if (loc >= f.scrivi || POCO) f.scritta = true;      // tutta tracciata: non si tocca più
    });
    const fine = scr.frasi[ult].inizio + scr.frasi[ult].scrivi;
    if (!Q.has('scritta') && e < fine + 800) scrRaf = requestAnimationFrame(passoScritta);
  }
  // un tocco: finisce la frase che si sta scrivendo, oppure passa alla dopo
  scritta.addEventListener('click', () => {
    if (!scr || !scr.frasi || Q.has('scritta')) return;
    const e = tempoScritta(), f = scr.frasi.find((f, i) => i < scr.frasi.length - 1 ? e >= f.inizio && e < f.inizio + f.scrivi + f.legge : e >= f.inizio && e < f.inizio + f.scrivi);
    if (!f) return;
    const loc = e - f.inizio;
    scr.t0 -= loc < f.scrivi ? f.scrivi - loc : f.inizio + f.scrivi + f.legge - e;
    cancelAnimationFrame(scrRaf); passoScritta();
  });

  function riempiCarta(n) {
    carta.classList.toggle('lunga', n.vino !== undefined); carta.scrollTop = 0; colonna.classList.remove('scorsa'); colonna.style.removeProperty('--su'); colonna.style.removeProperty('--vela'); colonna.style.removeProperty('--torna'); torna.style.pointerEvents = ''; firmaPezzi = null; cancelAnimationFrame(firmaRaf);
    if (n.tipo === 'visita') {
      carta.innerHTML = `<p class="chi">oggi · la visita</p><h2>Un’ora e mezza dentro la collina</h2>
        <p>Il libro delle rondini all’ingresso, la scala, l’infernot scavato nella pietra, le due nicchie. Tre vini al tavolo.</p>
        <p class="piccolo">Sabato e domenica, alle 10 e alle 16 · al massimo otto persone · in italiano o in inglese · 25 € a persona, vini compresi.</p>
        <div class="ordina"><button class="compra" type="button">Prenota la visita</button></div>
        <p class="sr">La voce del filmato, Nives a suo padre: «Le rondini tornano allo stesso nido, sulla stessa trave, passano il mare e il deserto, dormono in canneti che non vedrò mai, e rifanno col fango della vigna quello che l’inverno ha rotto; ma ogni primavera sono meno. Quest’anno a fine aprile la trave era ancora vuota. Il nove maggio una è entrata dall’arco e si è posata sul libro aperto, e io ho trattenuto il fiato come a undici anni. In centotrentatré anni nessuno di noi ha mai scritto il giorno che se ne vanno. L’ultima non la vedi partire. Te ne accorgi dopo, che la trave è vuota.»</p>`;
      carta.querySelector('.compra').onclick = () => vaiA(prenotaNelQuaderno);
    } else if (n.tipo === 'storia') {
      carta.innerHTML = `<p class="chi">1893 · Ramellino Giovanni</p><h2>Barbera</h2>
        <p>L’ultimo del 1893, di prima della fillossera. Rabboccato nel 1961 con il vino di Tullio.</p>
        <p class="piccolo">Non in vendita. Si vede durante la visita.</p>
        <p class="sr">La voce del figlio, Tullio, al padre Giovanni: «Padre, tu facesti l’ultimo vino della vigna vecchia, prima che la fillossera la seccasse e ne facesse legna morta. Io feci il primo della nuova, e stetti in ginocchio nella terra a innestarla sulle radici americane, le sole che reggevano. Tu il mio lo sputasti nel secchio. Io il tuo lo tenni in vita col mio. Quando moristi, il tuo vino nella bottiglia era già calato sotto la spalla, e l’aria se lo prendeva, e io ne bevvi un dito in piedi e la colmai fino al collo. Due vini versati nello stesso vetro non si separano più. Nessuno li divide. Nemmeno tu, che il mio lo sputasti.»</p>`;
    } else {
      const v = VINI[n.vino]; let q = 6;
      carta.innerHTML = `<div class="vuoto" aria-hidden="true"></div><div class="dentro">
        <div class="riga-quad"><div class="testata"><span>Annata</span><span>Chi</span></div><div class="riga"><span class="an">${v.annata}</span>${firmaSVG()}</div></div>
        <h2>${v.nome}</h2>${v.voce ? `<p class="a-chi sr">Nives, a suo padre Tullio (1906-1991)</p><p class="voce sr">${v.voce}</p>` : ''}${v.scheda.map((s, i) => `<p${i ? ' class="piccolo"' : ''}>${s}</p>`).join('')}
        <div class="ordina"><button class="passo meno" type="button" aria-label="Una bottiglia in meno">−</button><span class="quante"></span><button class="passo piu" type="button" aria-label="Una bottiglia in più">+</button>
        <button class="compra" type="button"></button></div></div>`;
      preparaFirma();
      const quante = carta.querySelector('.quante'), compra = carta.querySelector('.compra');
      const agg = () => { quante.textContent = q + (q === 1 ? ' bottiglia' : ' bottiglie'); compra.textContent = 'Ordina · ' + euro(v.prezzo * q); };
      carta.querySelector('.meno').onclick = () => { q = Math.max(1, q - 1); agg(); };
      carta.querySelector('.piu').onclick = () => { q = Math.min(36, q + 1); agg(); };
      compra.onclick = () => vaiA(() => ordinaNelQuaderno(n.vino, q));
      agg();
    }
  }
  // I TASTI DELLA SCHEDA PORTANO DAVVERO (29/11, Codex: rispondevano con una riga finta e lasciavano aperta la nicchia): si chiude la nicchia e, invece di
  // tornare nella stanza, si va nel quaderno. «Prenota la visita»: la riga vuota della visita, con il cursore nel nome. «Ordina»: la riga di quel vino, aperta,
  // con le bottiglie scelte nella stanza, e il fuoco sul suo «Ordina» (il quaderno è quaderno.js: righe .riga-q.vino nell'ordine di VINI).
  const vaiA = fn => { if (!viaggio.dataset.attivo) return; dopoChiudi = fn; indietro(); };
  function prenotaNelQuaderno() {
    const modulo = document.getElementById('visita'); if (!modulo) return;
    const nome = document.getElementById('nome'), dove = nome || modulo;
    dove.scrollIntoView({ block: 'center' });
    (nome || modulo.querySelector('.scritto') || modulo).focus({ preventScroll: true });   // già prenotata: il quaderno mostra la riga scritta
  }
  function ordinaNelQuaderno(k, q) {
    const riga = document.querySelectorAll('.vini-q .riga-q.vino')[k];
    if (!riga) { const qd = document.getElementById('quaderno'); if (qd) qd.scrollIntoView({ block: 'start' }); return; }
    riga.scrollIntoView({ block: 'center' });
    if (riga.getAttribute('aria-expanded') !== 'true') riga.click();   // il quaderno apre la sua scheda e la porta in vista
    const scheda = document.getElementById(riga.getAttribute('aria-controls'));
    const quante = scheda && scheda.querySelector('.quante'), piu = scheda && scheda.querySelector('.piu'), meno = scheda && scheda.querySelector('.meno');
    if (quante && piu && meno) for (let g = 0, n = parseInt(quante.textContent, 10); g < 40 && n !== q && n > 0; g++) { (n < q ? piu : meno).click(); n = parseInt(quante.textContent, 10); }
    const ordina = scheda && scheda.querySelector('.compra');
    (ordina || riga).focus({ preventScroll: true });
  }

  function chiudi() {
    if (!viaggio.dataset.attivo || chiudendo) return;   // un solo timer di chiusura, anche con due Esc
    viaggio.classList.add('via');
    film.pause(); filmVia = false; corsa.pause(); suonoT.pause(); musicaS.pause(); fermaScritta();
    visita.pause(); vis = null; silenzio.hidden = true; clearTimeout(saltaT);   // in-film resta fino alla fine: se no, chiudendo la Visita, la scheda affiorava
    bicchiere.pause(); bic = null; colonna.classList.remove('in-bicchiere', 'su-bottiglia'); nascondiDate(); bicchiere.hidden = true;
    const i = NICCHIE.indexOf(vN);
    sporco = true;
    chiudendo = setTimeout(() => {
      chiudendo = 0; viaggio.hidden = true; colonna.classList.remove('in-film'); delete viaggio.dataset.attivo; document.documentElement.style.overflow = '';
      // i filmati della nicchia chiusa si liberano (29/11, Codex: dopo vini, 1893 e Visita restavano cinque filmati in memoria); riaprendo, prepara* rimette l'indirizzo
      for (const v of [film, corsa, visita, bicchiere]) if (v.hasAttribute('src')) { v.removeAttribute('src'); v.load(); }
      sporco = true;
      const dopo = dopoChiudi; dopoChiudi = null;
      if (dopo) { dopo(); return; }
      // si torna nel punto della stanza da cui si era partiti, ricalcolato adesso: se il telefono si è girato, la stanza ha un'altra altezza
      const rs = scena.getBoundingClientRect();
      scrollTo(0, Math.round(rs.top + scrollY + vFr * Math.max(0, rs.height - innerHeight)));
      if (bottoni[i]) bottoni[i].focus({ preventScroll: true });
    }, 360);
  }
  // il telefono girato durante il viaggio: si rimisura e si ridisegna (la camera ferma non si deforma)
  addEventListener('resize', () => { if (!viaggio.dataset.attivo) return; misuraViaggio();
    if (vN && vN.tipo === 'visita') { velo.width = tunnel.width; velo.height = tunnel.height; posizionaVisita(); if (vis && vis.arrivata && (vis.fine || alfaVisita() >= 1) && !vis.no) return; requestAnimationFrame(passoViaggio); return; }
    if (colonna.classList.contains('arrivata')) { tctx.setTransform(DPR, 0, 0, DPR, 0, 0); disegnaCamera(tctx, vW, vH, 1, 1); } if (scr && scr.frasi) { impaginaScritta(); passoScritta(); } });
  // «Torna», Esc e Indietro fanno la stessa cosa; se la camera ha una riga nella cronologia, si torna indietro di una riga e chiude popstate
  const indietro = () => { if (!viaggio.dataset.attivo) return; if (history.state && history.state.nicchia !== undefined) history.back(); else chiudi(); };
  addEventListener('popstate', () => { if (viaggio.dataset.attivo) chiudi(); });
  torna.addEventListener('click', indietro);
  addEventListener('keydown', e => { if (e.key === 'Escape') indietro(); });
  // la rotella fuori dalla scheda (le fasce nere ai lati, sul computer) fa salire la scheda lo stesso: mai a vuoto
  // durante il filmato della Visita la rotella non scorre niente: accende «Clic per saltare» (mai a vuoto)
  // (il bicchiere del 1893 come la Visita: la rotella e il dito accendono «Tocca per saltare»)
  viaggio.addEventListener('wheel', e => { const film = colonna.classList.contains('in-film') || inBicchiere(); if (carta.contains(e.target) && !film) return; e.preventDefault(); if (film) { if (!bic || !bic.salto) accendiSalta(1500); return; } if (colonna.classList.contains('arrivata')) carta.scrollBy(0, e.deltaY * (e.deltaMode === 1 ? 16 : 1)); }, { passive: false });
  // 30/11: nelle stanze intere la stanza sale con la scheda, come una pagina (stanza.css, --su): la scheda non copre mai la bottiglia
  // foto e scheda salgono sempre insieme (lo spazio fra bottiglia e scheda resta quello dell'arrivo). Quando il collo della bottiglia (vN.collo, frazione
  // dell'altezza) arriverebbe sotto il tasto «Torna», il tasto svanisce in 24 px e ricompare risalendo (occhio fresco, 30/11: il tasto sopra il collo; con la
  // stanza fermata a quel punto, la scheda saliva sopra il piede della bottiglia). Succede solo sul telefono: sul computer la scheda finisce prima.
  carta.addEventListener('scroll', () => {
    const intera = colonna.classList.contains('intera'), max = vN && vN.collo ? Math.max(0, vN.collo * colonna.clientHeight - (torna.offsetTop + torna.offsetHeight + 16)) : Infinity;
    const via = intera && carta.scrollTop > max ? 1 : 0;   // pieno o via del tutto, mai a metà (occhio fresco: «a metà trasparenza sembra un errore»); il passaggio lo fa la transizione in stanza.css
    colonna.style.setProperty('--su', (intera ? -carta.scrollTop : 0) + 'px');
    colonna.style.setProperty('--torna', (1 - via).toFixed(3)); torna.style.pointerEvents = via > 0.5 ? 'none' : '';
    colonna.style.setProperty('--vela', intera ? Math.max(0, 1 - carta.scrollTop / 40).toFixed(3) : 1);   // la scritta a mano svanisce scorrendo (stanza.css)
    colonna.classList.toggle('scorsa', carta.scrollTop > 2);   // a riposo niente velatura in fondo: la riga del quaderno finisce pulita (stanza.css, 1/12)
  }, { passive: true });
  viaggio.addEventListener('touchmove', e => { if (!carta.contains(e.target)) e.preventDefault(); if (inBicchiere() && bic && !bic.salto) accendiSalta(1500); }, { passive: false });

  // i bottoni delle nicchie e il loro gesso
  NICCHIE.forEach((n, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'apri-nicchia'; b.disabled = true;
    b.setAttribute('aria-label', n.tipo === 'visita' ? 'La visita all’infernot, 25 euro' : n.tipo === 'storia' ? 'Il Barbera del 1893' : VINI[n.vino].nome + ' ' + VINI[n.vino].annata);
    b.addEventListener('click', () => apri(i));
    const su = () => { accesa = i; sporco = true; }, giu = () => { if (accesa === i) { accesa = -1; sporco = true; } };
    b.addEventListener('mouseenter', su); b.addEventListener('mouseleave', giu); b.addEventListener('focus', su); b.addEventListener('blur', giu);
    const g = document.createElement('span'); g.className = 'gesso'; g.textContent = n.gesso; g.style.opacity = 0;
    strato.append(b, g); bottoni.push(b); gessi.push(g);
  });

  // LE FOTO DELLE NICCHIE E LE TELE DELLA SALA SI PREPARANO QUANDO LA STANZA SI AVVICINA (29/11, Codex: sette foto, circa 2 MB, scaricate prima del primo tocco
  // della pagina, e 15 MB di tele preparate all'avvio). Due schermi prima che la stanza entri in vista: luci delle nicchie, camere, primo fotogramma del calice,
  // poi la tela della sala alla sua misura vera e il bicchiere di luce. Aprire una nicchia le chiede comunque (caricaNicchie non scarica due volte).
  let nicchieChieste = false;
  function caricaNicchie() {
    if (nicchieChieste) return; nicchieChieste = true;
    caricaLuci();
    NICCHIE.forEach(n => { if (n.primo) carica(n.primo).then(img => { camere[n.primo] = img; }); });   // il primo fotogramma del bicchiere, piccolo
    NICCHIE.forEach(n => carica(n.camera).then(img => {   // le camere non fanno aspettare la stanza; se una arriva a viaggio finito, si disegna allora
      camere[n.camera] = img;
      if (img && viaggio.dataset.attivo && vN === n && n.tipo !== 'visita' && colonna.classList.contains('arrivata')) { tctx.setTransform(DPR, 0, 0, DPR, 0, 0); disegnaCamera(tctx, vW, vH, 1, 1); }
    }));
  }
  function avvicina() {
    if (vicina) return; vicina = true;
    caricaNicchie();
    if (stanza) misura();                                 // la tela della sala alla sua misura e il bicchiere di luce (se la stanza è già scaricata)
  }
  if ('IntersectionObserver' in window && P_FISSO === null && !Q.has('vai')) {
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); avvicina(); } }, { rootMargin: '200% 0px' });
    io.observe(scena);
  } else avvicina();                                      // le prove con la stanza ferma (?ps=, ?vai=) la vogliono subito
  Promise.all([carica('stanza.jpg'), DOPO_FILM ? null : carica('ultimo.jpg'), carica('giro-pano.jpg')]).then(([s, u, gp]) => {
    if (!s || !gp) {
      invito.hidden = false; invito.textContent = 'La stanza non si è caricata: ricarica la pagina.';
      // la scena guasta si accorcia a due schermi (29/11, Codex: restavano otto schermi con l'invito a ricaricare): l'invito si legge, poi arriva il quaderno
      scena.style.height = CSS.supports('height', '1svh') ? '200svh' : '200vh';
      return;
    }
    stanza = s; ultimo = u; giroImg = gp;
    preparaPano(); misura();
    requestAnimationFrame(disegna);
    if (Q.has('vai')) { P_FISSO = 1; sporco = true; if (DOPO_FILM) scrollTo(0, scena.getBoundingClientRect().bottom + scrollY - innerHeight); requestAnimationFrame(() => requestAnimationFrame(() => apri(clamp(+Q.get('vai'), 0, NICCHIE.length - 1)))); }
  });
  let tr = 0; new ResizeObserver(() => { clearTimeout(tr); tr = setTimeout(() => { if (stanza) misura(); }, 120); }).observe(palco);
  addEventListener('message', e => { const d = e.data; if (d && typeof d[PARAM_P] === 'number') { P_FISSO = d[PARAM_P]; sporco = true; avvicina(); } });
  window.NICCHIE = { stato: () => stato, scritteVisita: () => svStato, musica: () => ({ src: (musicaS.getAttribute('src') || '').split('/').pop(), suona: !musicaS.paused, t: +musicaS.currentTime.toFixed(2) }), metti: p => { P_FISSO = p; sporco = true; }, apri, chiudi, visita: () => vis && (vis.arrivata ? { u: 1, film: +visita.currentTime.toFixed(2), suono: !visita.muted, fine: !!vis.fine, vero: alfaVisita() >= 1 } : vis.stato),
    bicchiere: () => bic && bic.stato, voceFinita: () => voceVia };
})();
