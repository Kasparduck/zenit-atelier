// IL QUADERNO DELLA CANTINA (24/11/2026): dopo il film, la storia di Tullio continua nel quaderno che teneva Nives. Le righe dei vini di oggi le scrive
// ancora lei; il prezzo sta a matita nel margine (così il quaderno è anche l'elenco asciutto per chi ha fretta: ci portano i segnalibri «I vini» e «Visita»).
// Toccando un vino si apre la sua nicchia (una per volta, subito, senza animazioni: Franco, «Non altri movimenti se no sembra un fuoco d'artificio»).
// L'ultima riga è vuota: scriverci il proprio nome è prenotare la visita (in questa prova non parte niente: lo dice l'esito).
// Dati di fantasia, verosimili per Cella Monte (Monferrato Casalese). Le immagini dei vini sono provvisorie: tutte la nicchia del film (nicchia.jpg).
(() => {
  const INGLESE = new URLSearchParams(location.search).get('lingua') === 'en';
  const VINI = [
    { annata: 2023, nome: 'Grignolino del Monferrato Casalese', prezzo: 14,
      scheda: ['La vigna sotto il paese, che prende il sole del mattino.', 'Sei mesi in acciaio. 12,5%. 4.200 bottiglie.'],
      en: ['The vineyard below the village, which takes the morning sun.', 'Six months in steel. 12.5%. 4,200 bottles.'] },
    { annata: 2022, nome: 'Monferrato Freisa', prezzo: 16,
      scheda: ['Il bricco sopra la strada, terra di marne bianche.', 'Un anno in botte grande. 13%. 2.800 bottiglie.'],
      en: ['The hilltop above the road, on white marl.', 'A year in large casks. 13%. 2,800 bottles.'] },
    { annata: 2021, nome: 'Barbera del Monferrato', prezzo: 15,
      scheda: ['Le viti giovani della collina ripiantata.', 'Acciaio e qualche mese in botte. 13,5%. 6.000 bottiglie.'],
      en: ['The young vines of the replanted hill.', 'Steel and a few months in cask. 13.5%. 6,000 bottles.'] },
    { annata: 2020, nome: 'Barbera del Monferrato Superiore «Due nicchie»', prezzo: 28,
      scheda: ['La collina di Giovanni, ripiantata da Tullio.', 'Diciotto mesi in botte, un anno nell’infernot. 14%. 1.900 bottiglie.'],
      en: ['Giovanni’s hill, replanted by Tullio.', 'Eighteen months in cask, a year in the infernot. 14%. 1,900 bottles.'] }
  ];
  const elenco = document.querySelector('.vini-q'); if (!elenco) return;
  const euro = n => INGLESE ? '€' + n.toLocaleString('en-GB') : n.toLocaleString('it-IT') + ' €';
  const L = INGLESE
    ? { alt: 'The bottle in its stone niche', meno: 'One bottle fewer', piu: 'One bottle more', una: ' bottle', tante: ' bottles', ordina: 'Order', esito: (b, t) => `Example site: here the order for ${b}, ${t}, would go through.` }
    : { alt: 'La bottiglia nella sua nicchia di pietra', meno: 'Una bottiglia in meno', piu: 'Una bottiglia in più', una: ' bottiglia', tante: ' bottiglie', ordina: 'Ordina', esito: (b, t) => `Sito d’esempio: qui partirebbe l’ordine di ${b}, ${t}.` };
  // le scritte fisse della pagina, in inglese (la storia la sceglie lo script del film)
  if (INGLESE) {
    document.documentElement.lang = 'en';
    const metti = (sel, html) => document.querySelectorAll(sel).forEach(el => { el.innerHTML = html; });
    metti('.scorri', 'Scroll'); metti('.segno.vini', 'Wines'); metti('.segno.visita', 'Visit<small>€25</small>');
    const lingua = document.querySelector('.segno.lingua'); if (lingua) { lingua.textContent = 'Italiano'; lingua.lang = 'it'; lingua.hreflang = 'it'; lingua.href = location.pathname; }
    document.querySelectorAll('[aria-label="Il quaderno"], [aria-label="Il quaderno della cantina"]').forEach(el => el.setAttribute('aria-label', 'The cellar book'));
    metti('.intesta', 'The cellar book');
    metti('.colonne', '<span>Vintage</span><span>Who</span><span>&nbsp;</span>');
    metti('.storica .prezzo', 'not for sale');
    metti('.tua .an', 'today');
    metti('.tua .offerta', 'A visit to the infernot: an hour and a half inside the hill, three wines in the glass. <b>€25 per person.</b>');
    metti('label[for="nome"]', 'Your name'); metti('label[for="recapito"]', 'Phone or email'); metti('label[for="giorno"]', 'When'); metti('label[for="quanti"]', 'How many');
    metti('.scrivi', 'Book the visit<small>it goes in the cellar book</small>');
    metti('.piede', 'We ship within Italy and across Europe, from six bottles; free in Italy from twelve.<br>Restaurants and large orders: <a href="mailto:cantina@cantinaramellino.example">cantina@cantinaramellino.example</a><br>Cella Monte, in the Monferrato of the infernot.');
  }
  VINI.forEach((v, i) => {
    const riga = document.createElement('button');
    riga.type = 'button'; riga.className = 'riga-q vino'; riga.setAttribute('aria-expanded', 'false'); riga.setAttribute('aria-controls', 'nicchia-' + i);
    riga.innerHTML = `<span class="an">${v.annata}</span><span><span class="chi">Ramellino Nives</span><span class="nome">${v.nome}</span></span><span class="prezzo">${euro(v.prezzo)}</span>`;
    const nicchia = document.createElement('div');
    nicchia.className = 'nicchia'; nicchia.id = 'nicchia-' + i; nicchia.hidden = true;
    nicchia.innerHTML = `<img src="nicchia.jpg" alt="${L.alt}" width="720" height="538" loading="lazy">
      <div class="scheda">${(INGLESE ? v.en : v.scheda).map(t => `<p>${t}</p>`).join('')}
        <div class="ordina"><button class="passo meno" type="button" aria-label="${L.meno}">−</button><span class="quante">6${L.tante}</span><button class="passo piu" type="button" aria-label="${L.piu}">+</button>
          <button class="compra" type="button">${L.ordina} · ${euro(v.prezzo * 6)}</button></div>
        <p class="esito" hidden></p></div>`;
    let n = 6;
    const quante = nicchia.querySelector('.quante'), compra = nicchia.querySelector('.compra'), esito = nicchia.querySelector('.esito');
    const aggiorna = () => { esito.hidden = true; quante.textContent = n + (n === 1 ? L.una : L.tante); compra.textContent = L.ordina + ' · ' + euro(v.prezzo * n); };
    nicchia.querySelector('.meno').addEventListener('click', () => { n = Math.max(1, n - 1); aggiorna(); });
    nicchia.querySelector('.piu').addEventListener('click', () => { n = Math.min(36, n + 1); aggiorna(); });
    compra.addEventListener('click', () => { esito.hidden = false; esito.textContent = L.esito(quante.textContent, euro(v.prezzo * n)); });
    riga.addEventListener('click', () => {
      const aperta = riga.getAttribute('aria-expanded') === 'true';
      elenco.querySelectorAll('.vino').forEach(r => { r.setAttribute('aria-expanded', 'false'); document.getElementById(r.getAttribute('aria-controls')).hidden = true; });
      if (!aperta) {
        riga.setAttribute('aria-expanded', 'true'); nicchia.hidden = false;
        // la risposta al tocco va portata in vista (guasto già trovato nello Studio Angelicata), di colpo, senza scorrimento animato
        const alto = riga.getBoundingClientRect().top, fondo = nicchia.getBoundingClientRect().bottom;
        if (alto < 0) scrollBy(0, alto - 12); else if (fondo > innerHeight) scrollBy(0, Math.min(fondo - innerHeight + 12, alto - 12));
      }
    });
    elenco.append(riga, nicchia);
  });
  // la riga vuota: chi scrive il suo nome prenota la visita
  const tua = document.getElementById('visita');
  const giorno = tua.querySelector('#giorno'), quantiEl = tua.querySelector('#quanti'); const domani = new Date(); domani.setDate(domani.getDate() + 1); giorno.min = [domani.getFullYear(), String(domani.getMonth() + 1).padStart(2, '0'), String(domani.getDate()).padStart(2, '0')].join('-');
  // LE RIGHE D'ERRORE (29/11/2026, dai due giudici): la pagina dice sabato e domenica, al massimo otto persone, e il modulo accettava lunedì e dodici ospiti.
  // La convalida è quella del browser (required, min, max) più il giorno della settimana con setCustomValidity; le bolle del browser sono spente (noValidate) e il
  // messaggio va nella riga sotto il campo, collegata con aria-describedby solo mentre c'è. Si vede dopo che il campo è stato toccato o al primo «Prenota»,
  // e si toglie appena il campo è a posto (Officina: required-field-feedback, accessible-error-announcement, forms).
  const E = INGLESE
    ? { nome: 'Your name is missing.', recapito: 'A phone number or email is missing.', giorno: 'The day is missing.', festivo: 'Visits are on Saturdays and Sundays: choose one of those days.',
        presto: 'Choose a day from tomorrow on.', quanti: 'How many of you? Write a number.', pochi: 'At least one person.', troppi: 'At most eight people per visit.', intero: 'Write a whole number.' }
    : { nome: 'Manca il nome.', recapito: 'Manca un telefono o un’email.', giorno: 'Manca il giorno.', festivo: 'Le visite sono il sabato e la domenica: scegli uno di quei giorni.',
        presto: 'Scegli un giorno da domani in poi.', quanti: 'Quanti siete? Scrivi un numero.', pochi: 'Almeno una persona.', troppi: 'Al massimo otto persone per visita.', intero: 'Scrivi un numero intero.' };
  const messaggio = el => {
    const v = el.validity;
    if (el === giorno) { if (v.valueMissing || v.badInput) return E.giorno; if (v.rangeUnderflow) return E.presto; const g = new Date(el.value + 'T12:00').getDay(); return g === 0 || g === 6 ? '' : E.festivo; }
    if (el === quantiEl) return v.valueMissing || v.badInput ? E.quanti : v.rangeUnderflow ? E.pochi : v.rangeOverflow ? E.troppi : v.stepMismatch ? E.intero : '';
    return el.value.trim() ? '' : E[el.id];
  };
  const campi = [...tua.querySelectorAll('input')], toccati = new Set();
  const mostra = (el, msg) => {
    const riga = document.getElementById(el.dataset.errore); riga.textContent = msg; riga.hidden = !msg; el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(id => id && id !== riga.id); if (msg) ids.push(riga.id);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' ')); else el.removeAttribute('aria-describedby');
  };
  const controlla = el => { el.setCustomValidity(''); const msg = messaggio(el); el.setCustomValidity(msg); if (toccati.has(el)) mostra(el, msg); return msg; };
  campi.forEach(el => {
    el.setAttribute('aria-invalid', 'false');
    el.addEventListener('input', () => controlla(el));                                                                           // mentre si scrive: la riga (se c'è già) si toglie appena il campo è a posto
    el.addEventListener('change', () => { toccati.add(el); controlla(el); });                                                  // il giorno scelto, il numero cambiato: la riga dice subito se non va
    el.addEventListener('blur', () => { if (el.value !== el.defaultValue) toccati.add(el); if (toccati.has(el)) controlla(el); });
  });
  tua.noValidate = true;
  tua.addEventListener('submit', ev => {
    ev.preventDefault();
    const sbagliati = campi.filter(el => { toccati.add(el); return controlla(el); });
    if (sbagliati.length) { sbagliati[0].focus(); return; }
    const nome = tua.querySelector('#nome').value.trim(), quanti = quantiEl.valueAsNumber;
    const quando = new Date(giorno.value + 'T12:00').toLocaleDateString(INGLESE ? 'en-GB' : 'it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
    tua.innerHTML = `<div class="prima"><span class="an">${new Date().getFullYear()}</span><span class="chi" style="font-size:17px;font-style:italic"></span></div>
      <p class="scritto" tabindex="-1"></p>`;
    tua.querySelector('.chi').textContent = nome;
    tua.querySelector('.scritto').textContent = INGLESE
      ? `Visit to the infernot on ${quando}, ${quanti} ${quanti === 1 ? 'person' : 'people'}: ${euro(25 * quanti)}. Example site: the cantina would write to you here to confirm.`
      : `Visita all’infernot ${quando}, ${quanti} ${quanti === 1 ? 'persona' : 'persone'}: ${euro(25 * quanti)}. Sito d’esempio: qui la cantina vi scriverebbe per confermare.`;
    tua.querySelector('.scritto').focus();
  });
  // l'invio è registrato: ora si accendono campi e pulsante (nell'HTML sono spenti, così senza script il modulo non parte e non mette nome e recapito nell'indirizzo)
  tua.querySelectorAll('[disabled]').forEach(el => { el.disabled = false; });
  // i segnalibri portano al quaderno di colpo (il collegamento #quaderno / #visita lo fa da solo); se la pagina si apre già con #quaderno o #visita,
  // ci si va dopo che la scena ha preso la sua altezza vera (la calcola lo script del film dal numero di righe)
  if (/^#(quaderno|visita)$/.test(location.hash)) { const el = document.querySelector(location.hash); if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' })); }
})();
