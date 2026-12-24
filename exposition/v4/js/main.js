/* CRUSH, BABY! — l'exposition · V2. Le moteur : scènes, passages, textes, sons, navigation.
   Le contenu vit dans contenu/scenes.js ; chaque environnement dans js/env/. */
import * as THREE from 'three';
import { Son } from './son.js?v=222845';
import * as couloir from './env/couloir.js?v=222845';
import * as miroir from './env/miroir.js?v=222845';
import * as attente from './env/attente.js?v=222845';
import * as image from './env/image.js?v=222845';
import * as jardin from './env/jardin.js?v=222845';
import * as episode from './env/episode.js?v=222845';

const ENV = { couloir, miroir, attente, image, jardin, episode };
const X = window.EXPO2;
const $ = s => document.querySelector(s);
const APERCU = new URLSearchParams(location.search).has('apercu');
const TV = !new URLSearchParams(location.search).has('visite');   // ?tv : diffusion en boucle sur un écran, sans interaction
const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 760;
const parcours = X.scenes.filter(s => APERCU || !s.aVenir);
const fr = s => String(s);

/* ---------- rendu ---------- */
const canvas = $('#gl');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' }); }
catch { document.body.innerHTML = '<p style="padding:3rem;font:1.4rem Cormorant,serif;color:#E7DADB">This exhibition requires a WebGL-capable browser.</p>'; throw new Error('webgl'); }
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.3 : 1.75));
renderer.setSize(innerWidth, innerHeight, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 2.7;   // V3 : plus de lumière, le noir et blanc assombrit
renderer.shadowMap.enabled = !mobile; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const ctxEnv = { mobile, reduit, renderer, son: Son };
const caches = {};
function environnement(cfg) {
  if (!caches[cfg.id]) {
    const e = ENV[cfg.environnement].creer(ctxEnv, cfg);
    if (cfg.effets?.includes('poussiere')) e.poussiere = poussiere(e.scene, cfg.environnement === 'attente' ? '#ffffff' : '#ffe3e8');
    caches[cfg.id] = e;
  }
  return caches[cfg.id];
}
function poussiere(scene, couleur) {
  const n = mobile ? 300 : 900, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 12; p[i * 3 + 1] = Math.random() * 7; p[i * 3 + 2] = (Math.random() - .5) * 60 - 10; }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: couleur, size: .018, transparent: true, opacity: .55, depthWrite: false }));
  scene.add(pts); return pts;
}

/* ---------- état ---------- */
let i = 0, courant = null, enPassage = false, textes = [], minuteurs = [], ouvert = false, chantes = [];
const souris = { x: 0, y: 0, tx: 0, ty: 0 };

function viderTextes() {
  minuteurs.forEach(clearTimeout); minuteurs = [];
  textes.forEach(t => { t.mesh.parent?.remove(t.mesh); t.mesh.material.map?.dispose(); t.mesh.material.dispose(); t.mesh.geometry.dispose(); });
  textes = [];
}
function afficher(f) {
  annoncer(f.texte.replace(/\n/g, ' '));
  if (f.ou === 'interruption') {
    const box = $('#interruption'); $('p', box).innerHTML = fr(f.texte).replace(/\n/g, '<br>');
    box.classList.add('est-la'); Son.souffle(false);
    minuteurs.push(setTimeout(() => box.classList.remove('est-la'), 3600));
    return;
  }
  const mesh = courant.env.placerTexte(f);
  if (mesh.userData.ecrit) mesh.userData.ecrit.value = 0;                 // la phrase s'écrit, lettre après lettre
  textes.push({ mesh, op: 0, cible: f.ou === 'reflet' ? .95 : 1 });
}
function annoncer(t) { const a = $('#annonce'); a.textContent = ''; setTimeout(() => a.textContent = t, 50); }

function entrerDans(k) {
  const cfg = parcours[k]; i = k;
  // V4 : lumière réglée salle par salle pour le noir et blanc
  document.body.dataset.salle = cfg.id;
  renderer.toneMappingExposure = ({ seuil: .9, miroir: 1, 'klub-verboten': 1.15, boucle: .8, 'one-way': 1.5, 'skirt-club': 1.7 })[cfg.id] ?? 2.3;
  if (courant && courant.cfg.id !== cfg.id) courant.env.quitter?.();
  viderTextes();
  const env = environnement(cfg);
  env.raz?.();
  courant = { cfg, env, t0: performance.now() / 1000 };
  env.surEvenement?.(ev => cfg.textes.filter(f => f.apres === ev).forEach((f, n) => minuteurs.push(setTimeout(() => afficher(f), 600 + n * 1500))));
  const echelle = reduit ? .35 : 1;
  // une phrase marquée « chant » apparaît quand la voix du morceau la dit (sinon, sans son, à son délai)
  chantes = cfg.textes.filter(f => !f.apres && f.chant != null).map(f => ({ f, fait: false }));
  cfg.textes.filter(f => !f.apres && (f.chant == null || !Son.actif)).forEach(f => minuteurs.push(setTimeout(() => { if (f.chant != null) { const c = chantes.find(c => c.f === f); if (!c || c.fait) return; c.fait = true; } afficher(f); }, (f.delai || 0) * 1000 * echelle)));
  Son.changer(cfg.son?.identite, cfg.son?.couches);
  $('#lieu').textContent = `${cfg.n} — ${cfg.titre}`;
  document.title = `${cfg.titre} — CRUSH, BABY!`;
  annoncer(`${cfg.n}. ${cfg.titre}`);
  majAgir();
  $('#finBoucle').hidden = true;
  if (cfg.variante === 'boucle') minuteurs.push(setTimeout(() => { $('#finBoucle').hidden = false; majAgir(); }, reduit ? 500 : Son.actif ? 30500 : 10500));
  // emplacements de développement (aperçu seulement)
  const dev = [];
  if (cfg.aVenir) dev.push(`Environment to come — ${cfg.prevu || ''}`);
  if (cfg.son?.voix?.aVenir) dev.push(`Voice to come — ${cfg.son.voix.prevu || ''}`);
  $('#dev').hidden = !(APERCU && dev.length); $('#dev').innerHTML = dev.map(fr).join('<br>');
  $('#btnPrec').hidden = k === 0; $('#btnSuiv').hidden = k === parcours.length - 1;
  env.redimensionner();
}

/* passage d'un espace à l'autre : par l'obscurité (ou la lumière) */
function aller(k, { sortie = true, cle = null } = {}) {
  if (enPassage || k < 0 || k >= parcours.length) return;
  enPassage = true; document.body.classList.remove('a-cible');
  const blanc = courant?.cfg.transition === 'blanc';
  const voile = $('#voile'); voile.classList.toggle('blanc', blanc);
  Son.souffle(blanc);
  // en passant le rideau : la phrase clé de la salle qu'on quitte s'écrit dans le noir, puis le nom de la suivante
  const phrase = $('#voilePhrase'), suite = $('#voileSuite');
  phrase.innerHTML = ''; suite.textContent = ''; voile.classList.remove('ecrit');
  let tenue = 0;
  if (cle) {
    let n = 0;
    const esc = ch => ch.replace(/[<&]/g, x => x === '<' ? '&lt;' : '&amp;');
    phrase.innerHTML = cle.split('\n').map(l => l.split(' ').map(m => `<span class="mot">${[...m].map(ch => `<span style="--i:${n++}">${esc(ch)}</span>`).join('')}</span>`).join(' ')).join('<br>');
    phrase.style.setProperty('--n', n);
    const c = parcours[k]; suite.textContent = c ? `${c.n} — ${c.titre}` : '';
    tenue = reduit ? 1800 : 1400 + n * 45 + 1700;
    requestAnimationFrame(() => voile.classList.add('ecrit'));
  }
  voile.classList.add('est-la');
  setTimeout(() => {
    entrerDans(k);
    setTimeout(() => { voile.classList.remove('est-la', 'ecrit'); enPassage = false; }, reduit ? 50 : 350);
  }, (reduit ? 100 : 700) + tenue);
}

async function agir() {
  if (!courant || enPassage || !ouvert) return;
  const { cfg, env } = courant;
  if (cfg.objet?.type === 'porte') Son.porte();
  const p = env.action();
  majAgir();
  if (!p) return;
  await p;
  if (cfg.objet.action === 'recommencer') { localStorage.setItem('expo2-boucles', String(+(localStorage.getItem('expo2-boucles') || 0) + 1)); aller(0); }
  else aller(i + 1);
}
function majAgir() {
  const b = $('#btnAgir'); if (!courant) return;
  const l = courant.env.label || courant.cfg.objet?.label || '';
  b.textContent = l; b.hidden = !l || !courant.env.cibles.length || !$('#finBoucle').hidden;
}

/* ---------- ouverture ---------- */
$('#ouvLabel').textContent = X.label;
$('#ouvSous').textContent = X.sousTitre;
$('#ouvSign').textContent = X.signature;
$('#lienQuitter').href = $('#lienSortir').href = X.sortie;
const date = X.vernissage?.date ? new Date(X.vernissage.date) : null;
if (date) {
  $('#ouvDate').hidden = false;
  const maj = () => {
    const s = (date - new Date()) / 1000, lisible = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + ' · ' + date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    if (s > 0) { $('#ouvDate').textContent = `Opening ${lisible} — in ${Math.floor(s / 86400)} d ${Math.floor(s % 86400 / 3600)} h ${Math.floor(s % 3600 / 60)} min`;
      $('#btnEntrer').disabled = X.vernissage.verrou && !APERCU; }
    else { $('#ouvDate').textContent = `Opening ${lisible}`; $('#btnEntrer').disabled = false; }
  };
  maj(); setInterval(maj, 30000);
}
function basculerSon(oui = !Son.actif) {
  Son.activer(oui, courant?.cfg.son?.couches);
  document.querySelectorAll('.son-bascule').forEach(b => b.setAttribute('aria-pressed', String(oui)));
}
$('#btnSonOuv').addEventListener('click', () => basculerSon());
window.__activerSon = basculerSon;
$('#btnSon').addEventListener('click', () => basculerSon());
$('#btnEntrer').addEventListener('click', () => {
  ouvert = true; document.body.classList.remove('est-ouverture');
  if (Son.actif) Son.changer(courant.cfg.son?.identite, courant.cfg.son?.couches); else basculerSon(true);   // entrer, c'est entendre
  const salle = new URLSearchParams(location.search).get('salle'), kS = salle ? X.scenes.findIndex(c => c.id === salle) : -1;   // ?salle=whole-festival : ouvrir directement une salle
  if (kS > 0) { entrerDans(0); aller(kS, { sortie: false }); } else entrerDans(0);
  canvas.focus?.();
  montrerNav();
});
entrerDans(0);                     // le couloir vit déjà derrière le carton

/* ---------- mode TV (?tv) : l'exposition se visite toute seule, en boucle, sans interaction ----------
   Le Seuil et le Miroir suivent le morceau ; dans chaque salle, l'objet est touché, la voix raconte,
   puis on passe ; la Boucle ramène au début. Pour le son sans clic : Chrome en kiosque avec
   --autoplay-policy=no-user-gesture-required (sinon, un seul clic au démarrage). */
if (TV) {
  document.body.classList.add('mode-tv');
  const style = document.createElement('style');
  style.textContent = '.mode-tv .nav, .mode-tv .fleche, .mode-tv .agir, .mode-tv .etiquette-curseur, .mode-tv #plan { display: none !important; } .mode-tv, .mode-tv * { cursor: none !important; }';
  document.head.appendChild(style);
  let tChant = 0, etape = 0, tEtape = 0, scene = null;
  addEventListener('voix-temps', e => { if (e.detail.sc === 'a-crush-is-a-mirror') tChant = e.detail.t; });
  const garderEveil = () => navigator.wakeLock?.request('screen').catch(() => {});
  setTimeout(() => { if (!ouvert) $('#btnEntrer').click(); garderEveil(); }, 2500);
  addEventListener('pointerdown', () => { if (!ouvert) $('#btnEntrer').click(); if (!Son.actif) basculerSon(true); }, { once: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) garderEveil(); });
  setInterval(() => {
    if (!ouvert || enPassage || !courant) return;
    if (courant !== scene) { scene = courant; etape = 0; tEtape = performance.now(); if (courant.cfg.id === 'seuil') tChant = 0; }
    const { cfg, env } = courant, age = (performance.now() - tEtape) / 1000;
    if (cfg.id === 'seuil') { if (etape === 0 && (tChant >= 26.5 || age > 40)) { etape = 1; agir(); } return; }
    if (cfg.id === 'miroir') { if (etape === 0 && (tChant >= 104 || age > 90)) { etape = 1; agir(); } return; }
    if (cfg.id === 'boucle') { if (etape === 0 && age > (Son.actif ? 34 : 20)) { etape = 1; agir(); } return; }
    // une salle d'épisode : on lit les murs, on touche l'objet, la voix raconte, puis on passe
    if (etape === 0 && age > 7) { etape = 1; tEtape = performance.now(); agir(); }
    else if (etape === 1 && env.cibles?.length && age > 4) { etape = 2; tEtape = performance.now(); }
    else if (etape === 2 && age > 3) { etape = 3; agir(); }
  }, 500);
}

/* ---------- navigation fantôme ---------- */
let nav = null;
function montrerNav() { document.body.classList.add('nav-visible'); clearTimeout(nav); nav = setTimeout(() => document.body.classList.remove('nav-visible'), 2800); }
$('#btnPrec').addEventListener('click', () => aller(i - 1));
$('#btnSuiv').addEventListener('click', () => aller(i + 1));
$('#btnAgir').addEventListener('click', agir);
$('#btnRecommencer').addEventListener('click', agir);

const plan = $('#plan');
function ouvrirPlan() {
  $('#planListe').innerHTML = X.scenes.map(s => {
    const k = parcours.indexOf(s);
    return `<li ${k === i ? 'aria-current="true"' : ''}><button type="button" ${k < 0 ? 'disabled class="bientot"' : `data-k="${k}"`}><span class="n">${s.n}</span><span class="t">${fr(s.titre)}${k < 0 ? ' <span class="petit">· soon</span>' : ''}</span></button></li>`;
  }).join('');
  plan.hidden = false; plan.querySelector('button[data-k]')?.focus();
}
const fermerPlan = () => { plan.hidden = true; };
$('#btnPlan').addEventListener('click', ouvrirPlan);
$('#planFermer').addEventListener('click', fermerPlan);
plan.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { fermerPlan(); if (!ouvert) $('#btnEntrer').click(); aller(+b.dataset.k); } });

const btnEcran = $('#btnEcran');
if (document.fullscreenEnabled) {
  btnEcran.hidden = false;
  const bascule = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
  btnEcran.addEventListener('click', bascule);
  document.addEventListener('fullscreenchange', () => btnEcran.textContent = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen');
  window._ecran = bascule;
}

/* ---------- entrées ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let survol = false;
addEventListener('pointermove', e => {
  document.body.classList.remove('mode-clavier');
  souris.tx = e.clientX / innerWidth * 2 - 1; souris.ty = -(e.clientY / innerHeight * 2 - 1);
  ndc.set(souris.tx, souris.ty);
  const et = $('#etiquette'); et.style.left = e.clientX + 'px'; et.style.top = e.clientY + 'px';
  if (ouvert) montrerNav();
});
canvas.addEventListener('click', () => { if (survol) agir(); });
canvas.addEventListener('touchend', e => { const t = e.changedTouches[0]; ndc.set(t.clientX / innerWidth * 2 - 1, -(t.clientY / innerHeight * 2 - 1)); if (testerCible()) agir(); else montrerNav(); }, { passive: true });
function testerCible() {
  if (!courant || !ouvert || enPassage) return false;
  ray.setFromCamera(ndc, courant.env.camera);
  return ray.intersectObjects(courant.env.cibles, false).length > 0;
}
addEventListener('keydown', e => {
  if (e.target.closest('input, textarea')) return;
  document.body.classList.add('mode-clavier');
  if (!plan.hidden) { if (e.key === 'Escape') fermerPlan(); return; }
  if (!ouvert) { if (e.key === 'Enter' && document.activeElement === document.body) $('#btnEntrer').click(); return; }
  montrerNav();
  if (e.key === 'ArrowRight' || e.key === 'PageDown') aller(i + 1);
  else if (e.key === 'ArrowLeft' || e.key === 'PageUp') aller(i - 1);
  else if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === document.body) { e.preventDefault(); agir(); }
  else if (e.key === 'Escape') ouvrirPlan();
  else if (e.key.toLowerCase() === 'm') basculerSon();
  else if (e.key.toLowerCase() === 'f') window._ecran?.();
});
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight, false); Object.values(caches).forEach(e => e.redimensionner()); });
document.addEventListener('visibilitychange', () => { if (document.hidden) Son.taire(true); });

if (APERCU || location.hostname === 'localhost') window.__expo = { caches, renderer, get courant() { return courant; }, aller };

/* ---------- les mots du morceau, au moment où la voix les dit ---------- */
addEventListener('voix-temps', e => {
  for (const c of chantes) if (!c.fait && e.detail.t >= c.f.chant - .9) { c.fait = true; afficher(c.f); }
});

/* ---------- sous-titres de la voix au téléphone ---------- */
const st = $('#soustitre');
addEventListener('voix-temps', e => {
  const cues = (window.EXPO2_ST || {})[e.detail.sc] || [], t = e.detail.t;
  const c = cues.find(c => t >= c[0] - .1 && t < c[1] + .35);
  const txt = c ? c[2] : '';
  if (st.textContent !== txt) { st.textContent = txt; st.classList.toggle('est-la', !!txt); }
});
addEventListener('voix-fin', () => { st.textContent = ''; st.classList.remove('est-la'); });

/* ---------- boucle de rendu ---------- */
const horloge = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(.05, horloge.getDelta()), t = horloge.elapsedTime;
  if (!courant || document.hidden) return;
  const k = reduit ? 1 : Math.min(1, dt * 2.2);
  souris.x += (souris.tx - souris.x) * k; souris.y += (souris.ty - souris.y) * k;
  const r = courant.env.update(t, dt, souris);
  if (typeof r === 'number') Son.distorsion(r);
  textes.forEach(x => { if (x.mesh.userData.eteint) x.cible = 0; x.op += (x.cible - x.op) * Math.min(1, dt * 3); x.mesh.material.opacity = x.op;
    const e = x.mesh.userData.ecrit; if (e && e.value < 1 && x.cible > 0) e.value = Math.min(1, e.value + dt * 16 / Math.max(8, x.mesh.userData.signes)); if (x.mesh.userData.suit) x.mesh.lookAt(courant.env.camera.position); });
  if (courant.env.poussiere && !reduit) courant.env.poussiere.rotation.y = Math.sin(t * .02) * .05, courant.env.poussiere.position.y = Math.sin(t * .1) * .1;
  survol = testerCible();
  document.body.classList.toggle('a-cible', survol);
  if (survol) $('#etiquette').textContent = courant.env.label || courant.cfg.objet?.label || '';
  if (courant.env.cibles.length !== +($('#btnAgir').dataset.n || -1)) { $('#btnAgir').dataset.n = courant.env.cibles.length; majAgir(); }
  renderer.render(courant.env.scene, courant.env.camera);
});
