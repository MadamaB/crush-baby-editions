'use strict';
/* CRUSH, BABY! — l'exposition. Le contenu vit dans contenu/exposition.js. */
(() => {
  const X = window.EXPO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const scene = $('#scene'), voile = $('#voile');
  const reduit = matchMedia('(prefers-reduced-motion: reduce)');
  const APERCU = new URLSearchParams(location.search).has('apercu');

  /* ---------- texte ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fr = s => esc(s).replace(/ ([;:!?»])/g, ' $1').replace(/« /g, '« ');
  const br = s => fr(s).replace(/\n/g, '<br>');
  /* une ligne par vers, apparition progressive */
  const lignes = (s, pas = 380, depart = 0) => String(s).split('\n').map((l, i) =>
    `<span class="ligne" style="transition-delay:${depart + i * pas}ms">${fr(l)}</span>`).join('');

  const salles = X.salles;
  const salle = slug => salles.find(s => s.slug === slug);

  /* ---------- cartel ---------- */
  const cartel = c => !c ? '' : `<aside class="cartel">
    ${c.titre ? `<p class="cartel__t">${fr(c.titre)}</p>` : ''}
    ${c.artiste ? `<p>${fr(c.artiste)}</p>` : ''}
    ${c.medium ? `<p>${fr(c.medium)}</p>` : ''}
    ${[c.annee, c.duree].filter(Boolean).length ? `<p>${[c.annee, c.duree].filter(Boolean).map(fr).join(' · ')}</p>` : ''}
    ${c.texte ? `<p class="cartel__x">${fr(c.texte)}</p>` : ''}
  </aside>`;

  /* ---------- modules ---------- */
  const NOMS = { fragment: 'Fragment', mur: 'Mur de texte', oeuvre: 'Œuvre', 'plein-ecran': 'Œuvre plein écran', images: 'Diptyque / triptyque',
    projection: 'Projection vidéo', ecoute: 'Poste d’écoute', paysage: 'Paysage sonore', installation: 'Installation', commentaire: 'Commentaire de l’artiste', silence: 'Silence' };
  let nEcoute = 0;
  const M = {
    fragment: m => `<p class="fragment${m.taille === 'grand' ? ' fragment--grand' : ''}">${lignes(m.texte)}</p>${cartel(m.cartel)}`,
    mur: m => `${m.titre ? `<p class="etiquette mur__t">${fr(m.titre)}</p>` : ''}<div class="mur">${m.texte.map(p => `<p class="apparait">${br(p)}</p>`).join('')}</div>${cartel(m.cartel)}`,
    oeuvre: m => `<figure><img src="${esc(m.src)}" alt="${esc(m.alt)}" loading="lazy"></figure>${cartel(m.cartel)}`,
    'plein-ecran': m => `<figure>${m.video ? `<video src="${esc(m.src)}" muted loop playsinline preload="metadata" aria-label="${esc(m.alt)}"></video>` : `<img src="${esc(m.src)}" alt="${esc(m.alt)}" loading="lazy">`}</figure>${cartel(m.cartel)}`,
    images: m => `<div class="images">${m.images.map(i => `<figure><img src="${esc(i.src)}" alt="${esc(i.alt)}" loading="lazy"></figure>`).join('')}</div>${cartel(m.cartel)}`,
    projection: m => `<figure>${m.embed ? `<iframe src="${esc(m.embed)}" title="${esc(m.cartel?.titre || 'Vidéo')}" allow="fullscreen; autoplay" style="width:100%;aspect-ratio:16/9;border:0"></iframe>`
      : `<video src="${esc(m.src)}" ${m.poster ? `poster="${esc(m.poster)}"` : ''} controls playsinline preload="none" data-video></video>`}</figure>${cartel(m.cartel)}`,
    ecoute: m => {
      const id = 'e' + (++nEcoute);
      ECOUTES[id] = m;
      return `<div class="ecoute" data-ecoute="${id}">
        <button type="button" class="ecoute__bouton" aria-label="Écouter ${esc(m.cartel?.titre || '')}">Écouter</button>
        <p class="ecoute__t">${fr(m.cartel?.titre || 'Écoute')}</p>
        <span class="ecoute__p"><span></span></span>
        ${cartel({ ...m.cartel, titre: '' })}
        ${m.transcription ? `<details class="transcription"><summary>Transcription</summary><div>${[].concat(m.transcription).map(p => `<p>${br(p)}</p>`).join('')}</div></details>` : ''}
      </div>`;
    },
    paysage: m => `<div data-paysage="${esc(m.src)}" data-volume="${m.volume ?? .6}"><p class="etiquette">Paysage sonore${SON.actif ? '' : ' — activez le son pour l’entendre'}</p></div>${cartel(m.cartel)}`,
    installation: m => `<div class="installation">
        <div class="installation__cadre" data-url="${esc(m.url)}">
          <div class="installation__invite">
            <p class="etiquette">Œuvre interactive</p>
            <p class="fragment" style="max-width:none">${fr(m.cartel?.titre || '')}</p>
            <button type="button" class="entrer" data-ouvrir>Entrer dans l’œuvre <span aria-hidden="true">→</span></button>
            <p style="margin-top:1.2rem"><a class="etiquette" href="${esc(m.url)}" target="_blank" rel="noopener">Ouvrir dans une nouvelle fenêtre ↗</a></p>
          </div>
        </div>${cartel(m.cartel)}</div>`,
    commentaire: m => `<div class="commentaire">${m.texte.map(p => `<p class="apparait">${br(p)}</p>`).join('')}<p class="etiquette">— Madama Bitterfly</p></div>`,
    silence: m => `<div class="silence silence--${m.hauteur || 'moyen'}">${m.texte ? `<p class="apparait">${br(m.texte)}</p>` : ''}</div>`,
  };
  const ECOUTES = {};
  const module = m => {
    if (m.aVenir) {
      if (!APERCU) return '';
      return `<div class="module module--${m.type}" data-place="${m.place || ''}"><div class="attente"><strong>${NOMS[m.type] || m.type} — à venir</strong>${fr(m.prevu || '')}${m.cartel?.titre ? `<br><em>${fr(m.cartel.titre)}</em>` : ''}</div></div>`;
    }
    const f = M[m.type];
    return f ? `<div class="module module--${m.type}" data-place="${m.place || ''}"><div class="corps">${f(m)}</div></div>` : '';
  };

  /* ---------- vues ---------- */
  const compteARebours = () => {
    const d = X.vernissage.date ? new Date(X.vernissage.date) : null;
    return d && d > new Date() ? d : null;
  };
  const dateLisible = () => {
    if (!X.vernissage.date) return '';
    const d = new Date(X.vernissage.date);
    return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' — ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };
  const verrouille = () => X.vernissage.verrou && compteARebours() && !APERCU;

  const vues = {
    entree() {
      document.title = 'CRUSH, BABY! — Exposition virtuelle par Madama Bitterfly';
      const ferme = verrouille();
      return { theme: 'nuit', html: `<section class="entree" aria-label="Entrée de l’exposition">
        <p class="etiquette apparait">Exposition virtuelle${X.vernissage.date ? ` · Vernissage ${esc(dateLisible())}` : ''}</p>
        <div class="entree__carton">
          <div>
            <h1 class="entree__titre">${lignes('CRUSH,', 0, 200)}<em>${lignes('BABY!', 0, 700)}</em></h1>
            <p class="entree__sous">${lignes(X.sousTitre, 0, 1400)}</p>
            <p class="entree__sign">${lignes(X.signature, 0, 1900)}</p>
          </div>
          <div class="entree__texte">${X.entree.map((p, i) => `<p>${lignes(p, 520, 2600 + i * 1500)}</p>`).join('')}</div>
        </div>
        <div class="entree__actions apparait" data-direct style="transition-delay:${reduit.matches ? 0 : 3200}ms">
          ${ferme ? `<span class="etiquette">Ouverture dans</span> <span class="compte" data-compte></span>`
            : `<a class="entrer" href="#/salle/${salles[0].slug}" data-entrer>Entrer dans l’exposition <span aria-hidden="true">→</span></a>`}
          <span class="son-choix etiquette" role="group" aria-label="Son de l’exposition">Son
            <button type="button" data-son="1" aria-pressed="${SON.actif}">Activé</button>
            <button type="button" data-son="0" aria-pressed="${!SON.actif}">Silence</button>
          </span>
          <a class="etiquette discret" href="#/vernissage">Le vernissage</a>
        </div>
      </section>` };
    },

    salle(slug) {
      const s = salle(slug); if (!s) return vues.entree();
      const i = salles.indexOf(s), prec = salles[i - 1], suiv = salles[i + 1];
      document.title = `Salle ${s.n} — ${s.titre} — CRUSH, BABY!`;
      return { theme: s.theme, salle: s, html: `<article class="salle" aria-labelledby="titreSalle">
        <header class="salle-tete">
          <p class="etiquette salle-tete__n">Salle ${s.n} <span aria-hidden="true">·</span> ${i + 1} / ${salles.length}</p>
          <div class="salle-tete__bloc">
            <h1 class="salle-tete__t" id="titreSalle" data-t="${esc(s.titre)}">${fr(s.titre)}</h1>
            <p class="salle-tete__s">${fr(s.sousTitre)}</p>
            <p class="etiquette salle-tete__themes">${s.themes.map(fr).join(' · ')}</p>
          </div>
          <p class="salle-tete__ouv">${lignes(s.ouverture, s.slug === 'l-obsession' ? 1800 : 700, 900)}</p>
        </header>
        <div class="modules">${s.modules.map(module).join('')}</div>
        <nav class="pied" aria-label="Salles">
          <a href="${prec ? `#/salle/${prec.slug}` : '#/'}"><span>← ${prec ? `Salle ${prec.n}` : 'Entrée'}</span><strong>${prec ? fr(prec.titre) : 'CRUSH, BABY!'}</strong></a>
          <a class="pied__plan" href="#/plan" data-plan>Plan de l’exposition</a>
          <a class="pied__suiv" href="${suiv ? `#/salle/${suiv.slug}` : '#/fin'}"><span>${suiv ? `Salle ${suiv.n}` : 'Dernière salle'} →</span><strong>${suiv ? fr(suiv.titre) : '…'}</strong></a>
        </nav>
      </article>` };
    },

    fin() {
      document.title = 'A crush is a mirror, baby. — CRUSH, BABY!';
      const f = X.fin;
      return { theme: 'blanc', calme: true, html: `<section class="fin" aria-label="Dernière salle">
        <div>
          <div class="fin__texte">${f.texte.map((p, i) => `<p>${lignes(p, 0, 1200 + i * 2600)}</p>`).join('')}</div>
          <p class="fin__sign apparait" data-direct style="transition-delay:${reduit.matches ? 0 : 6200}ms"><strong>${fr(f.signature)}</strong><em>${fr(f.artiste)}</em></p>
          <p class="fin__liens apparait" data-direct style="transition-delay:${reduit.matches ? 0 : 8000}ms">
            <a class="etiquette" href="#/salle/${salles[0].slug}">Revenir dans l’exposition</a>
            <a class="etiquette" href="${esc(f.essai)}">Lire l’essai</a>
            <a class="etiquette" href="#/vernissage/livre">Laisser un message</a>
          </p>
        </div>
      </section>` };
    },

    vernissage(ancre) {
      document.title = 'Vernissage — CRUSH, BABY!';
      const v = X.vernissage, L = X.livreDor, avant = compteARebours();
      return { theme: 'blanc', ancre, html: `<article class="page">
        <p class="etiquette">Vernissage numérique</p>
        <h1>CRUSH, BABY!</h1>
        <p class="invitation">${fr(v.invitation)}</p>
        ${v.date ? `<p class="vern__date">${esc(dateLisible())}</p><p class="etiquette">${fr(v.lieu)}</p>` : `<p class="etiquette" style="margin-top:2rem">${fr(v.lieu)} — date à venir</p>`}
        ${avant ? `<p style="margin-top:2.4rem"><span class="etiquette">Ouverture dans</span><br><span class="compte" data-compte></span></p>` : ''}
        <section aria-labelledby="intro"><h2 id="intro">L’exposition</h2>${v.introduction.map(p => `<p>${fr(p)}</p>`).join('')}
          ${verrouille() ? '' : `<p style="margin-top:2.4rem"><a class="entrer" href="#/salle/${salles[0].slug}">Entrer dans l’exposition <span aria-hidden="true">→</span></a></p>`}
        </section>
        <section class="livre" id="livre" aria-labelledby="livreT">
          <h2 id="livreT">Livre d’or</h2>
          <p class="note">${fr(L.avertissement)}</p>
          ${L.messages.length ? L.messages.map(m => `<div class="livre__msg"><p>${br(m.texte)}</p><p class="etiquette">${fr(m.nom || 'Anonyme')}${m.date ? ' · ' + esc(m.date) : ''}</p></div>`).join('') : ''}
          <form id="livreForm" novalidate>
            <fieldset ${L.envoi ? '' : 'disabled'}>
              <div><label class="etiquette" for="lNom">Nom ou initiales (facultatif)</label><input id="lNom" name="nom" maxlength="60" autocomplete="off"></div>
              <div><label class="etiquette" for="lMsg">Votre message</label><textarea id="lMsg" name="message" maxlength="1500" required></textarea></div>
              <div><label class="etiquette"><input type="checkbox" name="accord" required style="width:auto;margin-right:.6rem"> J’accepte que ce message puisse être publié, après relecture.</label></div>
              <button type="submit" class="entrer">Signer le livre d’or <span aria-hidden="true">→</span></button>
            </fieldset>
            <p class="note" data-retour role="status">${L.envoi ? '' : 'Le livre d’or ouvrira avec le vernissage.'}</p>
          </form>
        </section>
      </article>` };
    },
  };

  /* ---------- son ---------- */
  const SON = { actif: sessionStorage.getItem('expo-son') === '1', ctx: null, maitre: null, ambiance: null, courant: null, paysage: null, widget: null, frame: null };
  const btnSon = $('#btnSon');
  const majBoutonSon = () => {
    btnSon.textContent = SON.actif ? 'Son : activé' : 'Son : coupé';
    btnSon.setAttribute('aria-pressed', SON.actif);
    $$('[data-son]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.son === '1' ? SON.actif : !SON.actif)));
  };
  function contexte() {
    if (SON.ctx) return SON.ctx;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    SON.ctx = new C(); SON.maitre = SON.ctx.createGain(); SON.maitre.gain.value = 1; SON.maitre.connect(SON.ctx.destination);
    return SON.ctx;
  }
  /* ton de salle : un souffle filtré et deux sinusoïdes très basses. Remplaçable par un fichier. */
  function ambiance(def) {
    const ctx = SON.ctx; if (!ctx) return;
    const ancien = SON.ambiance; SON.ambiance = null;
    if (ancien) { ancien.g.gain.cancelScheduledValues(ctx.currentTime); ancien.g.gain.setTargetAtTime(0, ctx.currentTime, .8); setTimeout(() => ancien.stop(), 4000); }
    if (!def || !SON.actif) return;
    const g = ctx.createGain(); g.gain.value = 0; g.connect(SON.maitre);
    const noeuds = [];
    if (def.src) {
      const a = new Audio(def.src); a.loop = true; a.crossOrigin = 'anonymous';
      const s = ctx.createMediaElementSource(a); s.connect(g); a.play().catch(() => {});
      noeuds.push({ stop: () => a.pause() });
    } else {
      const p = def.genere, len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      let b = 0; for (let i = 0; i < len; i++) { b = (b + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = b * 3.5; }
      const bruit = ctx.createBufferSource(); bruit.buffer = buf; bruit.loop = true;
      const filtre = ctx.createBiquadFilter(); filtre.type = 'lowpass'; filtre.frequency.value = p.filtre;
      const gb = ctx.createGain(); gb.gain.value = p.souffle;
      bruit.connect(filtre).connect(gb).connect(g); bruit.start();
      noeuds.push(bruit);
      [[p.note, .045], [p.note * 1.498, .018]].forEach(([f, v]) => {
        const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.detune.value = Math.random() * 8 - 4;
        const go = ctx.createGain(); go.gain.value = v; o.connect(go).connect(g); o.start(); noeuds.push(o);
      });
      if (p.pulsation) {
        const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = p.pulsation; lg.gain.value = .25;
        lfo.connect(lg).connect(gb.gain); lfo.start(); noeuds.push(lfo);
      }
    }
    g.gain.setTargetAtTime(.55, ctx.currentTime + .3, 1.6);
    SON.ambiance = { g, stop: () => { noeuds.forEach(n => { try { n.stop(); } catch {} }); g.disconnect(); } };
    if (SON.courant) atténuer(true);
  }
  function atténuer(oui) { if (SON.ambiance && SON.ctx) SON.ambiance.g.gain.setTargetAtTime(oui ? .12 : .55, SON.ctx.currentTime, .6); }

  function activerSon(oui) {
    SON.actif = oui; sessionStorage.setItem('expo-son', oui ? '1' : '0'); majBoutonSon();
    if (oui) { if (contexte()) { SON.ctx.resume(); ambiance(salleCourante()?.ambiance); } }
    else { if (SON.ctx) ambiance(null); arreterEcoute(); arreterPaysage(); }
  }
  btnSon.addEventListener('click', () => activerSon(!SON.actif));

  /* écoute : une seule à la fois, avec fondu */
  const lecteur = $('#lecteur'), lTitre = $('#lecteurTitre'), lTemps = $('#lecteurTemps'), lBarre = $('#lecteurBarre'), lBtn = $('#lecteurBtn');
  const fmt = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const chargerSC = () => new Promise((ok, ko) => {
    if (window.SC && SC.Widget) return ok();
    const s = document.createElement('script'); s.src = 'https://w.soundcloud.com/player/api.js'; s.onload = ok; s.onerror = ko; document.head.appendChild(s);
  });
  function majEcoute(prog, enLecture) {
    if (!SON.courant) return;
    const el = $(`[data-ecoute="${SON.courant.id}"]`);
    if (el) { el.classList.toggle('est-active', enLecture); $('.ecoute__bouton', el).textContent = enLecture ? 'Pause' : 'Écouter'; if (prog != null) $('.ecoute__p span', el).style.width = (prog * 100).toFixed(2) + '%'; }
    lBtn.textContent = enLecture ? 'Pause' : 'Lecture';
    if (prog != null) lBarre.style.width = (prog * 100).toFixed(2) + '%';
    atténuer(enLecture);
  }
  async function ecouter(id) {
    const m = ECOUTES[id]; if (!m) return;
    if (!SON.actif) activerSon(true);
    if (SON.courant && SON.courant.id === id) { basculer(); return; }
    arreterEcoute(true);
    SON.courant = { id, m, enLecture: false };
    lecteur.hidden = false; document.body.classList.add('a-lecteur');
    lTitre.textContent = m.cartel?.titre || ''; lTemps.textContent = '…'; lBarre.style.width = '0';
    if (m.src) {
      const a = new Audio(m.src); a.preload = 'auto'; SON.courant.audio = a;
      a.addEventListener('timeupdate', () => { lTemps.textContent = fmt(a.currentTime * 1000); majEcoute(a.duration ? a.currentTime / a.duration : 0, !a.paused); });
      a.addEventListener('play', () => majEcoute(null, true)); a.addEventListener('pause', () => majEcoute(null, false));
      a.addEventListener('ended', () => arreterEcoute());
      a.play().catch(() => {});
    } else if (m.sc) {
      const url = `${X.sc}/${m.sc}`;
      try { await chargerSC(); } catch { window.open(url, '_blank', 'noopener'); return; }
      const opts = '&auto_play=true&visual=false&show_comments=false&show_user=false&sharing=false&buying=false&download=false&show_teaser=false';
      if (!SON.frame) {
        SON.frame = document.createElement('iframe');
        Object.assign(SON.frame, { title: 'Lecteur audio', allow: 'autoplay', width: '1', height: '1' });
        SON.frame.style.cssText = 'position:fixed;width:1px;height:1px;left:-10px;bottom:0;border:0;opacity:0;pointer-events:none';
        SON.frame.src = `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}${opts}`;
        document.body.appendChild(SON.frame);
        SON.widget = SC.Widget(SON.frame);
        const E = SC.Widget.Events;
        SON.widget.bind(E.READY, () => SON.widget.setVolume(100));
        SON.widget.bind(E.PLAY, () => { if (SON.courant) { SON.courant.enLecture = true; majEcoute(null, true); } });
        SON.widget.bind(E.PAUSE, () => { if (SON.courant) { SON.courant.enLecture = false; majEcoute(null, false); } });
        SON.widget.bind(E.FINISH, () => arreterEcoute());
        SON.widget.bind(E.PLAY_PROGRESS, d => { if (!SON.courant) return; lTemps.textContent = fmt(d.currentPosition); majEcoute(d.relativePosition, true); });
      } else {
        SON.widget.load(url, { auto_play: true, visual: false, show_comments: false, show_user: false, sharing: false, buying: false, download: false, show_teaser: false, callback: () => SON.widget.setVolume(100) });
      }
    }
  }
  function basculer() {
    const c = SON.courant; if (!c) return;
    if (c.audio) c.audio.paused ? c.audio.play() : c.audio.pause();
    else if (SON.widget) SON.widget.toggle();
  }
  function arreterEcoute(enchaine) {
    const c = SON.courant; if (!c) return;
    SON.courant = null;
    const el = $(`[data-ecoute="${c.id}"]`); if (el) { el.classList.remove('est-active'); $('.ecoute__bouton', el).textContent = 'Écouter'; }
    if (c.audio) { const a = c.audio; let v = a.volume; const t = setInterval(() => { v -= .08; if (v <= 0) { clearInterval(t); a.pause(); } else a.volume = v; }, 50); }
    else if (SON.widget) { let v = 100; const t = setInterval(() => { v -= 12; if (v <= 0) { clearInterval(t); SON.widget.pause(); SON.widget.setVolume(100); } else SON.widget.setVolume(v); }, 50); }
    if (!enchaine) { lecteur.hidden = true; document.body.classList.remove('a-lecteur'); }
    atténuer(false);
  }
  lBtn.addEventListener('click', basculer);
  $('#lecteurStop').addEventListener('click', () => arreterEcoute());

  /* paysages sonores : jouent quand on est devant, s'éteignent en partant */
  function arreterPaysage() { const p = SON.paysage; if (!p) return; SON.paysage = null; let v = p.volume; const t = setInterval(() => { v -= .05; if (v <= 0) { clearInterval(t); p.pause(); } else p.volume = v; }, 60); }

  /* ---------- navigation ---------- */
  const lire = () => {
    const h = location.hash.replace(/^#\/?/, '');
    const [a, b] = h.split('/');
    if (a === 'salle' && salle(b)) return { nom: 'salle', arg: b };
    if (a === 'fin') return { nom: 'fin' };
    if (a === 'vernissage') return { nom: 'vernissage', arg: b };
    if (a === 'plan') return { nom: 'plan' };
    return { nom: 'entree' };
  };
  let routeCourante = null;
  const salleCourante = () => routeCourante?.nom === 'salle' ? salle(routeCourante.arg) : null;

  let io, minuteur;
  function dessiner(r) {
    nEcoute = 0; for (const k in ECOUTES) delete ECOUTES[k];
    const v = vues[r.nom](r.arg);
    scene.innerHTML = v.html + (APERCU ? '<p class="apercu-banniere">Aperçu — les emplacements « à venir » sont invisibles pour le public</p>' : '');
    document.body.dataset.theme = v.theme;
    document.body.dataset.vue = r.nom;
    document.body.dataset.salle = v.salle ? v.salle.slug : '';
    document.body.classList.toggle('est-calme', !!v.calme);
    $('meta[name="theme-color"]').content = getComputedStyle(document.body).getPropertyValue('--fond').trim() || '#141414';
    window.scrollTo(0, 0);
    observer();
    requestAnimationFrame(() => setTimeout(() => $$('[data-direct]').forEach(e => e.classList.add('vu')), 60));
    if (v.ancre) { const el = document.getElementById(v.ancre); el && setTimeout(() => el.scrollIntoView({ behavior: reduit.matches ? 'auto' : 'smooth' }), 400); }
    clearInterval(minuteur); if ($('[data-compte]')) { const t = () => { const d = compteARebours(); if (!d) return; const s = Math.max(0, (d - new Date()) / 1000);
      $$('[data-compte]').forEach(e => e.textContent = `${Math.floor(s / 86400)} j ${String(Math.floor(s % 86400 / 3600)).padStart(2, '0')} h ${String(Math.floor(s % 3600 / 60)).padStart(2, '0')} min ${String(Math.floor(s % 60)).padStart(2, '0')} s`); }; t(); minuteur = setInterval(t, 1000); }
    if (SON.actif && SON.ctx) ambiance(v.salle?.ambiance);
    majPlan();
  }
  function aller(premier) {
    const r = lire();
    if (r.nom === 'plan') { ouvrirPlan(); if (routeCourante) { history.replaceState(null, '', planRetour || '#/'); return; } r.nom = 'entree'; }
    const memeVue = routeCourante && r.nom === routeCourante.nom && r.arg === routeCourante.arg;
    if (memeVue) return;
    fermerPlan();
    // on quitte la salle : l'écoute et le paysage s'éteignent en fondu
    arreterEcoute(); arreterPaysage();
    routeCourante = r;
    if (premier || reduit.matches) { dessiner(r); return; }
    voile.classList.add('est-noir');
    setTimeout(() => { dessiner(r); requestAnimationFrame(() => setTimeout(() => voile.classList.remove('est-noir'), 250)); }, 950);
  }
  addEventListener('hashchange', () => aller(false));

  function observer() {
    io && io.disconnect();
    const cibles = $$('.ligne, .apparait, .module');
    if (reduit.matches || !('IntersectionObserver' in window)) { cibles.forEach(e => e.classList.add('vu')); return; }
    io = new IntersectionObserver(es => es.forEach(e => {
      const el = e.target;
      if (el.dataset.paysage !== undefined) return;
      if (e.isIntersecting) { el.classList.add('vu'); io.unobserve(el); }
    }), { rootMargin: '0px 0px -10% 0px', threshold: .15 });
    cibles.forEach(e => io.observe(e));
    // paysages
    $$('[data-paysage]').forEach(el => new IntersectionObserver(es => es.forEach(e => {
      if (!SON.actif) return;
      if (e.isIntersecting && (!SON.paysage || SON.paysage.cle !== el.dataset.paysage)) {
        arreterPaysage(); const a = new Audio(el.dataset.paysage); a.loop = true; a.volume = 0; a.play().catch(() => {});
        const cible = +el.dataset.volume; let v = 0; const t = setInterval(() => { v += .03; if (v >= cible) { clearInterval(t); v = cible; } a.volume = v; }, 80);
        a.cle = el.dataset.paysage; SON.paysage = a;
      } else if (!e.isIntersecting && SON.paysage) arreterPaysage();
    }), { threshold: .3 }).observe(el));
    // vidéos plein écran : lecture muette quand visibles
    $$('.module--plein-ecran video').forEach(v => new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: .4 }).observe(v));
  }

  /* clics */
  document.addEventListener('click', e => {
    if (SON.actif && !SON.ctx && !e.target.closest('#btnSon, [data-son]')) { if (contexte()) { SON.ctx.resume(); ambiance(salleCourante()?.ambiance); } }
    const s = e.target.closest('[data-son]'); if (s) { activerSon(s.dataset.son === '1'); return; }
    const ent = e.target.closest('[data-entrer]'); if (ent && SON.actif) contexte()?.resume();
    const b = e.target.closest('.ecoute__bouton'); if (b) { ecouter(b.closest('[data-ecoute]').dataset.ecoute); return; }
    const o = e.target.closest('[data-ouvrir]');
    if (o) {
      const cadre = o.closest('[data-url]');
      arreterEcoute(); if (SON.ambiance) atténuer(true);
      const f = document.createElement('iframe');
      Object.assign(f, { src: cadre.dataset.url, title: 'Œuvre interactive', allow: 'fullscreen; autoplay; clipboard-write; web-share', loading: 'eager' });
      cadre.innerHTML = ''; cadre.appendChild(f); f.focus();
      return;
    }
    const pl = e.target.closest('[data-plan]'); if (pl) { e.preventDefault(); ouvrirPlan(); }
  });

  /* livre d'or */
  document.addEventListener('submit', async e => {
    if (e.target.id !== 'livreForm') return;
    e.preventDefault();
    const f = e.target, retour = $('[data-retour]', f);
    if (!X.livreDor.envoi) return;
    if (!f.message.value.trim() || !f.accord.checked) { retour.textContent = 'Écrivez un message et acceptez qu’il puisse être publié.'; return; }
    retour.textContent = 'Envoi…';
    try {
      const r = await fetch(X.livreDor.envoi, { method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom: f.nom.value.trim(), message: f.message.value.trim(), source: 'Livre d’or — CRUSH, BABY!' }) });
      if (!r.ok) throw 0;
      f.reset(); retour.textContent = 'Merci. Votre message sera relu avant d’être publié.';
    } catch { retour.textContent = 'Le message n’a pas pu être envoyé. Réessayez plus tard.'; }
  });

  /* ---------- plan ---------- */
  const plan = $('#plan'), btnSalles = $('#btnSalles');
  let planRetour = null, focusAvant = null;
  function majPlan() {
    const r = routeCourante || {};
    const lien = (href, n, t, s, actif) => `<li><a href="${href}" ${actif ? 'aria-current="page"' : ''}><span class="n">${n}</span><span class="t">${fr(t)}</span><span class="s">${fr(s)}</span></a></li>`;
    $('#planListe').innerHTML =
      lien('#/', 'Entrée', 'CRUSH, BABY!', 'L’invitation', r.nom === 'entree') +
      salles.map(s => lien(`#/salle/${s.slug}`, s.n, s.titre, s.sousTitre, r.nom === 'salle' && r.arg === s.slug)).join('') +
      lien('#/fin', '—', 'Dernière salle', 'A crush is a mirror', r.nom === 'fin') +
      lien('#/vernissage', '—', 'Vernissage', 'Invitation et livre d’or', r.nom === 'vernissage');
  }
  function ouvrirPlan() { planRetour = location.hash.startsWith('#/plan') ? null : location.hash; focusAvant = document.activeElement; majPlan(); plan.hidden = false; btnSalles.setAttribute('aria-expanded', 'true'); $('a', plan)?.focus(); }
  function fermerPlan() { if (plan.hidden) return; plan.hidden = true; btnSalles.setAttribute('aria-expanded', 'false'); focusAvant?.focus?.(); }
  btnSalles.addEventListener('click', () => plan.hidden ? ouvrirPlan() : fermerPlan());
  $('#planFermer').addEventListener('click', fermerPlan);
  plan.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash) fermerPlan(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') fermerPlan(); });

  /* plein écran */
  const btnEcran = $('#btnEcran');
  if (document.fullscreenEnabled) {
    btnEcran.hidden = false;
    btnEcran.addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}));
    document.addEventListener('fullscreenchange', () => { btnEcran.textContent = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'; btnEcran.setAttribute('aria-pressed', !!document.fullscreenElement); });
  }

  majBoutonSon();
  aller(true);
})();
