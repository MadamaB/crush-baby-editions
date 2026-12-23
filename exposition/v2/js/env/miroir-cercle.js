/* II — LE MIROIR · première version (cercle de chrome liquide), gardée de côté. Remplacée par jardin.js. */
/* (texte d’origine :) II — LE MIROIR
   Un cercle de grandes plaques de chrome liquide dans le noir, sur un sol qui reflète.
   Les fragments ne sont pas dans la pièce : ils sont derrière vous, tournés vers les miroirs.
   On ne peut les lire que dans les reflets. Peu à peu, les surfaces se troublent et les reflets
   deviennent abstraits. Une plaque est plus claire que les autres : c'est le passage. */
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { planTexte } from '../texte.js?v=153112';

export function creer({ mobile, reduit, renderer }, cfg) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#141414');
  scene.fog = new THREE.FogExp2('#141414', .018);
  const camera = new THREE.PerspectiveCamera(mobile ? 66 : 54, innerWidth / innerHeight, .05, 200);

  // ce que voient les miroirs
  const rt = new THREE.WebGLCubeRenderTarget(mobile ? 256 : 512, { type: THREE.HalfFloatType });
  const cubeCam = new THREE.CubeCamera(.1, 80, rt); cubeCam.position.set(0, 1.7, 0); scene.add(cubeCam);
  cubeCam.children.forEach(c => c.layers.enable(1));      // le calque 1 n'existe que dans les reflets

  const N = mobile ? 7 : 9, R = 6.2, W = 2.3, HH = 7.5;
  const uni = { uT: { value: 0 }, uD: { value: 0 }, uS: { value: new THREE.Vector2() } };
  const chrome = new THREE.MeshBasicMaterial({ color: '#f6eef0', envMap: rt.texture, reflectivity: 1, fog: false });   // reflet direct, net
  chrome.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      uniform float uT; uniform float uD; uniform vec2 uS;
      float h3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z) * 2. - 1.; }
      float disp(vec2 p){ return (n3(vec3(p * .45, uT * .15)) * .6 + n3(vec3(p * 1.1, uT * .24 + 4.)) * .25) * uD * .32; }`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        vec2 pp = position.xy; float e = .05; float d0 = disp(pp);
        vec3 tg = normalize(vec3(e, 0., disp(pp + vec2(e, 0.)) - d0)), bt = normalize(vec3(0., e, disp(pp + vec2(0., e)) - d0));
        objectNormal = normalize(cross(tg, bt));`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.z += d0;');
  };
  const plaques = [], seg = mobile ? [24, 70] : [48, 140];
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, HH, ...seg), chrome);
    m.position.set(Math.sin(a) * R, HH / 2, -Math.cos(a) * R); m.lookAt(0, HH / 2, 0);
    scene.add(m); plaques.push(m);
  }
  // le passage : la plaque en face, bordée d'une lumière
  const passage = plaques[0];
  const cadre = new THREE.Mesh(new THREE.PlaneGeometry(W + .12, HH + .12), new THREE.MeshBasicMaterial({ color: '#ffe5ea', toneMapped: false, transparent: true, opacity: .0 }));
  cadre.position.copy(passage.position).multiplyScalar(1 + .45 / R); cadre.quaternion.copy(passage.quaternion); cadre.renderOrder = -1; scene.add(cadre);

  // tubes de lumière entre les plaques
  const tube = new THREE.MeshBasicMaterial({ color: '#f7c9d2', toneMapped: false });
  for (let i = 0; i < N; i++) { const a = (i + .5) / N * Math.PI * 2; const t = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, HH * .8, 8), tube);
    t.position.set(Math.sin(a) * (R + .3), HH * .45, -Math.cos(a) * (R + .3)); scene.add(t); }
  // verre translucide suspendu
  const verres = [];
  if (!mobile) {
    const verre = new THREE.MeshPhysicalMaterial({ color: '#E7DADB', roughness: .08, transmission: 1, thickness: .4, ior: 1.45, transparent: true, opacity: .9 });
    [[2.4, 2.1, -1.6, .5], [-2.6, 1.4, .8, -.7], [.6, 3.4, 2.4, 1.4]].forEach(([x, y, z, r]) => { const v = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.6, .03), verre); v.position.set(x, y, z); v.rotation.set(.1, r, .05); scene.add(v); verres.push(v); });
  }
  // sol
  let solMiroir = null;
  if (!mobile) {
    const ref = new Reflector(new THREE.CircleGeometry(40, 64), { textureWidth: innerWidth * .5 | 0, textureHeight: innerHeight * .5 | 0, color: '#3a3035' });
    ref.rotation.x = -Math.PI / 2; scene.add(ref); solMiroir = ref;
    const solReflet = new THREE.Mesh(new THREE.CircleGeometry(40, 48), new THREE.MeshStandardMaterial({ color: '#2a2024', roughness: .35, metalness: .4 }));
    solReflet.rotation.x = -Math.PI / 2; solReflet.layers.set(1); scene.add(solReflet);      // le sol tel que les miroirs le voient
  } else { const s = new THREE.Mesh(new THREE.CircleGeometry(40, 48), new THREE.MeshStandardMaterial({ color: '#1c1719', roughness: .3, metalness: .6 })); s.rotation.x = -Math.PI / 2; scene.add(s); }
  scene.add(new THREE.HemisphereLight('#f4d6dc', '#141414', .5));
  const spot = new THREE.PointLight('#ffd7df', 22, 20, 1.5); spot.position.set(0, 6.5, 0); scene.add(spot);

  // fragments : tournés vers les miroirs, lisibles seulement dans les reflets
  let nRef = 0;
  const angles = [Math.PI, Math.PI * .72, Math.PI * 1.28, Math.PI * .5, Math.PI * 1.5];
  function placerTexte(f) {
    if (f.ou === 'reflet') {
      const m = planTexte(f.texte, { largeur: 2.6, couleur: '#E7DADB', taille: 130, italique: nRef % 2 === 1, miroir: true });
      const a = angles[nRef % angles.length], r = 4.2;
      m.position.set(Math.sin(a) * r, 1.35 + (nRef % 3) * .55, -Math.cos(a) * r);
      m.lookAt(0, m.position.y, 0);                                  // tourné vers vous, mais invisible en vrai :
      m.layers.set(1);                                               // on ne le voit que dans les miroirs
      m.material.side = THREE.FrontSide; scene.add(m); nRef++;
      return m;
    }
    const m = planTexte(f.texte, { largeur: 4.2, couleur: '#FAFAFA', taille: 120, align: 'center' });
    m.position.set(0, 2.2, -3.4); scene.add(m); m.userData.suit = true;
    return m;
  }

  let ang = 0, avance = 0, passe = false, finPassage = null, t0 = null;
  const cible = new THREE.Vector3();
  function update(t, dt, souris) {
    if (t0 === null) t0 = t;
    const age = t - t0;
    uni.uT.value = t;
    // les reflets deviennent abstraits avec le temps, et quand on s'approche du bord de l'écran
    const d = reduit ? .2 : Math.pow(Math.min(1, Math.max(0, age - 8) / 60), 1.6) + Math.hypot(souris.x, souris.y) * .12;
    uni.uD.value += (d - uni.uD.value) * Math.min(1, dt * 1.5);
    if (!reduit && !passe) ang += dt * .028;
    const yaw = ang + souris.x * .45;
    if (passe) { avance = Math.min(1, avance + dt / 2.2); if (avance >= 1 && finPassage) { const f = finPassage; finPassage = null; f(); } }
    const e = avance * avance;
    const vers = passage.position.clone().setY(1.7);
    const base = new THREE.Vector3(Math.sin(yaw + Math.PI) * .6, 1.68 + souris.y * .15, -Math.cos(yaw + Math.PI) * .6);
    camera.position.lerpVectors(base, vers.multiplyScalar(.995), e);
    cible.set(Math.sin(yaw) * 10, 1.75 + souris.y * .8, -Math.cos(yaw) * 10);
    if (passe) cible.lerp(passage.position.clone().setY(1.7).multiplyScalar(2), Math.min(1, avance * 2));
    camera.lookAt(cible);
    cadre.material.opacity = .18 + (reduit ? 0 : Math.sin(t * 1.2) * .08) + e * .8;
    // les miroirs se voient entre eux : on cache les textes « vides » du rendu du cube
    plaques.forEach(p => p.visible = false); cadre.visible = false; verres.forEach(v => v.visible = false); if (solMiroir) solMiroir.visible = false;
    cubeCam.position.copy(camera.position);
    cubeCam.update(renderer, scene);
    plaques.forEach(p => p.visible = true); cadre.visible = true; verres.forEach(v => v.visible = true); if (solMiroir) solMiroir.visible = true;
    return uni.uD.value;
  }
  return {
    scene, camera, update, placerTexte,
    cibles: [passage, cadre], _rt: rt, _cube: cubeCam,
    action() { if (passe) return Promise.resolve(); passe = true; return new Promise(r => { finPassage = r; }); },
    redimensionner() { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); },
    raz() { passe = false; avance = 0; t0 = null; uni.uD.value = 0; nRef = 0; },
  };
}
