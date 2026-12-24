/* Scène sans 3D construite : une image ou une vidéo de fond, des calques en parallaxe, du texte suspendu.
   C'est l'environnement à utiliser pour ajouter une installation à partir de ses propres images ou vidéos.
   Sans média, c'est un espace sombre où flotte une poussière de lumière (emplacement de développement). */
import * as THREE from 'three';
import { planTexte } from '../texte.js?v=222845';

export function creer({ mobile, reduit }, cfg) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#141414');
  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, .05, 200);
  const D = 12, hVue = 2 * D * Math.tan(THREE.MathUtils.degToRad(25));

  const surface = (tex, profondeur) => {
    const img = tex.image, ratio = (img.videoWidth || img.width || 16) / (img.videoHeight || img.height || 9);
    const h = hVue * (1.15 + profondeur * .3), m = new THREE.Mesh(new THREE.PlaneGeometry(h * ratio, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
    m.position.z = -D - profondeur * 6; m.userData.p = profondeur; scene.add(m); return m;
  };
  const calques = [];
  const charger = (src, profondeur) => {
    if (/\.(mp4|webm|mov)$/i.test(src)) {
      const v = document.createElement('video'); Object.assign(v, { src, muted: true, loop: true, playsInline: true, crossOrigin: 'anonymous' }); v.play().catch(() => {});
      const t = new THREE.VideoTexture(v); t.colorSpace = THREE.SRGBColorSpace; v.addEventListener('loadedmetadata', () => calques.push(surface(t, profondeur)), { once: true });
    } else new THREE.TextureLoader().load(src, t => { t.colorSpace = THREE.SRGBColorSpace; calques.push(surface(t, profondeur)); });
  };
  if (cfg.fond) charger(cfg.fond.video || cfg.fond.image, 1);
  (cfg.calques || []).forEach(c => charger(c.image || c.video, c.profondeur ?? .5));

  // passage : une fente de lumière verticale
  const fente = new THREE.Mesh(new THREE.PlaneGeometry(.035, 3.4), new THREE.MeshBasicMaterial({ color: '#FAFAFA', toneMapped: false, transparent: true, opacity: .85 }));
  fente.position.set(0, 0, -D + 1); scene.add(fente);
  const zone = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 4), new THREE.MeshBasicMaterial({ visible: false })); zone.position.copy(fente.position); scene.add(zone);

  function placerTexte(f) {
    const m = planTexte(f.texte, { largeur: mobile ? 3.4 : 5, couleur: '#E7DADB', taille: 120, align: 'center', italique: true });
    m.position.set(0, 1.9, -D + 2); scene.add(m); return m;
  }
  let passe = 0, fin = null;
  function update(t, dt, souris) {
    camera.position.set(souris.x * .6, souris.y * .35, 0); camera.lookAt(souris.x * .2, souris.y * .1, -D);
    calques.forEach(c => { c.position.x = -souris.x * c.userData.p * .8; c.position.y = -souris.y * c.userData.p * .4; });
    fente.scale.x = 1 + (reduit ? 0 : Math.sin(t * 1.3) * .3) + passe * 200;
    if (passe) { passe = Math.min(1, passe + dt / 1.8); camera.position.z = -passe * passe * (D - 1.5); if (passe >= 1 && fin) { const f = fin; fin = null; f(); } }
  }
  return {
    scene, camera, update, placerTexte, cibles: [zone],
    action() { if (passe) return Promise.resolve(); passe = .001; return new Promise(r => { fin = r; }); },
    redimensionner() { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); },
    raz() { passe = 0; fente.scale.x = 1; },
  };
}
