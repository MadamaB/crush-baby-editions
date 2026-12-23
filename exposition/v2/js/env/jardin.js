/* II — THE MIRROR · le jardin des miroirs
   Reprise du passage dans l'eau (CRUSH, BABY! — Mirror Garden) : une eau peu profonde qui ondule,
   de grands miroirs cadrés de noir plantés dans l'eau, des roses, une brume mauve, une lune basse.
   On marche dans l'eau. Les fragments sont derrière vous : on ne les lit que dans les miroirs.
   Au bout, un miroir monumental bordé de lumière : le passage. */
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { planTexte } from '../texte.js?v=160050';

const EAU = {
  name: 'Eau',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uT: { value: 0 } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
    #include <common>
    #include <logdepthbuf_pars_vertex>
    void main(){ vUv = textureMatrix * vec4(position, 1.); vW = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    #include <logdepthbuf_vertex>
    }`,
  fragmentShader: `uniform vec3 color; uniform sampler2D tDiffuse; uniform float uT; varying vec4 vUv; varying vec3 vW;
    #include <logdepthbuf_pars_fragment>
    void main(){
    #include <logdepthbuf_fragment>
      vec2 p = vW.xz;
      vec2 w = vec2(sin(p.x * 1.3 + uT * .8) + sin(p.y * 2.1 - uT * 1.05) * .6 + sin((p.x - p.y) * 3.7 + uT * 1.6) * .25,
                    cos(p.y * 1.7 + uT * .7) + sin((p.x + p.y) * 2.6 + uT * 1.2) * .45);
      vec4 uv = vUv; uv.xy += w * .0045 * uv.w;
      vec3 r = texture2DProj(tDiffuse, uv).rgb;
      gl_FragColor = vec4(r * color, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function creer({ mobile, reduit, renderer }, cfg) {
  const scene = new THREE.Scene();
  const BRUME = new THREE.Color('#8e7a80');
  scene.background = BRUME; scene.fog = new THREE.FogExp2(BRUME, mobile ? .034 : .028);
  const camera = new THREE.PerspectiveCamera(mobile ? 64 : 50, innerWidth / innerHeight, .05, 400);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;

  const Z0 = 8, ZM = -56, ARRET = ZM + 7.5;                 // entrée, dernier miroir, arrêt de la marche

  // ce que voient les miroirs (calque 1 = ce qui n'existe que dans les reflets)
  const rt = new THREE.WebGLCubeRenderTarget(mobile ? 192 : 512, { type: THREE.HalfFloatType });
  const cubeCam = new THREE.CubeCamera(.1, 200, rt); scene.add(cubeCam);
  cubeCam.children.forEach(c => c.layers.enable(1));

  // l'eau
  let eau = null;
  if (!mobile) {
    eau = new Reflector(new THREE.PlaneGeometry(120, 160), { textureWidth: innerWidth * .5 | 0, textureHeight: innerHeight * .5 | 0, color: '#b49aa2', clipBias: .003, shader: EAU });
    eau.rotation.x = -Math.PI / 2; eau.position.set(0, 0, -40); scene.add(eau);
    const eauVue = new THREE.Mesh(new THREE.PlaneGeometry(120, 160), new THREE.MeshStandardMaterial({ color: '#5a464c', roughness: .2, metalness: .5 }));
    eauVue.rotation.x = -Math.PI / 2; eauVue.position.copy(eau.position); eauVue.layers.set(1); scene.add(eauVue);   // l'eau telle que la voient les miroirs
  } else {
    const e = new THREE.Mesh(new THREE.PlaneGeometry(120, 160), new THREE.MeshStandardMaterial({ color: '#4a383e', roughness: .12, metalness: .7 }));
    e.rotation.x = -Math.PI / 2; e.position.set(0, 0, -40); scene.add(e);
  }

  // la lune, basse, dans l'axe
  { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#f3e4e4'; g.beginPath(); g.arc(128, 128, 96, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(150,110,118,${.08 + rnd() * .18})`; g.beginPath(); g.arc(70 + rnd() * 116, 70 + rnd() * 116, 3 + rnd() * 13, 0, Math.PI * 2); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const lune = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false, toneMapped: false, depthWrite: false, opacity: .9 }));
    lune.position.set(-9, 30, ZM - 150); scene.add(lune); }
  scene.add(new THREE.HemisphereLight('#f6e2e6', '#3a2a30', 1.25));
  const lunaire = new THREE.DirectionalLight('#ffe8ec', 1.3); lunaire.position.set(-10, 20, -60); scene.add(lunaire);

  // les miroirs : grands, cadrés de noir, plantés dans l'eau, tournés vers celui qui arrive
  const glace = new THREE.MeshBasicMaterial({ color: '#efe4e6', envMap: rt.texture, reflectivity: 1 });
  const cadreM = new THREE.MeshStandardMaterial({ color: '#141014', metalness: .7, roughness: .35 });
  const glaces = [];
  const N = mobile ? 10 : 16;
  for (let i = 0; i < N; i++) {
    const cote = i % 2 ? 1 : -1, z = Z0 - 8 - i * (58 / N) - rnd() * 2, x = cote * (2.9 + rnd() * 4.5);
    const w = 2.2 + rnd() * 1.6, h = 6 + rnd() * 7;
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = -cote * (.28 + rnd() * .4); scene.add(g);
    const v = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glace); v.position.y = h / 2 - .4; v.userData = { w, h }; g.add(v); glaces.push(v);
    const dos = new THREE.Mesh(new THREE.BoxGeometry(w + .16, h + .16, .1), cadreM); dos.position.set(0, h / 2 - .4, -.06); g.add(dos);
  }
  // le dernier : monumental ; un filet de lumière le dessine — c'est le passage
  const WM = 4.6, HM = 13;
  const passage = new THREE.Mesh(new THREE.PlaneGeometry(WM, HM), glace); passage.position.set(0, HM / 2 - .3, ZM); scene.add(passage); glaces.push(passage);
  { const dos = new THREE.Mesh(new THREE.BoxGeometry(WM + .3, HM + .3, .14), cadreM); dos.position.set(0, HM / 2 - .3, ZM - .09); scene.add(dos); }
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(WM + .14, HM + .14), new THREE.MeshBasicMaterial({ color: '#ffe6eb', toneMapped: false, transparent: true, opacity: .4, fog: false }));
  halo.position.set(0, HM / 2 - .3, ZM - .02); scene.add(halo);

  // roses : têtes, tiges, feuilles, en buissons le long de l'eau ; le vent les fait bouger
  const vent = { value: 0 };
  const tete = (() => { const cups = [];
    for (const [r, hg, pet, rot, y0] of [[.3, .34, 5, 0, 0], [.24, .36, 5, .6, .05], [.17, .34, 4, 1.1, .1], [.1, .26, 3, .3, .16]]) {
      const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(new THREE.Vector2(r * Math.sin(u * Math.PI * .5) * (1 - u * .12), y0 + u * hg)); }
      const g = new THREE.LatheGeometry(pts, mobile ? 12 : 18), pa = g.attributes.position;
      for (let k = 0; k < pa.count; k++) { const x = pa.getX(k), y = pa.getY(k), z = pa.getZ(k), a = Math.atan2(z, x) + rot, f = 1 + .22 * Math.max(0, Math.sin(a * pet)) * ((y - y0) / hg); pa.setXYZ(k, x * f, y, z * f); }
      g.computeVertexNormals(); cups.push(g); }
    return mergeGeometries(cups); })();
  const balance = (couleur, rugo = .6) => { const m = new THREE.MeshStandardMaterial({ color: couleur, roughness: rugo, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => { sh.uniforms.uVent = vent; sh.vertexShader = 'uniform float uVent;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 ip = instanceMatrix * vec4(0., 0., 0., 1.); float hh = max(0., ip.y + transformed.y);
      transformed.x += sin(uVent * 1.1 + ip.x * .35 + ip.z * .22) * .05 * hh;
      transformed.z += sin(uVent * .8 + ip.z * .3) * .035 * hh;`); };
    m.customProgramCacheKey = () => 'vent-' + couleur; return m; };
  const tetes = [], tiges = [], feuilles = [];
  const buisson = (cx, cz, n, hmax) => { for (let i = 0; i < n; i++) { const x = cx + (rnd() - .5) * 2.4, z = cz + (rnd() - .5) * 2.4, h = .4 + rnd() * hmax;
    tetes.push([x, h, z, rnd() < .25]); tiges.push([x, h, z]); for (let k = 0; k < 2; k++) feuilles.push([x + (rnd() - .5) * .4, h * (.3 + rnd() * .6), z + (rnd() - .5) * .4]); } };
  for (let i = 0; i < (mobile ? 30 : 60); i++) { const c = rnd() < .5 ? -1 : 1; buisson(c * (2.2 + rnd() * 14), Z0 - rnd() * 66, 5 + Math.floor(rnd() * 7), .6 + rnd() * .8); }
  for (let i = 0; i < 6; i++) buisson((rnd() < .5 ? -1 : 1) * (3 + rnd() * 5), ZM + 1 + rnd() * 4, 7, 1.8);
  const roses = new THREE.InstancedMesh(tete, balance('#ffffff', .5), tetes.length);
  const tigesIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(.02, .03, 1, 5).translate(0, .5, 0), balance('#2a2a24', .8), tiges.length);
  const feuillesIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(.24, .13), balance('#38302c', .7), feuilles.length);
  { const d = new THREE.Object3D(), c = new THREE.Color();
    tetes.forEach(([x, y, z, pale], i) => { d.position.set(x, y, z); d.rotation.set((rnd() - .5) * .6, rnd() * 6, (rnd() - .5) * .6); d.scale.setScalar(.6 * (.8 + rnd() * .5)); d.updateMatrix(); roses.setMatrixAt(i, d.matrix);
      roses.setColorAt(i, pale ? c.set('#E7DADB') : c.set(rnd() < .5 ? '#865B67' : '#561E2C')); });
    tiges.forEach(([x, y, z], i) => { d.position.set(x, 0, z); d.rotation.set((rnd() - .5) * .15, 0, (rnd() - .5) * .15); d.scale.set(1, y, 1); d.updateMatrix(); tigesIM.setMatrixAt(i, d.matrix); });
    feuilles.forEach(([x, y, z], i) => { d.position.set(x, y, z); d.rotation.set(rnd() * 3, rnd() * 6, rnd() * 3); d.scale.setScalar(1 + rnd()); d.updateMatrix(); feuillesIM.setMatrixAt(i, d.matrix); });
    scene.add(roses, tigesIM, feuillesIM); }
  // pétales sur l'eau
  const NP = mobile ? 120 : 300;
  const petales = new THREE.InstancedMesh(new THREE.CircleGeometry(.1, 7).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#7a2a3a', roughness: .5, side: THREE.DoubleSide }), NP);
  { const d = new THREE.Object3D(); for (let i = 0; i < NP; i++) { d.position.set((rnd() - .5) * 16, .015, Z0 - rnd() * 68); d.scale.set(1, 1, .6 + rnd() * .5); d.rotation.y = rnd() * 6; d.updateMatrix(); petales.setMatrixAt(i, d.matrix); } scene.add(petales); }

  // fragments : derrière vous, tournés vers les miroirs — lisibles seulement dans les reflets
  const derriere = new THREE.Group(); scene.add(derriere);
  const places = [[0, 2.1], [-2.3, 1.5], [2.3, 2.6], [-1.2, 3.2], [1.4, 1.2], [0, .9]];
  let nRef = 0; const flottants = [], ecrits = new Set();
  const tmp = new THREE.Vector3();
  function placerTexte(f) {
    if (f.ou === 'glace') {                                   // écrit sur le miroir, comme au rouge à lèvres
      // le miroir que l'on voit maintenant : devant, ni trop près ni trop loin, le plus au centre du regard
      const cam = camera.position, P = new THREE.Vector3();
      const choix = glaces.filter(v => v !== passage && !ecrits.has(v)).map(v => {
        v.getWorldPosition(P); const d = cam.z - P.z, a = Math.abs(Math.atan2(P.x - cam.x, d));
        return { v, d, a, s: a + Math.abs(d - 9) * .035 };
      }).filter(c => c.d > 4.5 && c.d < 16 && c.a < .5).sort((x, y) => x.s - y.s)
        .filter(c => {                                   // et qu'aucun autre miroir ne cache
          c.v.getWorldPosition(P); P.y = 2.6; const dir = P.clone().sub(cam), n = dir.length();
          const hit = new THREE.Raycaster(cam.clone(), dir.normalize(), .1, n + .5).intersectObjects(glaces, false)[0];
          return !hit || hit.object === c.v || hit.distance > n - 1.2;
        });
      let v = f.passage ? passage : choix[0]?.v || (cam.z - ZM < 16 && !ecrits.has(passage) ? passage : null);
      if (!v) {                                                // aucun miroir idéal : le miroir le plus en vue devant soi (jamais dans le vide)
        const autres = glaces.map(g => { g.getWorldPosition(P); const d = cam.z - P.z, a = Math.abs(Math.atan2(P.x - cam.x, d)); return { g, d, s: a + Math.abs(d - 8) * .04 + (ecrits.has(g) ? .6 : 0) }; })
          .filter(c => c.d > 2.5).sort((x, y) => x.s - y.s);
        v = autres[0]?.g || passage;
        v.children.filter(o => o.userData.ecrit !== undefined).forEach(o => o.userData.eteint = true);   // on efface ce qui y était écrit
      }
      if (ecrits.has(v)) v.children.filter(o => o.userData.ecrit !== undefined).forEach(o => o.userData.eteint = true);
      ecrits.add(v);
      const { w = 4.6, h = 13 } = v.userData;
      const m = planTexte(f.texte, { largeur: w * .84, couleur: '#561E2C', taille: 140, italique: true, align: 'center', poids: 500 });
      m.position.set(0, 2.5 + m.userData.hauteur / 2 - (h / 2 - .4) + (v === passage ? .3 : 0), .02); v.add(m);   // à hauteur du regard, au-dessus des roses
      return m;
    }
    if (f.ou === 'reflet') {
      const m = planTexte(f.texte, { largeur: 2.3, couleur: "#FAFAFA", taille: 130, italique: nRef % 2 === 1, miroir: true, align: 'center' });
      const [x, y] = places[nRef % places.length];
      m.position.set(x, y, 4.2); m.rotation.y = Math.PI;              // face aux miroirs, dos à vous
      m.layers.set(1); derriere.add(m); nRef++;
      return m;
    }
    const m = planTexte(f.texte, { largeur: mobile ? 3 : 4.4, couleur: '#FAFAFA', taille: 120, align: 'center', italique: true });
    m.position.set(0, 2.3, camera.position.z - 7); m.userData.suit = true; scene.add(m); flottants.push(m);
    return m;
  }

  let z = Z0, passe = false, av = 0, fin = null, image = 0;
  const vise = new THREE.Vector3();
  function update(t, dt, souris) {
    vent.value = t; if (eau) eau.material.uniforms.uT.value = t;
    if (!passe) { const v = reduit ? 0 : .85 * Math.min(1, Math.max(.12, (z - ARRET) / 8)); z = Math.max(ARRET, z - dt * v); }
    else { av = Math.min(1, av + dt / 2.4); z = ARRET + (ZM - .3 - ARRET) * av * av; if (av >= 1 && fin) { const f = fin; fin = null; f(); } }
    const r = reduit ? 0 : Math.sin(t * .7) * .03;
    camera.position.set(souris.x * .5 + Math.sin(t * .23) * .15 * (1 - av), 1.65 + r + souris.y * .15, z);
    vise.set(souris.x * 2.2 * (1 - av), 1.9 + souris.y * .8, z - 12);
    camera.lookAt(vise);
    derriere.position.set(camera.position.x, 0, camera.position.z);
    flottants.forEach(m => m.position.z = camera.position.z - 6.5);
    halo.material.opacity = .35 + (reduit ? 0 : Math.sin(t * 1.3) * .12) + av * .6;
    // le reflet : un instantané du jardin pris là où vous êtes (sans les miroirs ni l'eau-miroir)
    if (!mobile || (image++ % 2 === 0)) {
      glaces.forEach(g => g.visible = false); halo.visible = false; if (eau) eau.visible = false;
      cubeCam.position.copy(camera.position); cubeCam.update(renderer, scene);
      glaces.forEach(g => g.visible = true); halo.visible = true; if (eau) eau.visible = true;
    }
    return .12 + Math.hypot(souris.x, souris.y) * .1;
  }
  return {
    scene, camera, update, placerTexte,
    cibles: [passage, halo],
    action() { if (passe) return Promise.resolve(); passe = true; return new Promise(r => { fin = r; }); },
    redimensionner() { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); },
    raz() { z = Z0; passe = false; av = 0; nRef = 0; flottants.length = 0; derriere.clear(); ecrits.clear(); },
  };
}
