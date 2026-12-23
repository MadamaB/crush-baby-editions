/* CRUSH, BABY! — le son. Tout est synthétisé dans le navigateur (textures provisoires),
   sauf les voix et les couches fournies par l'artiste. Rien ne démarre sans le visiteur. */
export const Son = (() => {
  let ctx = null, actif = false, maitre, bus, rev, bruit, identite = null;
  const voix = {}, R = Math.random;
  let couches = [], sc = { frame: null, widget: null, fin: null, minuteur: null }, enAppel = false;

  function impulsion(sec, dec) {
    const n = ctx.sampleRate * sec | 0, b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (R() * 2 - 1) * Math.pow(1 - i / n, dec); }
    return b;
  }
  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    maitre = ctx.createGain(); maitre.gain.value = 0;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    maitre.connect(comp); comp.connect(ctx.destination);
    rev = ctx.createConvolver(); rev.buffer = impulsion(4.2, 2.8);
    const rg = ctx.createGain(); rg.gain.value = .5; rev.connect(rg); rg.connect(maitre);
    bus = ctx.createGain(); bus.connect(maitre);
    const env = ctx.createGain(); env.gain.value = .55; bus.connect(env); env.connect(rev);
    bruit = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    { const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; }
  }
  const osc = (f, type = 'sine') => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.start(); return o; };
  const gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const source = () => { const s = ctx.createBufferSource(); s.buffer = bruit; s.loop = true; s.start(0, R() * 2); return s; };
  const filtre = (type, f, q = 1) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };

  /* ---------- une voix par identité ---------- */
  const fabriques = {
    // le couloir : un bourdonnement de bâtiment, une ventilation lointaine, une pulsation lente
    seuil(desaccord = 0) {
      const g = gain(0); g.connect(bus); const stop = [];
      for (const [f, v] of [[55, .32], [110.4, .16], [165.2, .07], [220.9, .025]]) { const o = osc(f); o.detune.value = desaccord; const og = gain(v); o.connect(og).connect(g); stop.push(o); }
      const air = source(), fa = filtre('bandpass', 260, .7), ga = gain(.09); air.connect(fa).connect(ga).connect(g); stop.push(air);
      const pul = osc(.22), pg = gain(.12); pul.connect(pg).connect(g.gain); stop.push(pul);
      return { g, niveau: .5, stop };
    },
    boucle() {
      const v = fabriques.seuil(-38);
      // une pulsation électronique douce, comme un cœur entendu à travers un mur
      let t = null; const battre = () => { if (!ctx) return; const o = osc(48), e = gain(0); o.connect(e).connect(v.g);
        const n = ctx.currentTime; e.gain.setValueAtTime(0, n); e.gain.linearRampToValueAtTime(.5, n + .02); e.gain.exponentialRampToValueAtTime(.001, n + .5);
        const o2 = osc(44), e2 = gain(0); o2.connect(e2).connect(v.g); e2.gain.setValueAtTime(0, n + .28); e2.gain.linearRampToValueAtTime(.32, n + .3); e2.gain.exponentialRampToValueAtTime(.001, n + .8);
        setTimeout(() => { o.stop(); o2.stop(); }, 1200); t = setTimeout(battre, 1350); };
      battre(); v.stop.push({ stop: () => clearTimeout(t) });
      return v;
    },
    // le miroir : du verre — des partiels aigus qui battent lentement, et des tintements rares
    miroir() {
      const g = gain(0); g.connect(bus); const stop = [];
      const dl = ctx.createDelay(2); dl.delayTime.value = .61; const fb = gain(.46); dl.connect(fb).connect(dl); const dg = gain(.5); dl.connect(dg).connect(g);
      for (const [f, v] of [[659.3, .03], [661.1, .03], [987.8, .018], [1318.5, .012], [1320.9, .012], [1975.5, .006]]) { const o = osc(f); const og = gain(v); o.connect(og).connect(g); stop.push(o); }
      let t = null; const tinter = () => { if (!ctx) return; const f = [1318.5, 1567.98, 1760, 2093, 2637][R() * 5 | 0], o = osc(f), e = gain(0); o.connect(e); e.connect(g); e.connect(dl);
        const n = ctx.currentTime; e.gain.setValueAtTime(0, n); e.gain.linearRampToValueAtTime(.06, n + .01); e.gain.exponentialRampToValueAtTime(.0008, n + 3.5);
        setTimeout(() => o.stop(), 3800); t = setTimeout(tinter, 3500 + R() * 5000); };
      t = setTimeout(tinter, 1500); stop.push({ stop: () => clearTimeout(t) });
      return { g, niveau: .9, stop, distorsion: x => stop.slice(0, 6).forEach((o, i) => o.detune && (o.detune.value = Math.sin(i * 1.7) * x * 60)) };
    },
    // la salle d'attente : presque le silence. Un ton de pièce, une respiration.
    attente() {
      const g = gain(0); g.connect(bus); const stop = [];
      const s = source(), f = filtre('lowpass', 140), sg = gain(.06); s.connect(f).connect(sg).connect(g); stop.push(s);
      const r = source(), rf = filtre('bandpass', 1100, .9), rg = gain(0); r.connect(rf).connect(rg).connect(g); stop.push(r);
      let t = null; const respirer = () => { if (!ctx) return; const n = ctx.currentTime;
        rg.gain.cancelScheduledValues(n); rg.gain.setValueAtTime(0, n); rg.gain.linearRampToValueAtTime(.05, n + 1.6); rg.gain.linearRampToValueAtTime(.006, n + 2.2);
        rg.gain.linearRampToValueAtTime(.035, n + 2.6); rg.gain.linearRampToValueAtTime(0, n + 4.4); t = setTimeout(respirer, 6200 + R() * 2500); };
      t = setTimeout(respirer, 3000); stop.push({ stop: () => clearTimeout(t) });
      return { g, niveau: .8, stop };
    },
    // espace sombre générique
    nuit() {
      const g = gain(0); g.connect(bus); const stop = [];
      for (const [f, v] of [[41.2, .3], [61.7, .14], [82.4, .06]]) { const o = osc(f); const og = gain(v); o.connect(og).connect(g); stop.push(o); }
      const s = source(), f = filtre('lowpass', 220), sg = gain(.08); s.connect(f).connect(sg).connect(g); stop.push(s);
      return { g, niveau: .5, stop };
    },
  };

  function fondu(g, v, s = 2.2) { const n = ctx.currentTime; g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(g.gain.value, n); g.gain.linearRampToValueAtTime(v, n + s); }
  function changer(id, cfgCouches) {
    identite = id;
    if (!ctx) return;
    for (const [k, v] of Object.entries(voix)) if (k !== id) { fondu(v.g, 0, 2.4); const vv = v; delete voix[k]; setTimeout(() => vv.stop.forEach(o => { try { o.stop(); } catch {} }), 2800); }
    if (actif && id && fabriques[id] && !voix[id]) { voix[id] = fabriques[id](); fondu(voix[id].g, voix[id].niveau, 3); }
    // couches de l'artiste (fichiers)
    // une couche qui continue d'une scène à l'autre (même fichier) n'est pas coupée
    const garder = new Set((actif && cfgCouches || []).map(c => c.src));
    const restent = couches.filter(a => garder.has(a.dataset.src));
    couches.filter(a => !garder.has(a.dataset.src)).forEach(a => { const el = a; clearInterval(el._st); let v = el.volume; const t = setInterval(() => { v -= .05; if (v <= 0) { clearInterval(t); el.pause(); if (el.dataset.st) dispatchEvent(new CustomEvent('voix-fin')); } else el.volume = v; }, 60); });
    couches = restent;
    if (actif && cfgCouches) for (const c of cfgCouches) { if (restent.some(a => a.dataset.src === c.src)) continue;
      const a = new Audio(c.src); a.dataset.src = c.src; a.loop = c.boucle !== false; a.volume = 0; a.play().catch(() => {}); couches.push(a);
      if (c.soustitres) { a.dataset.st = c.soustitres; a._st = setInterval(() => dispatchEvent(new CustomEvent('voix-temps', { detail: { sc: c.soustitres, t: a.currentTime } })), 200); a.addEventListener('ended', () => { clearInterval(a._st); dispatchEvent(new CustomEvent('voix-fin')); }); }
      let v = 0; const cible = c.volume ?? .6; const t = setInterval(() => { v += .03; if (v >= cible) { clearInterval(t); v = cible; } a.volume = v; }, 80); }
  }

  /* ---------- événements ---------- */
  function sonnerie() {
    if (!ctx || !actif) return;
    const n = ctx.currentTime, g = gain(0); g.connect(bus);
    const a = osc(440), b = osc(480), mod = osc(20, 'square'), mg = gain(.5), am = gain(.5);
    mod.connect(mg).connect(am.gain); a.connect(am); b.connect(am); am.connect(g);
    for (const k of [0, 3]) { g.gain.setValueAtTime(0, n + k); g.gain.linearRampToValueAtTime(.1, n + k + .02); g.gain.setValueAtTime(.1, n + k + 1.5); g.gain.linearRampToValueAtTime(0, n + k + 1.55); }
    setTimeout(() => { [a, b, mod].forEach(o => o.stop()); g.disconnect(); }, 5000);
  }
  function signal(type) {                // l'appel propre à chaque salle : cloche, sonnette, vibreur, carillon
    if (!ctx || !actif || type === 'aucun') return;
    if (!type || type === 'telephone') return sonnerie();
    const n = ctx.currentTime, g = gain(0); g.connect(bus); const os = [];
    const tinte = (f, t, v, d) => { const o = osc(f), e = gain(0); o.connect(e).connect(g); os.push(o); e.gain.setValueAtTime(0, n + t); e.gain.linearRampToValueAtTime(v, n + t + .005); e.gain.exponentialRampToValueAtTime(.0005, n + t + d); };
    g.gain.value = 1;
    if (type === 'cloche') { tinte(2093, 0, .09, 1.6); tinte(5230, 0, .03, .5); tinte(2093, 1.6, .07, 1.4); }
    if (type === 'sonnette') { tinte(659, 0, .12, 1.2); tinte(523, .55, .12, 1.8); }
    if (type === 'carillon') { tinte(784, 0, .08, 1.2); tinte(988, .45, .08, 1.2); tinte(1175, .9, .08, 2); }
    if (type === 'cigales' || type === 'chuchote') { const s = source(), f = filtre('bandpass', type === 'cigales' ? 5200 : 1400, type === 'cigales' ? 8 : 1.2), e = gain(0); s.connect(f).connect(e).connect(g); os.push(s);
      if (type === 'cigales') for (let k = 0; k < 40; k++) { e.gain.setValueAtTime(.35, n + k * .06); e.gain.setValueAtTime(.05, n + k * .06 + .03); }
      else { for (const k of [0, 1.1, 2.3]) { e.gain.setValueAtTime(0, n + k); e.gain.linearRampToValueAtTime(.32, n + k + .25); e.gain.linearRampToValueAtTime(0, n + k + .9); } } }
    if (type === 'vibre') { const o = osc(140, 'square'), f = filtre('lowpass', 260); o.connect(f).connect(g); os.push(o); g.gain.value = 0;
      for (const k of [0, .55, 1.6, 2.15]) { g.gain.setValueAtTime(.12, n + k); g.gain.setValueAtTime(0, n + k + .38); } }
    setTimeout(() => { os.forEach(o => o.stop()); g.disconnect(); }, 4500);
  }
  function tonalite(sec = 1.6) {          // décrocher : une fréquence de téléphone, filtrée
    if (!ctx || !actif) return;
    const n = ctx.currentTime, o = osc(440), f = filtre('bandpass', 1200, .6), g = gain(0);
    o.connect(f).connect(g).connect(maitre);
    g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.05, n + .05); g.gain.setValueAtTime(.05, n + sec); g.gain.linearRampToValueAtTime(0, n + sec + .05);
    setTimeout(() => o.stop(), (sec + .2) * 1000);
  }
  function occupe(fois = 4) {             // la ligne coupée
    if (!ctx || !actif) return;
    const n = ctx.currentTime, o = osc(425), g = gain(0); o.connect(g).connect(maitre);
    for (let i = 0; i < fois; i++) { g.gain.setValueAtTime(.06, n + i * .5); g.gain.setValueAtTime(0, n + i * .5 + .25); }
    setTimeout(() => o.stop(), fois * 500 + 200);
  }
  function souffle(blanc) {               // passage d'une scène à l'autre
    if (!ctx || !actif) return;
    const n = ctx.currentTime, s = source(), f = filtre('bandpass', blanc ? 2400 : 300, .6), g = gain(0);
    s.connect(f).connect(g).connect(bus);
    f.frequency.setValueAtTime(blanc ? 800 : 120, n); f.frequency.exponentialRampToValueAtTime(blanc ? 6000 : 900, n + 1.6);
    g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.22, n + 1.1); g.gain.linearRampToValueAtTime(0, n + 2.2);
    setTimeout(() => s.stop(), 2500);
  }
  function porte() {                      // une porte lourde
    if (!ctx || !actif) return;
    const n = ctx.currentTime, o = osc(62, 'triangle'), f = filtre('lowpass', 400), g = gain(0);
    o.frequency.setValueAtTime(70, n); o.frequency.linearRampToValueAtTime(48, n + 1.4); o.connect(f).connect(g).connect(bus);
    g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.25, n + .15); g.gain.exponentialRampToValueAtTime(.001, n + 1.8);
    setTimeout(() => o.stop(), 2000);
  }

  /* ---------- voix : un fichier ou un fragment d'épisode SoundCloud ---------- */
  const chargerSC = () => new Promise((ok, ko) => {
    if (window.SC && SC.Widget) return ok();
    const s = document.createElement('script'); s.src = 'https://w.soundcloud.com/player/api.js'; s.onload = ok; s.onerror = ko; document.head.appendChild(s);
  });
  let fichier = null;
  async function parler(v, base, fin) {
    taire(true);
    sc.fin = fin;
    if (v.src) {
      fichier = new Audio(v.src); fichier.play().catch(() => {});
      fichier.onended = () => { const f = sc.fin; sc.fin = null; f && f(); };
      if (v.soustitres) { const a = fichier; a.ontimeupdate = () => dispatchEvent(new CustomEvent('voix-temps', { detail: { sc: v.soustitres, t: a.currentTime } })); }
      if (v.duree) sc.minuteur = setTimeout(() => taire(), v.duree * 1000);
      return;
    }
    if (!v.sc) return;
    try { await chargerSC(); } catch { const f = sc.fin; sc.fin = null; f && f(); return; }
    const url = `${base}/${v.sc}`;
    // filet de sécurité : si l'épisode ne démarre pas, on raccroche quand même
    clearTimeout(sc.secours); sc.secours = setTimeout(() => taire(), 12000);
    const demarrer = () => {
      let premier = true;
      sc.widget.unbind(SC.Widget.Events.PLAY);
      sc.widget.bind(SC.Widget.Events.PLAY, () => {
        if (!premier) return; premier = false;
        if (v.debut) sc.widget.seekTo(v.debut * 1000);
        sc.widget.setVolume(100);
        clearInterval(sc.horloge); sc.horloge = setInterval(() => sc.widget.getPosition(p => dispatchEvent(new CustomEvent('voix-temps', { detail: { sc: v.sc, t: p / 1000 } }))), 200);
        clearTimeout(sc.secours); clearTimeout(sc.minuteur); sc.minuteur = setTimeout(() => taire(), (v.duree || 20) * 1000);
      });
    };
    const charger = () => sc.widget.load(url, { auto_play: true, visual: false, callback: () => sc.widget.play() });
    if (!sc.frame) {
      sc.frame = document.createElement('iframe');
      Object.assign(sc.frame, { title: 'Voix', allow: 'autoplay', width: '1', height: '1' });
      sc.frame.style.cssText = 'position:fixed;width:1px;height:1px;left:-10px;bottom:0;border:0;opacity:0;pointer-events:none';
      sc.frame.src = `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&auto_play=true&visual=false&show_comments=false&show_user=false&sharing=false&buying=false&download=false`;
      document.body.appendChild(sc.frame);
      sc.widget = SC.Widget(sc.frame); demarrer();
      sc.widget.bind(SC.Widget.Events.READY, () => sc.widget.play());
    } else { demarrer(); charger(); }
    enAppel = true;
  }
  function taire(silencieux) {
    clearTimeout(sc.minuteur); clearTimeout(sc.secours); clearInterval(sc.horloge); dispatchEvent(new CustomEvent('voix-fin'));
    if (fichier) { const a = fichier; fichier = null; let v = a.volume; const t = setInterval(() => { v -= .1; if (v <= 0) { clearInterval(t); a.pause(); } else a.volume = v; }, 40); }
    if (sc.widget && enAppel) { enAppel = false; sc.widget.pause(); }
    const f = sc.fin; sc.fin = null; if (!silencieux && f) f();
  }

  return {
    get actif() { return actif; },
    activer(oui, cfgCouches) {
      if (oui) { init(); ctx.resume(); actif = true; fondu(maitre, 1, 1.5); changer(identite, cfgCouches); }
      else { actif = false; if (ctx) { fondu(maitre, 0, .8); } taire(true); couches.forEach(a => { a.pause(); clearInterval(a._st); }); couches = []; dispatchEvent(new CustomEvent('voix-fin')); }
    },
    changer, sonnerie, signal, tonalite, occupe, souffle, porte, parler, taire,
    distorsion(x) { voix.miroir?.distorsion?.(x); },
  };
})();
