/* III — LA SALLE D'ATTENTE
   Une pièce vide et disproportionnée : petite au sol, immense en hauteur. Béton blanc minéral.
   Une fente de jour, très haut. Au milieu du sol, un téléphone solitaire, laqué bordeaux.
   Il sonne. On peut décrocher : une voix, interrompue. La ligne coupe. Puis une porte de lumière s'ouvre. */
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { concrete } from '../beton.js?v=153112';
import { planTexte } from '../texte.js?v=153112';

export function creer({ mobile, reduit, son }, cfg) {
  const scene = new THREE.Scene();
  const FOND = new THREE.Color('#e9e2e2');
  scene.background = FOND; scene.fog = new THREE.Fog('#d9cfd0', 18, 60);
  const camera = new THREE.PerspectiveCamera(mobile ? 64 : 48, innerWidth / innerHeight, .05, 200);

  const S = 13, H = 34;
  const C = concrete('#eee8e8', .16, { roughness: .95 });
  const plan = (w, h, m) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  const murs = [];
  [[0, -S / 2, 0], [0, S / 2, Math.PI], [-S / 2, 0, Math.PI / 2], [S / 2, 0, -Math.PI / 2]].forEach(([x, z, r]) => {
    const m = plan(S, H, C); m.position.set(x, H / 2, z); m.rotation.y = r; scene.add(m); murs.push(m); });
  const toit = plan(S, S, C); toit.rotation.x = Math.PI / 2; toit.position.y = H; scene.add(toit);
  // sol de béton ciré
  if (!mobile) { const r = new Reflector(new THREE.PlaneGeometry(S, S), { textureWidth: innerWidth * .5 | 0, textureHeight: innerHeight * .5 | 0, color: '#9c9294' }); r.rotation.x = -Math.PI / 2; scene.add(r); }
  const sol = plan(S, S, concrete('#d8cfcf', .22, { roughness: .6, transparent: !mobile, opacity: mobile ? 1 : .8 })); sol.rotation.x = -Math.PI / 2; sol.position.y = .003; scene.add(sol);

  // la fente de jour, très haut, et son rai de lumière
  const jour = plan(.35, 9, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, fog: false }));
  jour.position.set(-S / 2 + .01, H - 8, -1.5); jour.rotation.y = Math.PI / 2; scene.add(jour);
  const rai = new THREE.Mesh(new THREE.CylinderGeometry(.4, 2.2, 34, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff7f5', transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  rai.position.set(-1.4, 15, -1.2); rai.rotation.z = -.36; scene.add(rai);
  scene.add(new THREE.HemisphereLight('#ffffff', '#cbbfc0', 1.0));
  const sole = new THREE.DirectionalLight('#fff5f2', 1.6); sole.position.set(-S / 2, H - 6, -1.5); sole.target.position.set(1, 0, 0); scene.add(sole, sole.target);
  if (!mobile) { sole.castShadow = true; sole.shadow.mapSize.set(1024, 1024); Object.assign(sole.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 60 }); }
  const douche = new THREE.SpotLight('#fff0ec', 40, 14, .32, .7, 1.2); douche.position.set(0, 10, 0); douche.target.position.set(0, 0, 0); scene.add(douche, douche.target);

  // le téléphone
  const laque = new THREE.MeshPhysicalMaterial({ color: '#561E2C', roughness: .28, clearcoat: 1, clearcoatRoughness: .08 });
  const chromeM = new THREE.MeshStandardMaterial({ color: '#eeeeee', metalness: 1, roughness: .15 });
  const tel = new THREE.Group(); scene.add(tel);
  const base = new THREE.Mesh(new RoundedBoxGeometry(.34, .11, .27, 5, .035), laque); base.position.y = .055; tel.add(base);
  const front = new THREE.Mesh(new RoundedBoxGeometry(.3, .1, .14, 5, .03), laque); front.position.set(0, .1, .05); front.rotation.x = -.42; tel.add(front);
  const cadran = new THREE.Mesh(new THREE.CylinderGeometry(.078, .078, .012, 48), chromeM); cadran.position.set(0, .135, .065); cadran.rotation.x = -.42; tel.add(cadran);
  const centre = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .014, 32), laque); centre.position.set(0, .14, .067); centre.rotation.x = -.42; tel.add(centre);
  const fourche = []; for (const x of [-.12, .12]) { const f = new THREE.Mesh(new THREE.BoxGeometry(.03, .05, .04), laque); f.position.set(x, .135, -.07); tel.add(f); fourche.push(f); }
  const combine = new THREE.Group(); combine.position.set(0, .175, -.07); tel.add(combine);
  const manche = new THREE.Mesh(new THREE.CapsuleGeometry(.022, .26, 8, 16), laque); manche.rotation.z = Math.PI / 2; combine.add(manche);
  for (const x of [-.15, .15]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(.045, .038, .05, 32), laque); e.position.set(x, -.012, 0); combine.add(e); }
  // le fil, en spirale, qui traîne sur le sol
  const pts = [];
  for (let i = 0; i <= 220; i++) { const u = i / 220, x = -.17 - u * .55, ang = u * Math.PI * 2 * 26;
    pts.push(new THREE.Vector3(x + Math.cos(ang) * .012, .012 + Math.sin(ang) * .012 + Math.sin(u * Math.PI) * .03, -.08 + Math.sin(u * 3.1) * .18)); }
  const fil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 900, .0045, 6), laque); tel.add(fil);
  tel.traverse(o => { if (o.isMesh) { o.castShadow = !mobile; } });
  tel.rotation.y = .35;
  // une zone de clic généreuse autour du téléphone
  const zone = new THREE.Mesh(new THREE.BoxGeometry(1, .6, 1), new THREE.MeshBasicMaterial({ visible: false })); zone.position.y = .2; tel.add(zone);

  // la porte de lumière qui s'ouvrira dans le mur du fond
  const fente = plan(.02, 3.2, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, fog: false, transparent: true, opacity: 0 }));
  fente.position.set(2.2, 1.6, -S / 2 + .02); scene.add(fente);
  const zoneSortie = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.4, .2), new THREE.MeshBasicMaterial({ visible: false })); zoneSortie.position.set(2.2, 1.7, -S / 2 + .1); scene.add(zoneSortie);

  // textes : en grand, sur le mur du fond
  let nMur = 0;
  function placerTexte(f) {
    if (f.ou === 'vide') { const m = planTexte(f.texte, { largeur: mobile ? 2.4 : 3.6, couleur: '#561E2C', taille: 110, align: 'center', italique: true }); m.position.set(mobile ? 1.2 : 1.6, mobile ? 1.5 : 1.55, mobile ? 1.6 : 2.2); m.lookAt(4.6, 1.5, 5.2); scene.add(m); return m; }
    const m = planTexte(f.texte, { largeur: Math.min(8, .22 * f.texte.length + .8) * (mobile ? .5 : .8), couleur: '#561E2C', taille: 170, italique: nMur % 3 === 2 });
    if (mobile) m.position.set(-4.4 + (nMur % 2) * .3, 4.8 - nMur * .42, -S / 2 + .02); else m.position.set(-4.2 + (nMur % 3) * .7, 5.5 - nMur * .58, -S / 2 + .02); scene.add(m); nMur++;
    return m;
  }

  // états : sonne → décroché → coupé → sortie ouverte → on sort
  let etat = 'sonne', prochaine = 4, decroche = 0, sortieOuverte = 0, sortir = 0, finSortie = null, evenement = null;
  function update(t, dt, souris) {
    // sonnerie : le téléphone tremble
    if (etat === 'sonne') {
      prochaine -= dt;
      if (prochaine <= 0) { son.sonnerie(); prochaine = 9; }
      const sonne = (9 - prochaine) % 9 < 1.5 || ((9 - prochaine) % 9 > 3 && (9 - prochaine) % 9 < 4.5);
      combine.position.y = .175 + (sonne && !reduit ? Math.abs(Math.sin(t * 60)) * .004 : 0);
      tel.position.x = sonne && !reduit ? Math.sin(t * 90) * .002 : 0;
    }
    if (etat === 'decroche' || etat === 'coupe') { decroche = Math.min(1, decroche + dt / 1.2); combine.position.set(.25 * decroche, .175 + decroche * .5, -.07 + decroche * .25); combine.rotation.set(decroche * .9, 0, decroche * .7); }
    if (etat === 'raccroche') { decroche = Math.max(0, decroche - dt / .6); combine.position.set(.25 * decroche, .175 + decroche * .5, -.07 + decroche * .25); combine.rotation.set(decroche * .9, 0, decroche * .7); }
    if (etat === 'ouvert' || etat === 'raccroche') { sortieOuverte = Math.min(1, sortieOuverte + dt / 3); fente.scale.x = 1 + sortieOuverte * 60; fente.material.opacity = sortieOuverte; }
    if (sortir) { sortir = Math.min(1, sortir + dt / 2.4); if (sortir >= 1 && finSortie) { const f = finSortie; finSortie = null; f(); } }
    // caméra : depuis un angle de la pièce, très bas, le téléphone loin au milieu
    const lent = reduit ? 0 : Math.sin(t * .05) * .4;
    const pos = new THREE.Vector3(4.6 + lent + souris.x * .4, 1.45 + souris.y * .15, 5.2);
    const vise = new THREE.Vector3(souris.x * .8, .9 + souris.y * 1.4 - (etat === 'sonne' ? .2 : 0), 0);
    if (sortir) { const e = sortir * sortir; pos.lerp(new THREE.Vector3(2.2, 1.6, -S / 2 + .3), e); vise.lerp(new THREE.Vector3(2.2, 1.6, -S / 2 - 3), Math.min(1, sortir * 1.5)); }
    camera.position.copy(pos); camera.lookAt(vise);
  }
  return {
    scene, camera, update, placerTexte,
    get cibles() { return etat === 'sonne' ? [zone] : etat === 'ouvert' || etat === 'raccroche' ? [zoneSortie] : []; },
    get label() { return etat === 'sonne' ? cfg.objet.label : 'Follow the light'; },
    surEvenement(f) { evenement = f; },
    action() {
      if (etat === 'sonne') {
        etat = 'decroche'; son.tonalite(1.2);
        const fin = () => { etat = 'coupe'; son.occupe(5); setTimeout(() => { etat = 'raccroche'; evenement && evenement('appel'); }, 2600); };
        const v = cfg.son?.voix;
        if (v && !v.aVenir && !son.actif) window.__activerSon?.(true);   // décrocher, c'est vouloir entendre
        if (v && !v.aVenir && son.actif) setTimeout(() => son.parler(v, window.EXPO2.sc, fin), 1300);
        else setTimeout(fin, 4200);
        return null;                                    // on reste dans la pièce
      }
      if (etat === 'ouvert' || etat === 'raccroche') { sortir = .001; return new Promise(r => { finSortie = r; }); }
      return null;
    },
    redimensionner() { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); },
    raz() { nMur = 0; etat = 'sonne'; prochaine = 4; decroche = 0; sortieOuverte = 0; sortir = 0; fente.scale.x = 1; fente.material.opacity = 0; },
    quitter() { son.taire(true); },
  };
}
