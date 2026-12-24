/* Le téléphone laqué bordeaux (même objet que dans la salle d'attente), partagé par les salles des épisodes. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function creerTelephone(mobile) {
  const laque = new THREE.MeshPhysicalMaterial({ color: '#561E2C', roughness: .28, clearcoat: 1, clearcoatRoughness: .08 });
  const chromeM = new THREE.MeshStandardMaterial({ color: '#eeeeee', metalness: 1, roughness: .15 });
  const groupe = new THREE.Group();
  const base = new THREE.Mesh(new RoundedBoxGeometry(.34, .11, .27, 5, .035), laque); base.position.y = .055; groupe.add(base);
  const front = new THREE.Mesh(new RoundedBoxGeometry(.3, .1, .14, 5, .03), laque); front.position.set(0, .1, .05); front.rotation.x = -.42; groupe.add(front);
  const cadran = new THREE.Mesh(new THREE.CylinderGeometry(.078, .078, .012, 48), chromeM); cadran.position.set(0, .135, .065); cadran.rotation.x = -.42; groupe.add(cadran);
  const centre = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .014, 32), laque); centre.position.set(0, .14, .067); centre.rotation.x = -.42; groupe.add(centre);
  for (const x of [-.12, .12]) { const f = new THREE.Mesh(new THREE.BoxGeometry(.03, .05, .04), laque); f.position.set(x, .135, -.07); groupe.add(f); }
  const combine = new THREE.Group(); combine.position.set(0, .175, -.07); groupe.add(combine);
  const manche = new THREE.Mesh(new THREE.CapsuleGeometry(.022, .26, 8, 16), laque); manche.rotation.z = Math.PI / 2; combine.add(manche);
  for (const x of [-.15, .15]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(.045, .038, .05, 32), laque); e.position.set(x, -.012, 0); combine.add(e); }
  const pts = [];
  for (let i = 0; i <= 160; i++) { const u = i / 160, a = u * Math.PI * 2 * 18; pts.push(new THREE.Vector3(-.17 - u * .1 + Math.cos(a) * .012, .1 - u * .09 + Math.sin(a) * .012, -.06 + Math.sin(u * 3) * .08)); }
  groupe.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), mobile ? 300 : 600, .0045, 6), laque));
  const zone = new THREE.Mesh(new THREE.BoxGeometry(.9, .8, .9), new THREE.MeshBasicMaterial({ visible: false })); zone.position.y = .1; groupe.add(zone);
  return {
    groupe, combine, zone,
    lever(k) { combine.position.set(.25 * k, .175 + k * .45, -.07 + k * .25); combine.rotation.set(k * .9, 0, k * .7); },
  };
}
