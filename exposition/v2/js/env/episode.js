/* UNE SALLE PAR ÉPISODE
   Une pièce nue, d'une seule matière, dont les murs se couvrent des mots de l'épisode (repris de sa transcription).
   Au milieu, sur un socle, le téléphone : il sonne ; décroché, il fait entendre un fragment de l'épisode.
   Puis le passage s'ouvre — différent dans chaque salle : porte, rideau, fente de lumière, grandes portes.
   Réglages (contenu/scenes.js → salle) :
     matiere 'beton' | 'laque' | 'velours'   mur, sol, mots, lumiere : couleurs
     largeur, profondeur, hauteur            passage { type: 'porte' | 'portes' | 'rideau' | 'lumiere', couleur } */
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { concrete } from '../beton.js?v=160050';
import { planTexte } from '../texte.js?v=160050';
import { EXPERIENCES, regler } from './experiences.js?v=160050';
import { creerTelephone } from '../telephone.js?v=160050';

export function creer({ mobile, reduit, son, renderer }, cfg) {
  const R = Object.assign({ matiere: 'beton', mur: '#d9c6c8', sol: '#8a7f80', mots: '#561E2C', lumiere: '#fff0ec', fond: '#141414',
    largeur: 11, profondeur: 15, hauteur: 7, passage: { type: 'porte' } }, cfg.salle || {});
  const W = R.largeur, D = R.profondeur, H = R.hauteur;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(R.fond); scene.fog = new THREE.Fog(R.fond, D * 1.4, D * 4);
  const camera = new THREE.PerspectiveCamera(mobile ? 66 : 54, innerWidth / innerHeight, .05, 200);

  // paillettes : une matière nacrée, semée de petits éclats qui scintillent
  const eclats = [];
  const paillettes = (base, rep) => {
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    const e = document.createElement('canvas'); e.width = e.height = 512; const ge = e.getContext('2d'); ge.fillStyle = '#000'; ge.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1600; i++) { const x = Math.random() * 512, y = Math.random() * 512, r = Math.random() < .85 ? 1.3 : 2.2, col = ['#ffffff', '#ffd6e2', '#f3d9a6', '#e8c8ff'][i % 4];
      g.fillStyle = col; g.globalAlpha = .35; g.fillRect(x, y, r, r); ge.fillStyle = col; ge.globalAlpha = Math.random(); ge.fillRect(x, y, r, r); }
    const T = (k) => { const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t; };
    const m = new THREE.MeshPhysicalMaterial({ map: T(c), emissive: '#ffffff', emissiveMap: T(e), emissiveIntensity: .35, roughness: .32, metalness: .25, clearcoat: 1, clearcoatRoughness: .2, iridescence: .2 });
    eclats.push(m); return m;
  };
  const matiere = R.matiere === 'paillettes' ? paillettes(R.mur, 1.6) : R.matiere === 'laque' ? new THREE.MeshPhysicalMaterial({ color: R.mur, roughness: .55, clearcoat: .7, clearcoatRoughness: .38, metalness: .05 })
    : R.matiere === 'velours' ? new THREE.MeshPhysicalMaterial({ color: R.mur, roughness: .95, sheen: 1, sheenRoughness: .4, sheenColor: new THREE.Color(R.mur).offsetHSL(0, -.05, .25) })
    : concrete(R.mur, .2, { roughness: .9 });
  const XP = EXPERIENCES[R.experience] ? (regler(reduit), EXPERIENCES[R.experience]) : null;
  const plan = (w, h, m) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  // la pièce
  const fondMur = plan(W, H, matiere); fondMur.position.set(0, H / 2, -D / 2); scene.add(fondMur);
  const g = plan(D, H, matiere); g.position.set(-W / 2, H / 2, 0); g.rotation.y = Math.PI / 2; scene.add(g);
  const d = plan(D, H, matiere); d.position.set(W / 2, H / 2, 0); d.rotation.y = -Math.PI / 2; scene.add(d);
  const derr = plan(W, H, matiere); derr.position.set(0, H / 2, D / 2); derr.rotation.y = Math.PI; scene.add(derr);
  const toit = plan(W, D, matiere); toit.position.y = H; toit.rotation.x = Math.PI / 2; scene.add(toit);
  let refl = null; if (!mobile) { const r = refl = new Reflector(new THREE.PlaneGeometry(W, D), { textureWidth: innerWidth * .5 | 0, textureHeight: innerHeight * .5 | 0, color: R.sol }); r.rotation.x = -Math.PI / 2; scene.add(r); }
  const sol = plan(W, D, R.matiere === 'paillettes' ? Object.assign(paillettes(R.sol, 2), { transparent: !mobile, opacity: mobile ? 1 : .8 }) : R.matiere === 'beton' ? concrete(R.mur, .22, { roughness: .6, transparent: !mobile, opacity: mobile ? 1 : .78 })
    : new THREE.MeshStandardMaterial({ color: R.sol, roughness: .25, metalness: .2, transparent: !mobile, opacity: mobile ? 1 : .7 }));
  sol.rotation.x = -Math.PI / 2; sol.position.y = .003; scene.add(sol);
  scene.add(new THREE.HemisphereLight('#ffffff', R.fond, R.matiere === 'beton' ? 1 : .7));
  const lampe = new THREE.PointLight(R.lumiere, 22, D * 1.4, 1.4); lampe.position.set(0, H - .5, D / 2 - 2); scene.add(lampe);
  const douche = new THREE.SpotLight(R.lumiere, 60, 12, .4, .6, 1.2); douche.position.set(0, H - .2, D / 2 - 5.2); douche.target.position.set(0, 0, D / 2 - 5.2); scene.add(douche, douche.target);

  // l'expérience propre à la salle (objet, décor), sinon le socle et le téléphone
  const xp = XP ? XP({ scene, W, D, H, mobile, renderer }) : null;
  if (xp?.solNoir) { sol.visible = false; if (refl) refl.visible = false; lampe.intensity = 0; douche.intensity = 0; }
  if (xp?.sansMurs) { [fondMur, g, d, derr, toit].forEach(m => m.visible = false); scene.fog = xp.brume || new THREE.Fog(R.fond, 16, 70); }
  let tel;
  if (xp?.objet) { const o = xp.objet; tel = { groupe: o.groupe, zone: o.zone, combine: { position: { y: 0 } }, lever: k => o.active(k) }; }
  else {
    const socle = new THREE.Mesh(new THREE.BoxGeometry(.6, .95, .6), matiere);
    socle.position.set(0, .475, D / 2 - 5.2); scene.add(socle);
    tel = creerTelephone(mobile); tel.groupe.position.set(0, .95, D / 2 - 5.2); tel.groupe.scale.setScalar(1.25); tel.groupe.rotation.y = .3; scene.add(tel.groupe);
  }

  // le passage, dans le mur du fond
  const P = R.passage, px = P.x ?? -W * .22;
  const pw = P.type === 'portes' ? Math.min(W * .5, 4.4) : P.type === 'lumiere' ? .03 : 1.5, ph = P.type === 'portes' ? Math.min(H * .78, 7.5) : 3.1;
  const jour = plan(P.type === 'rideau' ? 2.2 : P.type === 'lumiere' ? .03 : pw, ph, new THREE.MeshBasicMaterial({ color: '#fff6f4', toneMapped: false, fog: false }));
  jour.position.set(px, ph / 2, -D / 2 + .005); scene.add(jour); if (P.type === 'aucun') jour.visible = false;
  const zone = new THREE.Mesh(new THREE.BoxGeometry(Math.max(1.6, pw + .3), ph + .3, .4), new THREE.MeshBasicMaterial({ visible: false }));
  zone.position.set(px, ph / 2, -D / 2 + .2); scene.add(zone);
  const battants = [], lames = [];
  const coulP = new THREE.MeshPhysicalMaterial({ color: P.couleur || '#561E2C', roughness: .5, clearcoat: R.matiere === 'laque' ? 1 : 0, sheen: R.matiere === 'velours' ? 1 : 0, sheenColor: new THREE.Color('#b2566d') });
  if (P.type === 'porte' || P.type === 'portes') {
    const n = P.type === 'portes' ? 2 : 1, bw = pw / n;
    for (let k = 0; k < n; k++) {
      const piv = new THREE.Group(); piv.position.set(px + (k ? pw / 2 : -pw / 2), 0, -D / 2 + .06); scene.add(piv);
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw - .01, ph, .1), coulP); b.position.set((k ? -1 : 1) * bw / 2, ph / 2, 0); piv.add(b);
      piv.userData.sens = k ? -1 : 1; battants.push(piv);
    }
    // un filet de lumière autour
    const fil = new THREE.MeshBasicMaterial({ color: '#ffe8ea', toneMapped: false, fog: false });
    for (const [w, h, x, y] of [[.02, ph, px - pw / 2, ph / 2], [.02, ph, px + pw / 2, ph / 2], [pw, .02, px, ph]]) { const l = plan(w, h, fil); l.position.set(x, y, -D / 2 + .01); scene.add(l); }
  } else if (P.type === 'rideau') {
    const n = 14;
    for (let k = 0; k < n; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(2.2 / n - .006, ph, .02), coulP); l.position.set(px - 1.1 + (k + .5) * 2.2 / n, ph / 2, -D / 2 + .08); l.userData.x0 = l.position.x; scene.add(l); lames.push(l); }
  }

  // les mots de l'épisode, sur les trois murs
  // emplacements : le fond, puis chaque mur de côté en deux colonnes (loin, près)
  const haut = R.haut || Math.min(H - .6, 2 + D * .38), L = D - 4.2, z0 = -D / 2 + .7;
  const murs = [
    { pos: (u, y) => new THREE.Vector3(u, y, -D / 2 + .02), rot: 0, a: -W / 2 + .5, b: W / 2 - .5, bas: ph + 1.4 },
    { pos: (u, y) => new THREE.Vector3(-W / 2 + .02, y, u), rot: Math.PI / 2, a: z0, b: z0 + L / 2, bas: R.basCote ?? .8 },
    { pos: (u, y) => new THREE.Vector3(W / 2 - .02, y, u), rot: -Math.PI / 2, a: z0, b: z0 + L / 2, bas: R.basCote ?? .8 },
    { pos: (u, y) => new THREE.Vector3(-W / 2 + .02, y, u), rot: Math.PI / 2, a: z0 + L / 2 + .2, b: z0 + L, bas: R.basCote ?? .8 },
    { pos: (u, y) => new THREE.Vector3(W / 2 - .02, y, u), rot: -Math.PI / 2, a: z0 + L / 2 + .2, b: z0 + L, bas: R.basCote ?? .8 },
  ];
  const curseurs = murs.map((m, i) => haut - (i % 2 ? .1 : i ? .35 : 0));
  let n = 0;
  function placerTexte(f) {
    if (f.ou === 'fond') {                                  // la phrase qui reste, au-dessus du passage
      const m = planTexte(f.texte, { largeur: Math.min(W * .42, .2 * f.texte.length), couleur: R.mots, taille: 170, italique: true, align: 'center' });
      m.position.set(px, ph + .35 + m.userData.hauteur / 2, -D / 2 + .03); scene.add(m); return m;
    }
    const grand = n % 4 === 0, lignes = f.texte.split('\n'), long = Math.max(...lignes.map(l => l.length));
    const ordre = [[0, 1, 2, 3, 4], [1, 2, 0, 4, 3], [2, 1, 0, 3, 4]][n % 3];
    let k = -1, m, h, larg;
    for (const red of [1, .75, .55]) {
      for (const c of ordre) {
        const place = murs[c].b - murs[c].a;
        larg = Math.min(place * (mobile && !c ? .62 : .92), (grand ? .2 : .14) * long + .5) * red;
        const essai = planTexte(f.texte, { largeur: larg, couleur: R.mots, taille: 160, italique: n % 3 === 2 });
        if (curseurs[c] - essai.userData.hauteur >= murs[c].bas) { k = c; m = essai; h = essai.userData.hauteur; break; }
        essai.material.map.dispose(); essai.material.dispose(); essai.geometry.dispose();
      }
      if (k >= 0) break;
    }
    if (k < 0) return planTexte('', { largeur: .01 });       // plus de place : la phrase reste dans la voix
    const mur = murs[k];
    const libre = mur.b - mur.a - larg, u = (mur.rot < 0 ? -1 : 1) * 0 + mur.a + larg / 2 + ((n * .618) % 1) * Math.max(0, libre);
    const y = curseurs[k] - h / 2; curseurs[k] -= h + .22;
    m.position.copy(mur.pos(u, y)); m.rotation.y = mur.rot; scene.add(m);
    n++;
    return m;
  }

  // sonne → décroché → passage ouvert → on passe
  let etat = 'sonne', prochaine = 2.5, dec = 0, ouv = 0, sortir = 0, finSortie = null, evenement = null, t0 = null;
  const pos = new THREE.Vector3(), vise = new THREE.Vector3();
  function update(t, dt, souris) {
    if (t0 === null) t0 = t;
    const age = t - t0;
    if (etat === 'sonne') {
      prochaine -= dt; if (prochaine <= 0) { xp ? son.signal(xp.bruit) : son.sonnerie(); prochaine = 9; }
      xp?.objet?.idle(t);
      const c = (9 - prochaine) % 9, sonne = c < 1.5 || (c > 3 && c < 4.5);
      tel.combine.position.y = .175 + (sonne && !reduit ? Math.abs(Math.sin(t * 60)) * .004 : 0);
    }
    if (etat === 'decroche' || etat === 'ouvert') { dec = Math.min(1, dec + dt / 1.2); tel.lever(etat === 'ouvert' ? Math.max(0, 1 - ouv * 2) : dec); }
    if (etat === 'ouvert') {
      ouv = Math.min(1, ouv + dt / 2.6); const e = 1 - Math.pow(1 - ouv, 3);
      battants.forEach(b => b.rotation.y = b.userData.sens * -e * 1.4);
      lames.forEach(l => { const s = Math.sign(l.userData.x0 - px) || 1; l.position.x = l.userData.x0 + s * e * (.4 + Math.abs(l.userData.x0 - px) * .6); l.rotation.z = s * e * .06; });
      if (P.type === 'lumiere') jour.scale.x = 1 + e * 60;
    }
    eclats.forEach((m, k) => m.emissiveIntensity = .32 + Math.sin(t * 2.3 + k * 1.7) * .1);
    xp?.update?.(t, dt, { camera, etat, ouv });
    if (xp?.sortie && etat === 'ouvert') xp.ouvrir?.(1 - Math.pow(1 - ouv, 3));
    if (sortir) { sortir = Math.min(1, sortir + dt / 2.4); if (sortir >= 1 && finSortie) { const f = finSortie; finSortie = null; f(); } }
    // caméra : à l'entrée de la pièce, avance lentement
    const av = reduit ? 0 : Math.min(1, age / 30);
    pos.set(souris.x * .5 + (mobile ? 0 : 1.2), 1.62 + souris.y * .15, D / 2 - 1.2 - av * 1.6);
    const balaye = mobile && !reduit ? Math.sin(age * .22) * W * .55 : 0;       // sur téléphone : on parcourt les murs du regard
    vise.set(souris.x * 2.4 - .3 + balaye, 1.9 + souris.y * 1.2, -D / 2 + Math.abs(balaye) * .6);
    xp?.camera?.(age, souris, pos, vise, t);
    if (sortir) { const e = sortir * sortir, S = xp?.sortie; pos.lerp(S ? new THREE.Vector3(S.x, 1.6, S.z - .6) : new THREE.Vector3(px, 1.6, -D / 2 - .4), e); vise.lerp(S ? new THREE.Vector3(S.x, 1.5, S.z - 8) : new THREE.Vector3(px, 1.6, -D / 2 - 8), Math.min(1, sortir * 1.5)); }
    camera.position.copy(pos); camera.lookAt(vise);
  }
  return {
    scene, camera, update, placerTexte,
    get cibles() { return etat === 'sonne' ? [tel.zone] : etat === 'ouvert' ? xp?.sortie ? [xp.zoneSortie] : [zone, ...battants.map(b => b.children[0]), ...lames] : []; },
    get label() { return etat === 'sonne' ? (xp?.label || 'Pick up') : (P.label || 'Go through'); },
    surEvenement(f) { evenement = f; },
    action() {
      if (etat === 'sonne') {
        etat = 'decroche'; son.tonalite(1);
        const fin = () => { son.occupe(3); setTimeout(() => { etat = 'ouvert'; dispatchEvent(new CustomEvent('voix-fin')); if (P.type !== 'rideau' && P.type !== 'lumiere') son.porte(); evenement && evenement('appel'); }, 1500); };
        const v = cfg.son?.voix;
        if (v && !v.aVenir && !son.actif) window.__activerSon?.(true);   // décrocher, c'est vouloir entendre
        if (v && !v.aVenir && son.actif) setTimeout(() => son.parler(v, window.EXPO2.sc, fin), 1100);
        else setTimeout(fin, 2600);
        return null;
      }
      if (etat === 'ouvert') { sortir = .001; return new Promise(r => { finSortie = r; }); }
      return null;
    },
    redimensionner() { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); },
    raz() { n = 0; murs.forEach((m, i) => curseurs[i] = haut - (i % 2 ? .1 : i ? .35 : 0)); etat = 'sonne'; prochaine = 2.5; dec = 0; ouv = 0; sortir = 0; t0 = null; tel.lever(0);
      battants.forEach(b => b.rotation.y = 0); lames.forEach(l => { l.position.x = l.userData.x0; l.rotation.z = 0; }); jour.scale.x = 1; },
    quitter() { son.taire(true); },
  };
}
