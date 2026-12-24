/* Béton coffré procédural — repris de DISTURBIA (Project 001 V3), teinté pour CRUSH, BABY! */
import * as THREE from 'three';
/* ---- board-formed concrete: tie holes, board seams, pours — tileable, applied in world space (triplanar) ---- */
export const concTex = (() => {
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), img = g.createImageData(N, N), d = img.data;
  const H = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const vn = (x, y, P) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const w = k => ((k % P) + P) % P, a = H(w(xi), w(yi)), b = H(w(xi + 1), w(yi)), cc = H(w(xi), w(yi + 1)), e = H(w(xi + 1), w(yi + 1));
    return a + (b - a) * u + (cc - a) * v + (a - b - cc + e) * u * v; };
  const BOARD = N / 4;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){
    let f = 0, amp = .5, tot = 0; for (const P of [4, 8, 16, 32, 64, 128]){ f += vn(x / N * P, y / N * P, P) * amp; tot += amp; amp *= .55; } f /= tot;
    const board = Math.floor(y / BOARD), by = y % BOARD;
    let v = .86 + (f - .5) * .34 + (H(board, 3) - .5) * .07;
    if (by < 2 || by > BOARD - 2) v -= .16 * (.6 + .4 * H(x >> 3, board));                    // the seam between two boards
    v += (vn(x / N * 64, y / N * 4, 64) - .5) * .05;                                           // the grain of the planks
    // tie holes: four per board width, on the board's middle line, with a rust-less stain below
    const hx = (x % (N / 4)) - N / 8, hy = by - BOARD / 2, r = Math.hypot(hx, hy);
    if (r < 4.2) v = .32 + r * .05; else if (r < 6.5) v += .07 * (1 - (r - 4.2) / 2.3);
    if (Math.abs(hx) < 3 && hy > 4 && hy < 34) v -= .05 * (1 - hy / 34);
    const o = (y * N + x) * 4; d[o] = d[o + 1] = d[o + 2] = Math.max(0, Math.min(255, v * 255)); d[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t;
})();
export function concrete(tint = '#8d8b86', scale = .25, opts = {}){
  const m = new THREE.MeshStandardMaterial({ color: tint, roughness: .9, metalness: 0, ...opts });
  m.onBeforeCompile = sh => {
    sh.uniforms.tConc = { value: concTex }; sh.uniforms.uScale = { value: scale };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 wp4 = vec4(transformed, 1.); vec3 wn = objectNormal;
        #ifdef USE_INSTANCING
          wp4 = instanceMatrix * wp4; wn = mat3(instanceMatrix) * wn;
        #endif
        vWP = (modelMatrix * wp4).xyz; vWN = normalize(mat3(modelMatrix) * wn);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tConc; uniform float uScale; varying vec3 vWP; varying vec3 vWN;
      vec3 tri(){ vec3 b = pow(abs(vWN), vec3(4.)); b /= b.x + b.y + b.z;
        return texture2D(tConc, vWP.zy * uScale).rgb * b.x + texture2D(tConc, vWP.xz * uScale).rgb * b.y + texture2D(tConc, vWP.xy * uScale).rgb * b.z; }`)
      .replace('#include <map_fragment>', 'vec3 cc = tri(); diffuseColor.rgb *= cc;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * (.8 + .35 * (1. - cc.r));');
  };
  return m;
}
