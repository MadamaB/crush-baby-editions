/* UNE EXPÉRIENCE PAR ÉPISODE
   Chaque salle d'épisode reçoit ici son décor, son objet (ce qu'on touche pour entendre l'épisode),
   son bruit, et parfois sa façon de bouger. contenu/scenes.js → salle.experience = 'soho' | 'verboten' | …
   Un constructeur reçoit le contexte de la salle et rend :
     objet  { groupe, zone, idle(t), active(k) }   (sans objet : le téléphone sur son socle)
     label, bruit ('cloche' | 'sonnette' | 'vibre' | 'carillon'), sansMurs, update(t, dt, s), camera(age, souris, pos, vise) */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const lum = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });
const zoneDe = (w, h, d, y = h / 2) => { const z = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false })); z.position.y = y; return z; };
function canvasTex(w, h, dessin) { const c = document.createElement('canvas'); c.width = w; c.height = h; dessin(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

/* 01 — SOHO SEXSHOP : un rayon étroit sous néon rose, des étagères d'objets, un comptoir, une sonnette */
function soho({ scene, W, D, H, mobile }) {
  const laque = new THREE.MeshPhysicalMaterial({ color: '#2a1218', roughness: .3, clearcoat: 1 });
  const objets = [new THREE.MeshPhysicalMaterial({ color: '#f0b6c4', roughness: .2, clearcoat: 1 }), new THREE.MeshStandardMaterial({ color: '#eeeeee', metalness: 1, roughness: .12 }),
    new THREE.MeshPhysicalMaterial({ color: '#561E2C', roughness: .25, clearcoat: 1 }), new THREE.MeshPhysicalMaterial({ color: '#141414', roughness: .3, clearcoat: 1 })];
  const formes = [new THREE.CapsuleGeometry(.06, .22, 6, 12), new THREE.TorusGeometry(.09, .025, 10, 24), new THREE.SphereGeometry(.08, 16, 12), new THREE.ConeGeometry(.07, .22, 16), new THREE.CylinderGeometry(.05, .05, .26, 16)];
  const neon = lum('#ff8fb4', 1.6);
  let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const cote of [-1, 1]) for (let z = D / 2 - 2.2; z > -D / 2 + 2.5; z -= 2.1) {
    const meuble = new THREE.Group(); meuble.position.set(cote * (W / 2 - .45), 0, z); scene.add(meuble);
    for (let e = 0; e < 4; e++) {
      const y = .5 + e * .62;
      const plateau = new THREE.Mesh(new THREE.BoxGeometry(.8, .03, 1.9), laque); plateau.position.y = y; meuble.add(plateau);
      const n = new THREE.Mesh(new THREE.BoxGeometry(.012, .012, 1.9), neon); n.position.set(-cote * .4, y + .02, 0); meuble.add(n);
      for (let k = 0; k < 5; k++) { const o = new THREE.Mesh(formes[(k + e) % 5], objets[Math.floor(r() * 4)]); o.position.set(-cote * (.1 + r() * .15), y + .14, -.75 + k * .37); o.rotation.set(r() * .5, r() * 6, (r() - .5) * .6); meuble.add(o); }
    }
  }
  // le comptoir et la sonnette
  const comptoir = new THREE.Mesh(new RoundedBoxGeometry(2.4, 1, .7, 4, .04), laque); comptoir.position.set(0, .5, D / 2 - 5.2); scene.add(comptoir);
  const sonnette = new THREE.Group(); sonnette.position.set(.3, 1, D / 2 - 5.05); sonnette.scale.setScalar(1.6); scene.add(sonnette);
  const chrome = objets[1];
  const dome = new THREE.Mesh(new THREE.SphereGeometry(.09, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), chrome); dome.position.y = .03; sonnette.add(dome);
  const socle = new THREE.Mesh(new THREE.CylinderGeometry(.11, .12, .03, 32), laque); socle.position.y = .015; sonnette.add(socle);
  const bouton = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .04, 12), chrome); bouton.position.y = .13; sonnette.add(bouton);
  const halo = new THREE.PointLight('#ff9fbd', 4, 3, 1.5); halo.position.set(0, .6, .3); sonnette.add(halo);
  const zone = zoneDe(.6, .5, .6, .15); sonnette.add(zone);
  return {
    label: 'Ring the bell', bruit: 'cloche',
    objet: { groupe: sonnette, zone, idle(t) { halo.intensity = 3 + Math.sin(t * 3) * 1.5; }, active(k) { bouton.position.y = .13 - Math.min(k * 3, 1) * .02 * (k < .4 ? 1 : 0); } },
    update(t) { neon.color.setScalar(1).multiply(new THREE.Color('#ff8fb4')).multiplyScalar(1.4 + (Math.sin(t * 13) > .97 ? -.8 : 0)); },
  };
}

/* 02 — KLUB VERBOTEN : des masques suspendus dans le noir, qui se tournent vers vous ; au centre, l'ours */
function verboten({ scene, W, D, H, mobile }) {
  // le club fétiche : latex noir, lumière rouge, chrome. Au centre, une cage ; dedans, son ours blanc,
  // en harnais de cuir, collier à anneau, laisse. Un banc de cuir rouge, des menottes, une cravache. On ouvre la cage.
  const latex = new THREE.MeshPhysicalMaterial({ color: '#050505', roughness: .12, clearcoat: 1, clearcoatRoughness: .05 });
  const cuirRouge = new THREE.MeshPhysicalMaterial({ color: '#6a0712', roughness: .28, clearcoat: 1, clearcoatRoughness: .1 });
  const chrome = new THREE.MeshStandardMaterial({ color: '#e8e8ec', metalness: 1, roughness: .12 });
  const neon = lum('#ff1f3d', 2.4);
  const zC = D / 2 - 6.6, xC = 1.4;
  // la cage
  const cage = new THREE.Group(); cage.position.set(xC, 0, zC); scene.add(cage);
  const R = 1.05, HC = 2.2, nb = 22, barre = new THREE.CylinderGeometry(.016, .016, HC, 8);
  const porte = new THREE.Group(); porte.position.set(Math.sin(-.42) * R, 0, Math.cos(-.42) * R); cage.add(porte);   // charnière
  for (let k = 0; k < nb; k++) { const a = k / nb * Math.PI * 2, b = new THREE.Mesh(barre, chrome);
    const x = Math.sin(a) * R, z = Math.cos(a) * R; b.position.set(x, HC / 2, z);
    if (a < .5 || a > Math.PI * 2 - .45) { b.position.sub(porte.position); porte.add(b); } else cage.add(b); }
  for (const y of [.02, .9, HC]) { const r = new THREE.Mesh(new THREE.TorusGeometry(R, .028, 8, 64), chrome); r.rotation.x = Math.PI / 2; r.position.y = y; cage.add(r); }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(R, 22, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e8e8ec', metalness: 1, roughness: .15, wireframe: true })); dome.scale.y = .35; dome.position.y = HC; cage.add(dome);
  const crochet = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, H - HC - .35, 6), chrome); crochet.position.y = HC + .35 + (H - HC - .35) / 2; cage.add(crochet);
  const socle = new THREE.Mesh(new THREE.CylinderGeometry(R + .08, R + .12, .1, 48), latex); socle.position.y = .05; cage.add(socle);
  const anneauSol = new THREE.Mesh(new THREE.TorusGeometry(R + .1, .012, 6, 64), neon); anneauSol.rotation.x = Math.PI / 2; anneauSol.position.y = .11; cage.add(anneauSol);
  // l'ours blanc (son image) en harnais
  const bruit = canvasTex(256, 256, (g, w, h) => { const im = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = 90 + Math.random() * 165; im.data.set([v, v, v, 255], i * 4); } g.putImageData(im, 0, 0); });
  bruit.wrapS = bruit.wrapT = THREE.RepeatWrapping; bruit.repeat.set(6, 6); bruit.colorSpace = THREE.NoColorSpace;
  const fourrure = new THREE.MeshPhysicalMaterial({ color: '#ece8e6', roughness: 1, sheen: 1, sheenRoughness: .55, sheenColor: new THREE.Color('#ffffff'), bumpMap: bruit, bumpScale: 2.2 });
  const verre = new THREE.MeshPhysicalMaterial({ color: '#08080a', roughness: .05, clearcoat: 1 });
  const ours = new THREE.Group(); ours.position.set(0, .1, -.05); ours.scale.setScalar(1.05); cage.add(ours);
  const sph = (par, r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 30), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); par.add(o); return o; };
  sph(ours, .5, fourrure, 0, .58, 0, 1, 1.12, .92);
  const tete = new THREE.Group(); tete.position.set(0, 1.28, .04); ours.add(tete);
  sph(tete, .4, fourrure, 0, 0, 0, 1.05, .95, .95); sph(tete, .16, fourrure, 0, -.08, .33, 1.25, .85, .85); sph(tete, .055, verre, 0, -.02, .47, 1.35, .9, .8);
  for (const x of [-.13, .13]) sph(tete, .042, verre, x, .07, .35);
  for (const x of [-.3, .3]) sph(tete, .15, fourrure, x, .31, -.02, 1, 1, .55);
  for (const s_ of [-1, 1]) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.14, .38, 8, 20), fourrure); b.position.set(s_ * .46, .72, .16); b.rotation.set(-.35, 0, s_ * .32); ours.add(b);
    const j = new THREE.Mesh(new THREE.CapsuleGeometry(.19, .32, 8, 20), fourrure); j.position.set(s_ * .27, .2, .38); j.rotation.x = Math.PI / 2 - .1; ours.add(j); }
  // harnais de cuir : sangles croisées sur la poitrine, anneau chromé, collier clouté
  const cuir = new THREE.MeshPhysicalMaterial({ color: '#0a0a0a', roughness: .35, clearcoat: .8 });
  const harnais = new THREE.Group(); harnais.position.set(0, .58, 0); harnais.scale.set(1, 1.12, .92); ours.add(harnais);
  for (const r of [.55, -.55]) { const t = new THREE.Mesh(new THREE.TorusGeometry(.53, .04, 8, 64), cuir); t.rotation.z = r; harnais.add(t); }
  const taille = new THREE.Mesh(new THREE.TorusGeometry(.515, .045, 8, 64), cuir); taille.rotation.x = Math.PI / 2; taille.position.y = -.12; harnais.add(taille);
  const oAnneau = new THREE.Mesh(new THREE.TorusGeometry(.06, .014, 8, 24), chrome); oAnneau.position.set(0, .7, .47); ours.add(oAnneau);
  const collier = new THREE.Mesh(new THREE.TorusGeometry(.3, .05, 10, 48), cuir); collier.rotation.x = Math.PI / 2; collier.position.y = 1.04; collier.scale.set(1, .92, 1); ours.add(collier);
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; if (Math.cos(a) < -.2) continue; const c = new THREE.Mesh(new THREE.ConeGeometry(.018, .05, 8), chrome); c.position.set(Math.sin(a) * .35, 1.04, Math.cos(a) * .33); c.lookAt(c.position.x * 3, 1.04, c.position.z * 3); c.rotateX(Math.PI / 2); ours.add(c); }
  const anneauCol = new THREE.Mesh(new THREE.TorusGeometry(.05, .012, 8, 24), chrome); anneauCol.position.set(0, .98, .35); ours.add(anneauCol);
  // la laisse : une chaîne qui sort de la cage
  { const a = new THREE.Vector3(0, 1.05, .32), b = new THREE.Vector3(.6, .12, R + .6), m = new THREE.Vector3(.3, .4, R * .8), courbe = new THREE.QuadraticBezierCurve3(a, m, b), maille = new THREE.TorusGeometry(.022, .006, 6, 12);
    const laisse = new THREE.Group(); cage.add(laisse);
    for (let k = 0; k <= 40; k++) { const o = new THREE.Mesh(maille, chrome); o.position.copy(courbe.getPoint(k / 40)); o.lookAt(courbe.getPoint(Math.min(1, k / 40 + .02))); o.rotateY(k % 2 ? Math.PI / 2 : 0); laisse.add(o); }
    const poignee = new THREE.Mesh(new THREE.TorusGeometry(.07, .015, 8, 24), cuir); poignee.position.copy(b); poignee.rotation.x = Math.PI / 2; laisse.add(poignee); }
  // le banc de cuir rouge, les menottes, la cravache
  const banc = new THREE.Group(); banc.position.set(-W / 2 + 2, 0, zC + .6); banc.rotation.y = .5; scene.add(banc);
  const assise = new THREE.Mesh(new RoundedBoxGeometry(1.5, .22, .5, 4, .08), cuirRouge); assise.position.y = .62; banc.add(assise);
  const appui = new THREE.Mesh(new RoundedBoxGeometry(.5, .2, .45, 4, .08), cuirRouge); appui.position.set(.55, .95, 0); appui.rotation.z = .5; banc.add(appui);
  for (const x of [-.6, .6]) for (const z of [-.18, .18]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .52, 8), chrome); l.position.set(x, .26, z); banc.add(l); }
  for (const x of [-.1, .08]) { const m = new THREE.Mesh(new THREE.TorusGeometry(.055, .01, 8, 24), chrome); m.position.set(x, .74, .05); m.rotation.x = Math.PI / 2 - .2; banc.add(m); }
  const cravache = new THREE.Mesh(new THREE.CylinderGeometry(.006, .01, .7, 8), cuir); cravache.rotation.z = Math.PI / 2; cravache.position.set(-.35, .75, -.12); banc.add(cravache);
  const languette = new THREE.Mesh(new THREE.BoxGeometry(.06, .005, .04), cuir); languette.position.set(-.71, .75, -.12); banc.add(languette);
  // néons rouges : des lignes au sol le long des murs, deux tubes dans les angles du fond
  for (const x of [-W / 2 + .05, W / 2 - .05]) { const t = new THREE.Mesh(new THREE.BoxGeometry(.03, .03, D - 1), neon); t.position.set(x, .04, 0); scene.add(t); }
  for (const x of [-W / 2 + .3, W / 2 - .3]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, H - .6, 10), neon); t.position.set(x, H / 2, -D / 2 + .3); scene.add(t); }
  const rouge = new THREE.SpotLight('#ff1f3d', 70, 12, .45, .6, 1.2); rouge.position.set(xC, H - .1, zC + 1.2); rouge.target = cage; scene.add(rouge);
  const blanc = new THREE.SpotLight('#dfe6ff', 26, 10, .3, .7, 1.2); blanc.position.set(xC + 2.5, H - .3, zC + 3); blanc.target = ours; scene.add(blanc);
  const ambiance = new THREE.PointLight('#ff1f3d', 6, 14, 1.4); ambiance.position.set(0, 1, -D / 2 + 1.5); scene.add(ambiance);
  const zone = zoneDe(2.4, 2.6, 2.4, 1.3); cage.add(zone);
  let ouvre = 0;
  return {
    label: 'Unlock the cage', bruit: 'aucun',
    objet: { groupe: cage, zone, idle(t) { tete.rotation.z = Math.sin(t * .6) * .06; tete.rotation.y = Math.sin(t * .4) * .1; }, active(k) { ouvre = k; } },
    update(t) {
      porte.rotation.y = -Math.min(1, ouvre) * 1.7;
      cage.rotation.y = Math.sin(t * .15) * .08;
      const pouls = Math.pow(Math.max(0, Math.sin(t * 2.2)), 6);
      rouge.intensity = 60 + pouls * 40 * (.4 + ouvre);
      neon.color.set('#ff1f3d').multiplyScalar(2 + pouls * 1.2);
      tete.rotation.x = -.12 * ouvre;
    },
  };
}

/* 03 — SKIRT CLUB : la maison — voilages de dentelle, l'escalier, fraises et coupes ; on sonne à la porte */
function skirt({ scene, W, D, H, mobile }) {
  // seulement la sonnette : une plaque dorée sur une colonne pailletée, au milieu de la pièce
  const or = new THREE.MeshStandardMaterial({ color: '#d4b48c', metalness: 1, roughness: .22 });
  const porte = new THREE.Group(); porte.position.set(0, 0, D / 2 - 5.2); scene.add(porte);
  const colonne = new THREE.Mesh(new RoundedBoxGeometry(.34, 1.25, .2, 3, .02), new THREE.MeshPhysicalMaterial({ color: '#f6e9ee', roughness: .3, metalness: .35, clearcoat: 1, iridescence: .6 })); colonne.position.y = .625; porte.add(colonne);
  const plaque = new THREE.Mesh(new RoundedBoxGeometry(.17, .27, .03, 3, .012), or); plaque.position.set(0, 1.42, 0); porte.add(plaque);
  const bouton = new THREE.Mesh(new THREE.SphereGeometry(.034, 20, 14), lum('#fff0d8', 1.4)); bouton.position.set(0, 1.42, .025); porte.add(bouton);
  const halo = new THREE.PointLight('#ffe8d0', 3, 2.5, 1.5); halo.position.set(0, 1.6, .4); porte.add(halo);
  const zone = zoneDe(.7, .9, .6, 1.3); porte.add(zone);
  return {
    label: 'Ring the doorbell', bruit: 'sonnette',
    objet: { groupe: porte, zone, idle(t) { halo.intensity = 2.5 + Math.sin(t * 2.4) * 1.2; }, active(k) { bouton.scale.setScalar(k < .3 ? .8 : 1); halo.intensity = 2 + k * 2; } },
  };
}

/* 04 — WHOLE FESTIVAL : dehors, la nuit. Des guirlandes de lumière, une scène au loin ; une lumière bleue. On danse. */
function festival({ scene, W, D, H, mobile }) {
  // Berlin, l'été, un festival en plein air. On a quitté la scène : on est dans les bouleaux, au bord du lac.
  // Au loin, à gauche, la musique : des lumières qui battent entre les arbres. Des lucioles. La lune dans l'eau.
  // Accroché à une branche, un bracelet de festival : « Come with us ». On s'éloigne, la musique devient lointaine.
  const nuit = '#0b0a14';
  scene.background = new THREE.Color(nuit); const brume = new THREE.FogExp2(nuit, .03);
  const herbe = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ color: '#0d1210', roughness: 1 })); herbe.rotation.x = -Math.PI / 2; herbe.position.y = .002; scene.add(herbe);
  // le lac, au fond
  const zL = -D / 2 - 4;
  const lac = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshPhysicalMaterial({ color: '#0a0d18', metalness: .9, roughness: .12 })); lac.rotation.x = -Math.PI / 2; lac.position.set(0, .01, zL - 26); lac.scale.y = .55; scene.add(lac);
  const lune = new THREE.Mesh(new THREE.CircleGeometry(1.6, 48), new THREE.MeshBasicMaterial({ color: '#fff1e0', toneMapped: false, fog: false })); lune.position.set(6, 14, zL - 60); scene.add(lune);
  const refletLune = new THREE.Mesh(new THREE.PlaneGeometry(.9, 9), new THREE.MeshBasicMaterial({ color: '#fff1e0', transparent: true, opacity: .25, depthWrite: false, toneMapped: false })); refletLune.rotation.x = -Math.PI / 2; refletLune.position.set(3.2, .02, zL - 14); scene.add(refletLune);
  scene.add(new THREE.HemisphereLight('#8090c0', '#0b0a14', .35));
  const clair = new THREE.DirectionalLight('#c8d2ff', .5); clair.position.set(6, 14, -40); scene.add(clair);
  // les bouleaux : troncs blancs marqués de noir, de part et d'autre du chemin
  const ecorce = canvasTex(64, 512, (g, w, h) => { g.fillStyle = '#b9b4ab'; g.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(20,20,20,${.5 + Math.random() * .5})`; g.fillRect(Math.random() * w * .7, Math.random() * h, 8 + Math.random() * 30, 2 + Math.random() * 6); } });
  const tronc = new THREE.MeshStandardMaterial({ map: ecorce, roughness: .9 }), feuillage = new THREE.MeshStandardMaterial({ color: '#16241a', roughness: 1 });
  const arbres = [];
  const planter = (x, z, h) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); arbres.push(g);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(.09, .14, h, 10), tronc); t.position.y = h / 2; t.rotation.z = (Math.random() - .5) * .08; g.add(t);
    for (let k = 0; k < 4; k++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(.9 + Math.random() * .7, 0), feuillage); f.position.set((Math.random() - .5) * 1.4, h - .4 + Math.random() * 1.2, (Math.random() - .5) * 1.4); f.scale.y = 1.3; g.add(f); }
    return g; };
  for (let k = 0; k < (mobile ? 20 : 36); k++) { const cote = k % 2 ? 1 : -1, x = cote * (W / 2 + .8 + Math.random() * 10), z = D / 2 + 2 - Math.random() * (D + 18); planter(x, z, 6 + Math.random() * 5); }
  // la branche et le bracelet de festival (l'objet)
  const arbre = planter(2.4, D / 2 - 6.2, 8);
  const branche = new THREE.Mesh(new THREE.CylinderGeometry(.012, .03, .9, 8), new THREE.MeshStandardMaterial({ color: '#3a3430', roughness: 1 })); branche.rotation.z = Math.PI / 2 + .3; branche.position.set(-.42, 2.02, 0); arbre.add(branche);
  const tissu = canvasTex(512, 32, (g, w, h) => { ['#ff4f7b', '#ffa24f', '#ffe14f', '#4fd17b', '#4fa8ff', '#a46bff'].forEach((c, k) => { g.fillStyle = c; g.fillRect(0, k * h / 6, w, h / 6 + 1); }); g.fillStyle = 'rgba(255,255,255,.9)'; g.font = 'bold 20px Inter, sans-serif'; g.fillText('WHOLE  ·  WHOLE  ·  WHOLE  ·  WHOLE', 12, 23); });
  tissu.wrapS = THREE.RepeatWrapping;
  const bracelet = new THREE.Group(); bracelet.position.set(-.78, 1.82, 0); arbre.add(bracelet);
  const bande = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .07, 48, 1, true), new THREE.MeshStandardMaterial({ map: tissu, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: tissu, emissiveIntensity: .8, roughness: .8 }));
  bande.rotation.x = Math.PI / 2 - .3; bracelet.add(bande);
  const lueurB = new THREE.PointLight('#ffd0e0', 2.5, 2.5, 1.6); lueurB.position.set(0, 0, .3); bracelet.add(lueurB);
  const zone = zoneDe(1, 1, 1, 0); bracelet.add(zone);
  // la musique, au loin à gauche : des faisceaux qui battent entre les arbres
  const scene_ = new THREE.Group(); scene_.position.set(-14, 0, -D / 2 - 14); scene.add(scene_);
  const faisceaux = [];
  for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.ConeGeometry(1.8, 26, 20, 1, true), new THREE.MeshBasicMaterial({ color: ['#ff6fa0', '#6fa8ff', '#c48bff', '#ff6fa0', '#6fffd2'][k], transparent: true, opacity: .06, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
    f.position.set(k * 2 - 4, 13, 0); scene_.add(f); faisceaux.push(f); }
  const halo = new THREE.PointLight('#ff6fa0', 40, 40, 1.2); halo.position.set(0, 3, 0); scene_.add(halo);
  // des lucioles
  const n = mobile ? 120 : 320, geo = new THREE.BufferGeometry(), p = new Float32Array(n * 3), base = [];
  for (let i = 0; i < n; i++) { const v = [(Math.random() - .5) * 26, .3 + Math.random() * 3, D / 2 - Math.random() * (D + 20)]; base.push(v); p.set(v, i * 3); }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const lucioles = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#fff3a8', size: .06, transparent: true, opacity: .9, toneMapped: false })); scene.add(lucioles);
  let parti = 0;
  return {
    sansMurs: true, solNoir: true, brume, label: 'Come with us', bruit: 'aucun',
    objet: { groupe: arbre, zone, idle(t) { bracelet.rotation.z = Math.sin(t * 1.3) * .15; lueurB.intensity = 2 + Math.sin(t * 2) * .8; }, active(k) { parti = k; } },
    update(t) {
      const pulse = Math.max(0, Math.sin(t * Math.PI * 2 * 2.1)), loin = 1 - .75 * Math.min(1, parti);   // la musique s'éloigne
      faisceaux.forEach((f, k) => { f.rotation.z = Math.sin(t * (.4 + k * .09) + k) * .45; f.material.opacity = (.035 + pulse * .06) * loin; });
      halo.intensity = (20 + pulse * 40) * loin;
      const a = geo.attributes.position;
      for (let i = 0; i < n; i++) { const b = base[i]; a.setXYZ(i, b[0] + Math.sin(t * .5 + i) * .3, b[1] + Math.sin(t * .7 + i * 1.7) * .25 + parti * .6, b[2] + Math.cos(t * .4 + i) * .3); }
      a.needsUpdate = true; lucioles.material.opacity = .6 + Math.sin(t * 3) * .3;
    },
    camera(age, souris, pos, vise) { if (parti && !reduitGlobal) { const e = Math.min(1, parti); pos.z -= e * 2.5; pos.x -= e * .6; vise.y -= e * .4; } },
  };
}
let reduitGlobal = false;

/* 06 — NYE BERGHAIN : la file d'attente, les barrières, la façade, les immenses portes noires. On demande à entrer. */
function berghain({ scene, W, D, H, mobile }) {
  const metal = new THREE.MeshStandardMaterial({ color: '#8a8486', metalness: 1, roughness: .35 });
  for (const x of [-1.1, 1.1]) for (let z = D / 2 - 2; z > -D / 2 + 2.5; z -= 1.6) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1, 8), metal); p.position.set(x, .5, z); scene.add(p);
    const barre = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, 1.6, 6), metal); barre.rotation.x = Math.PI / 2; barre.position.set(x, .95, z - .8); scene.add(barre);
  }
  const ombre = new THREE.MeshStandardMaterial({ color: '#0b0b0b', roughness: .8 });   // (personne dans la file)
  // la lampe du videur, près des portes
  const videur = new THREE.Group(); videur.position.set(2.2, 0, -D / 2 + 1.2); scene.add(videur);
  const corps = new THREE.Mesh(new THREE.CapsuleGeometry(.28, 1.2, 6, 12), ombre); corps.position.y = 1; videur.add(corps);
  const torche = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 8), lum('#ffffff', 2)); torche.position.set(-.25, 1.3, .3); videur.add(torche);
  const faisceau = new THREE.SpotLight('#ffffff', 40, 14, .18, .5, 1); faisceau.position.copy(torche.position); videur.add(faisceau); faisceau.target.position.set(-3, 1.4, 8); videur.add(faisceau.target);
  const zone = zoneDe(1.2, 2.4, 1.2, 1.1); videur.add(zone);
  const strobe = new THREE.PointLight('#ffffff', 0, 30, 1); strobe.position.set(0, 4, -D / 2 - 2); scene.add(strobe);
  let entre = 0;
  return {
    label: 'I’d like to come in, please', bruit: 'aucun',
    objet: { groupe: videur, zone, idle(t) { faisceau.target.position.x = -3 + Math.sin(t * .8) * 2; }, active(k) { entre = k; } },
    update(t, dt, { etat, ouv }) {
      strobe.intensity = etat === 'ouvert' && Math.sin(t * 40) > .6 ? 120 * ouv : 0;
    },
    camera(age, souris, pos, vise) { const u = reduitGlobal ? 0 : Math.min(1, age / 34), e = u * u * (3 - 2 * u); pos.x = souris.x * .3; pos.z = D / 2 - 1.2 - e * (D - 5.5); vise.z = Math.min(vise.z, pos.z - 6); },
  };
}

/* 07 — MAISON POURPRE : velours, canapés, des éclats de miroir qui attrapent des morceaux ; un téléphone retourné */
function pourpre({ scene, W, D, H, mobile, renderer }) {
  const rt = new THREE.WebGLCubeRenderTarget(mobile ? 128 : 256); const cube = new THREE.CubeCamera(.1, 60, rt); cube.position.set(0, 1.6, 0); scene.add(cube);
  const glace = new THREE.MeshBasicMaterial({ color: '#f0d8de', envMap: rt.texture });
  const eclats = [];
  let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < (mobile ? 18 : 34); i++) {
    const cote = i % 3, w = .25 + r() * .6, h = .3 + r() * .9;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glace);
    if (cote === 0) m.position.set((r() - .5) * (W - 2), .6 + r() * (H - 1.5), -D / 2 + .008);
    else { const sx = cote === 1 ? -1 : 1; m.position.set(sx * (W / 2 - .008), .6 + r() * (H - 1.5), (r() - .5) * (D - 4)); m.rotation.y = -sx * Math.PI / 2; }
    m.rotation.z = (r() - .5) * .5; scene.add(m); eclats.push(m);
  }
  const velours = new THREE.MeshPhysicalMaterial({ color: '#3a0f1a', roughness: .95, sheen: 1, sheenRoughness: .35, sheenColor: new THREE.Color('#c25b74') });
  const canape = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    const a = new THREE.Mesh(new RoundedBoxGeometry(2.2, .45, .9, 4, .15), velours); a.position.y = .25; g.add(a);
    const d = new THREE.Mesh(new RoundedBoxGeometry(2.2, .7, .25, 4, .12), velours); d.position.set(0, .7, -.35); g.add(d); return g; };
  canape(-W / 2 + 1.4, -1, Math.PI / 2); canape(W / 2 - 1.4, 1.5, -Math.PI / 2);
  const principal = canape(0, D / 2 - 5.6, 0);
  // le téléphone, retourné sur le canapé
  const tel = new THREE.Group(); tel.position.set(.3, .5, D / 2 - 5.4); tel.rotation.set(-Math.PI / 2 + .02, 0, .3); tel.scale.setScalar(2.2); scene.add(tel);
  const corps = new THREE.Mesh(new RoundedBoxGeometry(.08, .16, .012, 3, .006), new THREE.MeshPhysicalMaterial({ color: '#141414', roughness: .2, clearcoat: 1 })); tel.add(corps);
  const ecran = new THREE.Mesh(new THREE.PlaneGeometry(.07, .15), lum('#ffffff', .05)); ecran.position.z = -.007; ecran.rotation.y = Math.PI; tel.add(ecran);
  const lueur = new THREE.PointLight('#ffd0dc', 0, 1.2, 1.5); lueur.position.set(0, 0, -.1); tel.add(lueur);
  const zone = zoneDe(.6, .4, .6, 0); tel.add(zone);
  let image = 0, retourne = 0;
  return {
    label: 'Check your phone', bruit: 'vibre',
    objet: { groupe: tel, zone, idle(t) { const v = Math.sin(t * 1.1) > .85; tel.position.x = .3 + (v && !reduitGlobal ? Math.sin(t * 90) * .003 : 0); lueur.intensity = v ? 1.5 : 0; },
      active(k) { retourne = k; tel.rotation.x = -Math.PI / 2 + .02 + k * Math.PI; tel.position.y = .5 + Math.sin(k * Math.PI) * .25; ecran.material.color.setScalar(.05 + k * 1.2); lueur.intensity = k * 2; } },
    update(t, dt, { camera }) {
      if (image++ % (mobile ? 6 : 3) === 0) { const refl = scene.children.filter(o => o.isReflector); refl.forEach(o => o.visible = false); eclats.forEach(e => e.visible = false); cube.position.copy(camera.position); cube.update(renderer, scene); eclats.forEach(e => e.visible = true); refl.forEach(o => o.visible = true); }
    },
  };
}

/* 09 — ONE WAY TO A CRUSH : un tableau des départs, une valise, une carte d'embarquement. On embarque. */
function depart({ scene, W, D, H, mobile }) {
  const lignes = [['18:00', 'UTRECHT', 'BOARDING'], ['17:40', 'AMSTERDAM', 'GATE 12'], ['16:55', 'PARIS', 'MISSED'], ['16:20', 'PARIS', 'MISSED'], ['15:05', 'ONE WAY', 'NOW'], ['14:00', 'FIRST CALL', 'ON TIME']];
  const tex = canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#0c0c0c'; g.fillRect(0, 0, w, h);
    g.font = '600 26px Inter, Helvetica, sans-serif'; g.fillStyle = '#865B67'; g.fillText('DEPARTURES', 40, 52);
    g.font = '500 44px "Courier New", monospace';
    lignes.forEach(([a, b, c], i) => { const y = 120 + i * 64; g.fillStyle = '#E7DADB'; g.fillText(a, 40, y); g.fillText(b, 230, y); g.fillStyle = c === 'BOARDING' || c === 'NOW' ? '#ff8fb4' : '#E7DADB'; g.fillText(c, 720, y);
      g.fillStyle = '#1e1e1e'; g.fillRect(36, y + 12, w - 72, 2); });
  });
  const tableau = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.6), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); tableau.position.set(W / 2 - 3.2, 2.35, -D / 2 + .05); scene.add(tableau);
  // une baie vitrée : le ciel qui passe
  const ciel = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#cdb7bd'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(250,250,250,${.25 + Math.random() * .4})`; g.beginPath(); g.ellipse(Math.random() * w, 60 + Math.random() * 140, 40 + Math.random() * 90, 10 + Math.random() * 18, 0, 0, Math.PI * 2); g.fill(); } });
  ciel.wrapS = THREE.RepeatWrapping;
  const baie = new THREE.Mesh(new THREE.PlaneGeometry(D - 5, 2.2), new THREE.MeshBasicMaterial({ map: ciel, toneMapped: false })); baie.position.set(-W / 2 + .04, 3.9, -.5); baie.rotation.y = Math.PI / 2; scene.add(baie);
  const cadreM = new THREE.MeshStandardMaterial({ color: '#141414', roughness: .4 });
  for (let k = 0; k <= 6; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.06, 2.3, .08), cadreM); m.position.set(-W / 2 + .06, 3.9, -.5 - (D - 5) / 2 + k * (D - 5) / 6); scene.add(m); }
  // des rangées de sièges
  const siege = new RoundedBoxGeometry(.5, .5, .5, 3, .06), sm = new THREE.MeshPhysicalMaterial({ color: '#561E2C', roughness: .4, clearcoat: .6 });
  for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(siege, sm); s.position.set(-2.6 + k * .55, .45, 1 - r * 2.2); scene.add(s); }
  // la valise et la carte d'embarquement
  const valise = new THREE.Mesh(new RoundedBoxGeometry(.5, .7, .25, 4, .05), new THREE.MeshPhysicalMaterial({ color: '#E7DADB', roughness: .3, clearcoat: 1 })); valise.position.set(-.6, .4, D / 2 - 5.2); valise.rotation.y = .4; scene.add(valise);
  const carte = new THREE.Group(); carte.position.set(.2, 1, D / 2 - 5.2); scene.add(carte);
  const socle = new THREE.Mesh(new THREE.BoxGeometry(.6, 1, .6), cadreM); socle.position.y = -.5; carte.add(socle);
  const billet = canvasTex(512, 220, (g, w, h) => { g.fillStyle = '#FAFAFA'; g.fillRect(0, 0, w, h); g.fillStyle = '#561E2C'; g.fillRect(0, 0, w, 44);
    g.fillStyle = '#FAFAFA'; g.font = '600 22px Inter, sans-serif'; g.fillText('BOARDING PASS · ONE WAY', 20, 30);
    g.fillStyle = '#141414'; g.font = '700 54px Inter, sans-serif'; g.fillText('→ UTRECHT', 20, 120); g.font = '400 22px Inter, sans-serif'; g.fillText('PASSENGER  MADAMA B.     SEAT  ?', 20, 176); });
  const papier = new THREE.Mesh(new THREE.PlaneGeometry(.42, .18), new THREE.MeshBasicMaterial({ map: billet, toneMapped: false })); papier.rotation.x = -Math.PI / 2 + .25; papier.position.y = .02; carte.add(papier);
  const halo = new THREE.PointLight('#ffe8ee', 3, 2.5, 1.5); halo.position.set(0, .6, .3); carte.add(halo);
  const zone = zoneDe(.7, .5, .7, .1); carte.add(zone);
  let vol = 0;
  return {
    label: 'Board', bruit: 'carillon',
    objet: { groupe: carte, zone, idle(t) { halo.intensity = 2.5 + Math.sin(t * 2.2) * 1.2; }, active(k) { papier.position.y = .02 + k * .35; papier.rotation.y = k * .8; vol = k; } },
    update(t, dt) { ciel.offset.x += dt * (.004 + vol * .05); },
  };
}


/* 05 — FORBIDDEN ROMANCE : un couloir d'hôtel. Derrière chaque porte entrouverte, un autre monde. Une clé, deux verres. */
function hotel({ scene, W, D, H, mobile }) {
  // une chambre d'hôtel. « Chaque chambre était un Kinder Surprise » : cinéma, bande dessinée, Japon, baignoire.
  // Le lit au milieu, la baignoire dans le coin, et la lumière qui change de monde. On prend la clé.
  const velours = new THREE.MeshPhysicalMaterial({ color: '#5a1622', roughness: .9, sheen: 1, sheenRoughness: .35, sheenColor: new THREE.Color('#d0657a') });
  const satin = new THREE.MeshPhysicalMaterial({ color: '#f3e6e4', roughness: .35, sheen: .8, sheenColor: new THREE.Color('#ffffff') });
  const bois = new THREE.MeshPhysicalMaterial({ color: '#2a1612', roughness: .4, clearcoat: .7 }), laiton = new THREE.MeshStandardMaterial({ color: '#d4b48c', metalness: 1, roughness: .25 });
  const zL = D / 2 - 6.4;
  // le lit
  const lit = new THREE.Group(); lit.position.set(0, 0, zL); scene.add(lit);
  const base = new THREE.Mesh(new RoundedBoxGeometry(2.3, .45, 2.4, 4, .06), velours); base.position.y = .225; lit.add(base);
  const matelas = new THREE.Mesh(new RoundedBoxGeometry(2.2, .26, 2.3, 4, .1), satin); matelas.position.y = .58; lit.add(matelas);
  const plaid = new THREE.Mesh(new RoundedBoxGeometry(2.26, .04, .8, 3, .02), velours); plaid.position.set(0, .72, .65); lit.add(plaid);
  const tete = new THREE.Mesh(new RoundedBoxGeometry(2.5, 1.5, .18, 4, .08), velours); tete.position.set(0, .9, -1.25); lit.add(tete);
  for (const x of [-.55, .55]) { const o = new THREE.Mesh(new RoundedBoxGeometry(.85, .2, .45, 4, .09), satin); o.position.set(x, .8, -.85); o.rotation.x = -.25; lit.add(o); }
  // les tables de nuit et leurs lampes
  const lampes = [];
  for (const x of [-1.6, 1.6]) { const t = new THREE.Mesh(new RoundedBoxGeometry(.6, .55, .5, 3, .03), bois); t.position.set(x, .275, -1.05); lit.add(t);
    const pied = new THREE.Mesh(new THREE.CylinderGeometry(.02, .05, .4, 12), laiton); pied.position.set(x, .75, -1.05); lit.add(pied);
    const abat = new THREE.Mesh(new THREE.CylinderGeometry(.13, .2, .22, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#ffd9b0', side: THREE.DoubleSide, toneMapped: false })); abat.position.set(x, 1.02, -1.05); lit.add(abat);
    const l = new THREE.PointLight('#ffc89a', 5, 5, 1.6); l.position.set(x, 1, -1.05); lit.add(l); lampes.push(l); }
  // la baignoire, dans le coin
  const bain = new THREE.Group(); bain.position.set(-W / 2 + 1.3, 0, -D / 2 + 2.3); bain.rotation.y = .3; scene.add(bain);
  const cuve = new THREE.Mesh(new RoundedBoxGeometry(1.7, .62, .85, 6, .3), new THREE.MeshPhysicalMaterial({ color: '#f6f0ee', roughness: .15, clearcoat: 1 })); cuve.position.y = .31; bain.add(cuve);
  const eau = new THREE.Mesh(new THREE.PlaneGeometry(1.45, .6), new THREE.MeshPhysicalMaterial({ color: '#9fd8e0', roughness: .05, transmission: mobile ? 0 : .6, transparent: true, opacity: .85 })); eau.rotation.x = -Math.PI / 2; eau.position.y = .6; bain.add(eau);
  for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .1 + k % 2 * .06, 10), satin); b.position.set(-.7 + k * .1, .67, .4); bain.add(b);
    const f = new THREE.Mesh(new THREE.SphereGeometry(.012, 8, 6), lum('#ffcf8a', 2)); f.position.set(-.7 + k * .1, .74 + k % 2 * .06, .4); bain.add(f); }
  // la fenêtre sur la nuit d'été (le terrasse)
  const nuit = canvasTex(512, 320, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#120a1e'); gr.addColorStop(1, '#3a1c2c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,240,220,${Math.random() * .8})`; g.fillRect(Math.random() * w, Math.random() * h * .7, 1.5, 1.5); } g.fillStyle = '#ffe9cf'; g.beginPath(); g.arc(w * .75, h * .28, 26, 0, Math.PI * 2); g.fill(); });
  const fen = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshBasicMaterial({ map: nuit, toneMapped: false })); fen.position.set(W / 2 - .03, 1.3, -D / 2 + 2.6); fen.rotation.y = -Math.PI / 2; scene.add(fen);
  // les mondes : la lumière de la chambre change (cinéma, bande dessinée, Japon, bain)
  const mondes = ['#ff3b5c', '#ffd23f', '#ff9fc8', '#7fe0d8'].map(c => new THREE.Color(c));
  const ambiance = new THREE.PointLight('#ff3b5c', 0, 14, 1.2); ambiance.position.set(0, H - .6, zL - 1); scene.add(ambiance);
  const faisceau = new THREE.Mesh(new THREE.ConeGeometry(1.4, 7, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3e0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  faisceau.rotation.z = Math.PI / 2; faisceau.position.set(-.5, H - 1.2, zL - 1.5); scene.add(faisceau);
  // la clé, sur le lit
  const carte = canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#561E2C'; g.fillRect(0, 0, w, h); g.fillStyle = '#d4b48c'; g.font = 'italic 34px Cormorant, Georgia, serif'; g.fillText('Room 25', 24, 70); g.font = '18px Inter, sans-serif'; g.fillText('BORROWED TIME', 24, 120); });
  const cle = new THREE.Mesh(new RoundedBoxGeometry(.3, .006, .19, 2, .003), new THREE.MeshBasicMaterial({ map: carte, toneMapped: false })); cle.position.set(.35, .75, .85); cle.rotation.y = .35; lit.add(cle);
  const halo = new THREE.PointLight('#ffd9b0', 3, 2.2, 1.5); halo.position.set(.35, 1.3, .85); lit.add(halo);
  const zone = zoneDe(.8, .5, .8, .8); zone.position.set(.35, .8, .85); lit.add(zone);
  let mondesOn = 0;
  return {
    label: 'Take the key', bruit: 'cigales',
    objet: { groupe: lit, zone, idle(t) { halo.intensity = 2.6 + Math.sin(t * 1.8); }, active(k) { cle.position.y = .75 + Math.sin(Math.min(k, 1) * Math.PI / 2) * .5; cle.rotation.y = .35 + k * 2; mondesOn = k; } },
    update(t) {
      const i = Math.floor(t / 4) % 4, u = (t % 4) / 4, c = mondes[i].clone().lerp(mondes[(i + 1) % 4], Math.max(0, u * 4 - 3));
      ambiance.color.copy(c); ambiance.intensity = 6 + mondesOn * 14;
      faisceau.material.opacity = i === 0 ? (.05 + Math.random() * .02) * (1 + mondesOn) : Math.max(0, faisceau.material.opacity - .01);
      lampes.forEach((l, k) => l.intensity = 4.5 + Math.sin(t * .8 + k) * .4);
    },
  };
}

/* 08 — SCREAMS & WHISPERS : le donjon derrière une porte trop normale. Une croix, des chaînes, des cordes ; au bar, le fouet. */
function donjon({ scene, W, D, H, mobile }) {
  // le donjon parisien : élégant, rouge et noir. Croix de Saint-André capitonnée, barre d'écartement suspendue,
  // chevalet de cuir, mur d'instruments, chandelles au sol. Au bar, on demande un fouet. La douche apparaît après.
  const cuir = new THREE.MeshPhysicalMaterial({ color: '#0d0d0d', roughness: .3, clearcoat: .9 }), acier = new THREE.MeshStandardMaterial({ color: '#d8d4d6', metalness: 1, roughness: .15 });
  const rougeCuir = new THREE.MeshPhysicalMaterial({ color: '#6e0a16', roughness: .3, clearcoat: 1, clearcoatRoughness: .12 });
  const bois = new THREE.MeshPhysicalMaterial({ color: '#1a0c0a', roughness: .45, clearcoat: .6 });
  const anneau = (r = .05, e = .011) => new THREE.Mesh(new THREE.TorusGeometry(r, e, 8, 24), acier);
  const brac = () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .09, 20, 1, true), cuir); b.material.side = THREE.DoubleSide; g.add(b); const d = anneau(.035, .008); d.position.z = .08; g.add(d); return g; };
  // la croix de Saint-André, capitonnée de cuir rouge, menottes aux quatre bras
  const croix = new THREE.Group(); croix.position.set(W / 2 - .25, 0, -1.2); croix.rotation.y = -Math.PI / 2; scene.add(croix);
  for (const sg of [-1, 1]) {
    const poutre = new THREE.Mesh(new RoundedBoxGeometry(.2, 3.1, .14, 3, .03), bois); poutre.position.set(0, 1.6, 0); poutre.rotation.z = sg * .4; croix.add(poutre);
    const coussin = new THREE.Mesh(new RoundedBoxGeometry(.17, 2.6, .08, 4, .035), rougeCuir); coussin.position.set(0, 1.6, .1); coussin.rotation.z = sg * .4; croix.add(coussin);
    for (const h of [-1.25, 1.25]) { const m = brac(); m.position.set(Math.sin(-sg * .4) * h * -1, 1.6 + Math.cos(sg * .4) * h, .16); m.rotation.x = Math.PI / 2; croix.add(m); }
  }
  const lc = new THREE.SpotLight('#ff2a44', 60, 8, .5, .5, 1.2); lc.position.set(W / 2 - 2.6, H - .3, -1.2); lc.target = croix; scene.add(lc);
  const contre = new THREE.PointLight('#ff1030', 8, 3, 1.5); contre.position.set(W / 2 - .05, 1.6, -1.2); scene.add(contre);
  // la barre d'écartement, suspendue par des chaînes au milieu de la pièce
  const maillon = new THREE.TorusGeometry(.035, .009, 6, 12);
  const chaine = (g, long) => { for (let k = 0; k < long / .06; k++) { const m = new THREE.Mesh(maillon, acier); m.position.y = -k * .06; m.rotation.y = k % 2 ? Math.PI / 2 : 0; g.add(m); } };
  const susp = new THREE.Group(); susp.position.set(-1.6, H, -.4); scene.add(susp);
  const yB = 2.15, Lb = 1.2;
  for (const x of [-Lb / 2 + .05, Lb / 2 - .05]) { const c = new THREE.Group(); c.position.x = x * .35; c.rotation.z = -x * .35; susp.add(c); chaine(c, H - yB); }
  const barreE = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, Lb, 12), acier); barreE.rotation.z = Math.PI / 2; barreE.position.y = -(H - yB); susp.add(barreE);
  for (const x of [-Lb / 2 + .08, Lb / 2 - .08]) { const m = brac(); m.position.set(x, -(H - yB) - .1, 0); susp.add(m); }
  // le chevalet de cuir rouge, sangles noires
  const cheval = new THREE.Group(); cheval.position.set(-W / 2 + 1.6, 0, -D / 2 + 3.4); cheval.rotation.y = .7; scene.add(cheval);
  const dos = new THREE.Mesh(new RoundedBoxGeometry(1.3, .3, .45, 5, .13), rougeCuir); dos.position.y = .95; cheval.add(dos);
  for (const x of [-.5, .5]) for (const z of [-.16, .16]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .85, 10), bois); l.position.set(x, .42, z); l.rotation.x = z * .9; cheval.add(l); }
  for (const x of [-.3, .3]) { const sg = new THREE.Mesh(new THREE.TorusGeometry(.25, .018, 6, 32), cuir); sg.position.set(x, .95, 0); sg.rotation.y = Math.PI / 2; sg.scale.set(1, .75, 1); cheval.add(sg); }
  // le mur d'instruments, au fond à gauche : planche noire, crochets, martinets, paddles, cravache, canne
  const mur = new THREE.Group(); mur.position.set(-W / 2 + .06, 0, -D / 2 + 6.2); mur.rotation.y = Math.PI / 2; scene.add(mur);
  const planche = new THREE.Mesh(new RoundedBoxGeometry(2.6, 1.3, .05, 2, .02), bois); planche.position.set(0, 1.45, 0); mur.add(planche);
  const lr = new THREE.SpotLight('#ff3a55', 30, 5, .5, .6, 1.2); lr.position.set(-W / 2 + 1.8, H - .4, -D / 2 + 6.2); lr.target = mur; scene.add(lr);
  [-1.05, -.6, -.15, .3, .7, 1.05].forEach((x, j) => {
    const cr = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .08, 8), acier); cr.rotation.x = Math.PI / 2; cr.position.set(x, 1.95, .06); mur.add(cr);
    const outil = new THREE.Group(); outil.position.set(x, 1.93, .07); mur.add(outil);
    const manche = new THREE.Mesh(new THREE.CylinderGeometry(.02, .024, .26, 10), j % 3 === 1 ? rougeCuir : cuir); manche.position.y = -.15; outil.add(manche);
    if (j === 0 || j === 3) for (let k = 0; k < 11; k++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.006, .003, .55, 4), j ? rougeCuir : cuir); l.position.set((k - 5) * .008, -.55, 0); l.rotation.z = (k - 5) * .03; outil.add(l); }
    else if (j === 1 || j === 4) { const pad = new THREE.Mesh(new RoundedBoxGeometry(.16, .36, .025, 3, .012), j === 1 ? cuir : rougeCuir); pad.position.y = -.46; outil.add(pad); }
    else { const c = new THREE.Mesh(new THREE.CylinderGeometry(.005, .008, .75, 6), cuir); c.position.y = -.62; outil.add(c); if (j === 2) { const lg = new THREE.Mesh(new THREE.BoxGeometry(.05, .03, .005), cuir); lg.position.y = -1.0; outil.add(lg); } }
  });
  const menottes = new THREE.Group(); menottes.position.set(0, 1.25, .06); mur.add(menottes);
  for (const x of [-.06, .06]) { const m = anneau(.05, .01); m.position.x = x; menottes.add(m); }
  // des chaînes qui pendent çà et là
  const pendus = [];
  [[2.4, 2.8], [-3.2, -4.5], [1.6, -3.5]].forEach(([x, z]) => { const g = new THREE.Group(); g.position.set(x, H, z); scene.add(g); pendus.push(g); chaine(g, H - 1.7); const c = brac(); c.position.y = -(H - 1.7) - .05; g.add(c); });
  // des chandelles au sol, le long des murs (l'élégance parisienne)
  const flammes = [];
  for (let k = 0; k < (mobile ? 10 : 22); k++) { const cote = k % 2 ? 1 : -1, z = D / 2 - 2 - (k >> 1) * 1.1 + Math.random() * .4, x = cote * (W / 2 - .35 - Math.random() * .3), h = .12 + Math.random() * .35;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, h, 12), new THREE.MeshStandardMaterial({ color: '#f1e6da', roughness: .6 })); b.position.set(x, h / 2, z); scene.add(b);
    const f = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), lum('#ffb56a', 2.5)); f.scale.y = 1.8; f.position.set(x, h + .03, z); scene.add(f); flammes.push(f); }
  const lueurs = [-1, 1].map(cote => { const l = new THREE.PointLight('#ff9a50', 3, 5, 1.6); l.position.set(cote * (W / 2 - .5), .5, 0); scene.add(l); return l; });
  // le bar, noir et rouge, et le martinet de cuir rouge posé dessus
  const bar = new THREE.Group(); bar.position.set(0, 0, D / 2 - 5.2); scene.add(bar);
  const comptoir = new THREE.Mesh(new THREE.CylinderGeometry(.32, .38, .9, 32), cuir); comptoir.position.y = .45; bar.add(comptoir);
  const dessus = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .05, 48), rougeCuir); dessus.position.y = .93; bar.add(dessus);
  const neon = new THREE.Mesh(new THREE.TorusGeometry(.4, .008, 6, 48), lum('#ff2a4a', 1.8)); neon.rotation.x = Math.PI / 2; neon.position.y = .03; bar.add(neon);
  const fouet = new THREE.Group(); fouet.position.set(.05, .97, 0); bar.add(fouet);
  const lb = new THREE.PointLight('#ff6078', 6, 3, 1.4); lb.position.set(0, 1.9, .5); bar.add(lb);
  const manche = new THREE.Mesh(new THREE.CylinderGeometry(.022, .026, .3, 10), rougeCuir); manche.rotation.z = Math.PI / 2; manche.position.x = -.25; fouet.add(manche);
  const lanieres = [];
  for (let k = 0; k < 13; k++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.005, .003, .5, 4), rougeCuir); l.rotation.z = Math.PI / 2 + (k - 6) * .04; l.position.set(.12, 0, (k - 6) * .01); fouet.add(l); lanieres.push(l); }
  const spot = new THREE.SpotLight('#ff4a64', 40, 6, .35, .6, 1.2); spot.position.set(0, H - .2, D / 2 - 5.2); spot.target = fouet; scene.add(spot);
  const zone = zoneDe(1, 1.2, 1, .8); bar.add(zone);
  // la douche, au fond : un filet d'eau dans la lumière (il apparaît après)
  const pluie = new THREE.Group(); pluie.position.set(W * .28, 0, -D / 2 + 1.2); scene.add(pluie);
  const gouttes = [];
  for (let k = 0; k < 60; k++) { const g = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, .14, 3), lum('#cfe6ff', 1.2)); g.position.set((Math.random() - .5) * .5, Math.random() * 2.6, (Math.random() - .5) * .5); pluie.add(g); gouttes.push(g); }
  const douche = new THREE.SpotLight('#dfeeff', 0, 5, .3, .5, 1); douche.position.set(W * .28, H - .3, -D / 2 + 1.2); douche.target.position.set(W * .28, 0, -D / 2 + 1.2); scene.add(douche, douche.target);
  pluie.visible = false;
  let claque = 0;
  return {
    label: 'Ask for a whip', bruit: 'chuchote',
    objet: { groupe: bar, zone, idle(t) { spot.intensity = 30 + Math.sin(t * 2) * 10; }, active(k) { fouet.position.y = .97 + Math.sin(Math.min(k, 1) * Math.PI / 2) * .4; fouet.rotation.z = k * .5; claque = k; } },
    update(t, dt, { etat, ouv }) {
      pendus.forEach((g, j) => g.rotation.z = Math.sin(t * .6 + j) * .03);
      susp.rotation.y = Math.sin(t * .35) * .12; susp.rotation.z = Math.sin(t * .5) * .015;
      lanieres.forEach((l, j) => l.rotation.y = claque ? Math.sin(t * 6 + j) * .3 * claque : 0);
      flammes.forEach((f, j) => f.scale.y = 1.6 + Math.sin(t * 9 + j * 2.1) * .3);
      lueurs.forEach((l, j) => l.intensity = 2.6 + Math.sin(t * 7 + j) * .4 + Math.random() * .3);
      const fin = etat === 'ouvert';
      pluie.visible = fin; douche.intensity = fin ? 25 * ouv : 0;
      if (fin) gouttes.forEach(g => { g.position.y -= dt * 4; if (g.position.y < 0) g.position.y = 2.6; });
    },
  };
}

export const EXPERIENCES = { soho, verboten, skirt, festival, hotel, berghain, pourpre, donjon, depart };
export function regler(reduit) { reduitGlobal = reduit; }
