/* I — LE SEUIL / VII — LA BOUCLE
   Un couloir de béton rose meurtri, sans fin. Un sol mouillé qui reflète. Des lignes de lumière artificielle.
   Au bout, une seule porte de velours bordeaux. En variante « boucle » : le même couloir, presque —
   la lumière a viré, la porte est entrouverte, un autre fragment est apparu sur le mur. */
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { concrete } from '../beton.js?v=222845';
import { planTexte } from '../texte.js?v=222845';

export function creer({ mobile, reduit }, cfg) {
  const boucle = cfg.variante === 'boucle';
  const scene = new THREE.Scene();
  const FOND = new THREE.Color(boucle ? '#1a0d10' : '#141414');
  scene.background = FOND; scene.fog = new THREE.Fog(FOND, 18, 125);
  const camera = new THREE.PerspectiveCamera(mobile ? 62 : 50, innerWidth / innerHeight, .05, 300);

  const L = 4.4, H = 7.2, Z0 = 30, ZP = -34;              // largeur, hauteur, début, porte
  const longueur = Z0 - ZP;
  const C = concrete(boucle ? '#c7a6ab' : '#d9c6c8', .2, { roughness: .92 });
  const plan = (w, h, m) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  // murs, plafond
  const mg = plan(longueur, H, C); mg.position.set(-L / 2, H / 2, (Z0 + ZP) / 2); mg.rotation.y = Math.PI / 2; scene.add(mg);
  const md = plan(longueur, H, C); md.position.set(L / 2, H / 2, (Z0 + ZP) / 2); md.rotation.y = -Math.PI / 2; scene.add(md);
  const pl = plan(L, longueur, C); pl.position.set(0, H, (Z0 + ZP) / 2); pl.rotation.x = Math.PI / 2; scene.add(pl);
  // mur du fond, percé pour la porte
  const PW = 1.5, PH = 3.1;
  { const s = new THREE.Shape(); s.moveTo(-L / 2, 0); s.lineTo(L / 2, 0); s.lineTo(L / 2, H); s.lineTo(-L / 2, H); s.closePath();
    const t = new THREE.Path(); t.moveTo(-PW / 2, 0); t.lineTo(PW / 2, 0); t.lineTo(PW / 2, PH); t.lineTo(-PW / 2, PH); t.closePath(); s.holes.push(t);
    const g = new THREE.ExtrudeGeometry(s, { depth: .6, bevelEnabled: false }); const f = new THREE.Mesh(g, C); f.position.z = ZP - .6; scene.add(f); }
  // derrière la porte : la lumière
  const lumiere = plan(PW * 3, PH * 2, new THREE.MeshBasicMaterial({ color: boucle ? '#ffd9df' : '#fff4f2', fog: false, toneMapped: false }));
  lumiere.position.set(0, PH / 2, ZP - 1.2); scene.add(lumiere);
  // la porte : velours bordeaux
  const velours = new THREE.MeshPhysicalMaterial({ color: '#561E2C', roughness: .95, sheen: 1, sheenRoughness: .45, sheenColor: new THREE.Color('#b2566d') });
  const pivot = new THREE.Group(); pivot.position.set(-PW / 2, 0, ZP - .3); scene.add(pivot);
  const porte = new THREE.Mesh(new THREE.BoxGeometry(PW - .02, PH - .02, .1), velours); porte.position.set(PW / 2, PH / 2, 0); pivot.add(porte);
  const poignee = new THREE.Mesh(new THREE.SphereGeometry(.045, 16, 12), new THREE.MeshStandardMaterial({ color: '#ddd', metalness: 1, roughness: .12 }));
  poignee.position.set(PW - .2, PH * .48, .08); pivot.add(poignee);
  // la lumière qui passe sous la porte
  const fente = plan(PW - .1, .025, new THREE.MeshBasicMaterial({ color: '#fff0ee', toneMapped: false, fog: false }));
  fente.rotation.x = -Math.PI / 2; fente.position.set(0, .002, ZP - .26); scene.add(fente);
  // la porte ne ferme pas tout à fait : un filet de lumière la dessine dans le noir
  const filet = new THREE.MeshBasicMaterial({ color: '#ffe8ea', toneMapped: false, fog: false });
  for (const [w, h, x, y] of [[.02, PH, -PW / 2 + .012, PH / 2], [.02, PH, PW / 2 - .012, PH / 2], [PW, .02, 0, PH - .012]]) {
    const l = plan(w, h, filet); l.position.set(x, y, ZP - .24); scene.add(l); }
  if (boucle) pivot.rotation.y = -.32;                  // entrouverte

  // sol mouillé : un miroir sous une peau de béton translucide
  if (!mobile) {
    const ref = new Reflector(new THREE.PlaneGeometry(L, longueur), { textureWidth: innerWidth * .6 | 0, textureHeight: innerHeight * .6 | 0, color: boucle ? '#7d5a61' : '#8a7f80' });
    ref.rotation.x = -Math.PI / 2; ref.position.set(0, 0, (Z0 + ZP) / 2); scene.add(ref);
  }
  const peau = plan(L, longueur, concrete('#b8a3a5', .2, { roughness: .55, transparent: !mobile, opacity: mobile ? 1 : .72 }));
  peau.rotation.x = -Math.PI / 2; peau.position.set(0, .004, (Z0 + ZP) / 2); scene.add(peau);

  // lignes de lumière artificielle, aux arêtes du plafond
  const neon = new THREE.MeshBasicMaterial({ color: boucle ? '#ffb7c3' : '#fff1ee', toneMapped: false });
  for (const x of [-L / 2 + .04, L / 2 - .04]) { const n = new THREE.Mesh(new THREE.BoxGeometry(.04, .04, longueur), neon); n.position.set(x, H - .04, (Z0 + ZP) / 2); scene.add(n); }
  scene.add(new THREE.HemisphereLight(boucle ? '#ffd0d8' : '#fff2f0', '#3a2a2c', boucle ? .55 : .7));
  const lampes = [];
  for (let z = Z0 - 8; z > ZP; z -= 16) { const p = new THREE.PointLight(boucle ? '#ffb4c0' : '#fff0ec', 14, 16, 1.6); p.position.set(0, H - .6, z); scene.add(p); lampes.push(p); }
  const devant = new THREE.PointLight('#ffe9e6', 6, 9, 1.4); devant.position.set(0, 2.2, ZP + 2.5); scene.add(devant);

  // textes sur les murs : ils apparaissent devant vous, d'un côté puis de l'autre, à des hauteurs et des tailles différentes
  let nMur = 0; const phrases = []; const dernier = { '-1': 99, '1': 99 };
  const hauteurs = [2.4, 3.2, 2, 3.6, 2.6, 2.2, 3.4, 2.5];
  function placerTexte(f) {
    const coul = boucle ? '#ffd9e2' : '#561E2C';
    if (f.ou === 'fond') {                                   // au-dessus de la porte
      const m = planTexte(f.texte, { largeur: L * .86, couleur: coul, taille: 150, align: 'center', italique: true });
      m.position.set(0, PH + .4 + m.userData.hauteur / 2, ZP + .02); scene.add(m); return m;
    }
    const grand = nMur % 3 === 0, taille = grand ? 1 : .72;
    const m = planTexte(f.texte, { largeur: Math.min(grand ? 9 : 7, (.27 * Math.max(...f.texte.split('\n').map(l => l.length)) + 1) * (grand ? 1 : .85)), couleur: coul, taille: 160, italique: nMur % 4 === 3 });
    const cote = nMur % 2 ? 1 : -1;
    const zt = Math.max(ZP + 5, Math.min(camera.position.z - (nMur === 0 ? (mobile ? 5.5 : 4.5) + m.geometry.parameters.width / 2 : (mobile ? 9 : 11)), dernier[cote] - m.geometry.parameters.width - 1.5));   // la première phrase : tout de suite, devant soi
    dernier[cote] = zt - m.geometry.parameters.width / 2;
    m.position.set(cote * (L / 2 - .01), hauteurs[nMur % hauteurs.length], zt); m.rotation.y = -cote * Math.PI / 2; scene.add(m);
    phrases.push(m.position.clone());                       // on ralentira devant elle
    nMur++;
    return m;
  }

  // caméra : une lente avancée vers la porte
  const depart = boucle ? 8 : 14, arret = ZP + 6.5;
  let z = depart, ouverture = 0, ouvre = false, finOuverture = null, t0 = 0;
  const regard = new THREE.Vector3();
  function update(t, dt, souris) {
    const devant = phrases.find(p => z - p.z > 2.5 && z - p.z < 11);   // une phrase à lire, juste devant
    const lecture = devant ? .42 : 1;
    if (!ouvre) z = Math.max(arret, z - dt * (reduit ? 0 : 2.1 * lecture * Math.min(1, Math.max(.15, (z - arret) / 5))));
    else { ouverture = Math.min(1, ouverture + dt / 2.6); z += (ZP - 1.6 - z) * Math.min(1, dt * ouverture * 1.6); if (ouverture >= 1 && finOuverture) { const f = finOuverture; finOuverture = null; f(); } }
    const respir = reduit ? 0 : Math.sin(t * .6) * .025;
    camera.position.set(souris.x * .35, 1.62 + respir + souris.y * .12, z);
    regard.set(souris.x * 1.3, 1.55 + souris.y * .5, z - 10);
    if (devant && !ouvre) { const d = z - devant.z, w = Math.max(0, Math.min(1, (11 - d) / 3, (d - 2.5) / 2.5)) * .5; regard.lerp(devant, w); }
    camera.lookAt(regard);
    const ease = 1 - Math.pow(1 - ouverture, 3);
    pivot.rotation.y = boucle ? -.32 - ease * 1.2 : -ease * 1.45;
    lampes.forEach((l, i) => l.intensity = (boucle ? 11 : 14) * (1 + (reduit ? 0 : Math.sin(t * 1.7 + i) * .02)));
  }
  return {
    scene, camera, update, placerTexte,
    cibles: [porte, poignee],
    action() { if (ouvre) return Promise.resolve(); ouvre = true; return new Promise(r => { finOuverture = r; }); },
    redimensionner() { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); },
    raz() { z = depart; ouverture = 0; ouvre = false; nMur = 0; phrases.length = 0; dernier[-1] = dernier[1] = 99; },
  };
}
