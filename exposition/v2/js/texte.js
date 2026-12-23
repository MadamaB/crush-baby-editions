/* Un fragment littéraire devient une surface : texte Cormorant dessiné dans une texture. */
import * as THREE from 'three';

export function planTexte(texte, { largeur = 4, couleur = '#561E2C', taille = 120, italique = false, miroir = false, align = 'left', interligne = 1.22, poids = 400 } = {}) {
  const lignes = String(texte).split('\n');
  const c = document.createElement('canvas'), g = c.getContext('2d');
  const police = `${italique ? 'italic ' : ''}${poids} ${taille}px Cormorant, Georgia, serif`;
  g.font = police;
  const maxW = Math.max(...lignes.map(l => g.measureText(l).width));
  const pad = taille * .3;
  c.width = Math.min(4096, Math.ceil(maxW + pad * 2));
  c.height = Math.ceil(lignes.length * taille * interligne + pad * 2);
  g.font = police; g.fillStyle = couleur; g.textBaseline = 'top';
  if (miroir) { g.translate(c.width, 0); g.scale(-1, 1); }
  // pour l'écriture progressive : où commence et finit chaque ligne (en coordonnées de texture)
  const L = [], S = [0], total = lignes.reduce((n, l) => n + Math.max(1, l.length), 0);
  lignes.forEach((l, i) => {
    const w = g.measureText(l).width, x = align === 'center' ? (c.width - w) / 2 : pad, y = pad + i * taille * interligne;
    g.fillText(l, x, y);
    let x0 = (x - taille * .05) / c.width, x1 = (x + w + taille * .05) / c.width;
    if (miroir) { x0 = 1 - x0; x1 = 1 - x1; }
    if (i < 8) { L.push(new THREE.Vector4(1 - (y - taille * .12) / c.height, 1 - (y + taille * interligne - taille * .12) / c.height, x0, x1)); S.push(S[i] + Math.max(1, l.length) / total); }
  });
  while (L.length < 8) { L.push(new THREE.Vector4(-1, -2, 0, 1)); S.push(1); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const h = largeur * c.height / c.width;
  const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false });
  const ecrit = { value: 1 };                 // 0 → rien d'écrit, 1 → toute la phrase
  m.onBeforeCompile = sh => {
    sh.uniforms.uEcrit = ecrit; sh.uniforms.uL = { value: L }; sh.uniforms.uS = { value: S };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uEcrit; uniform vec4 uL[8]; uniform float uS[9];')
      .replace('#include <map_fragment>', `#include <map_fragment>
        { float vis = 0.;
          for (int i = 0; i < 8; i++) {
            vec4 l = uL[i];
            if (vMapUv.y <= l.x && vMapUv.y > l.y) {
              float loc = clamp((uEcrit - uS[i]) / max(.0001, uS[i + 1] - uS[i]), 0., 1.);
              float u = (vMapUv.x - l.z) / (l.w - l.z);
              vis = 1. - smoothstep(loc - .02, loc + .02, u);
              if (loc <= 0.) vis = 0.;
            }
          }
          if (uEcrit >= 1.) vis = 1.;
          diffuseColor.a *= vis; }`);
  };
  m.customProgramCacheKey = () => 'texte-ecrit';
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(largeur, h), m);
  mesh.userData.ecrit = ecrit; mesh.userData.signes = total;
  mesh.userData.hauteur = h;
  return mesh;
}
