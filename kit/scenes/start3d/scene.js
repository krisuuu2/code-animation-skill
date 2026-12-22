// Starter for three.js styles. lib/accum.js averages many passes per frame: clean edges, real depth of field, motion blur and soft shadows.
import * as THREE from 'three';
import { makeAccum } from 'accum';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const A = makeAccum(document.getElementById('c')),
  s = new THREE.Scene(),
  cam = new THREE.PerspectiveCamera(32, 9 / 16, 0.1, 100);
s.environment = new THREE.PMREMGenerator(A.renderer).fromScene(new RoomEnvironment(), 0.04).texture;
s.environmentIntensity = 0.3;
s.background = new THREE.Color(0.16, 0.055, 0.035);
const mat = (color, roughness = 0.55) => new THREE.MeshStandardMaterial({ color, roughness }),
  add = (geo, m, parent = s) => {
    const o = new THREE.Mesh(geo, m);
    o.castShadow = o.receiveShadow = true;
    parent.add(o);
    return o;
  };
const floor = add(new THREE.CircleGeometry(30, 64), mat(0xb5502f, 0.9));
floor.rotation.x = -Math.PI / 2;
const cols = [0xf2c14e, 0xe8743b, 0x2f7f86, 0xf3e3c3, 0xc43d3d, 0x2f7f86, 0xf2c14e],
  blocks = cols.map((k, i) => add(new RoundedBoxGeometry(1.7 - i * 0.16, 0.5, 1.7 - i * 0.16, 6, 0.09), mat(k)));
const key = new THREE.DirectionalLight(0xffd9ae, 4.2);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.0004;
Object.assign(key.shadow.camera, { left: -5, right: 5, top: 6, bottom: -3 });
s.add(key);
const rim = new THREE.DirectionalLight(0x6fb7ff, 1.6);
rim.position.set(-4, 3, -5);
s.add(rim);
const out = (x) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3,
  LAND = (i) => 0.25 + i * 0.42;
function update(t) {
  let dip = 0;
  blocks.forEach((b, i) => {
    const u = t - LAND(i),
      fall = Math.max(0, -u),
      hit = Math.max(0, u); // falls, lands, squashes, settles; every landing shakes the tower a little
    const q = u > 0 ? 0.28 * Math.exp(-9 * hit) * Math.cos(26 * hit) : -0.08;
    if (u > 0) dip += 0.05 * Math.exp(-5 * hit) * Math.sin(20 * hit);
    b.scale.set(1 + q * 0.5, 1 - q, 1 + q * 0.5);
    b.position.set(0, 0.25 + i * 0.5 + 16 * fall * fall + 1.5 * fall, 0);
    b.rotation.y = i * 0.28 + fall * 2.4 + 0.35 * out((t - 3.4 - i * 0.05) / 0.9);
    b.visible = fall < 0.8;
  });
  blocks.forEach((b, i) => {
    b.position.x = dip * i * 0.35;
  });
  const a = -0.7 + 0.9 * out(t / 5),
    d = 9.8 - 1.2 * out(t / 4);
  cam.position.set(Math.sin(a) * d, 2.6 + 0.8 * out(t / 4), Math.cos(a) * d);
  cam.lookAt(0, 1.55, 0);
}
window.renderFrame = (t, q = 1) =>
  A.frame(t, {
    scene: s,
    camera: cam,
    N: Math.max(8, (64 * q) | 0),
    shutter: 1 / 60,
    aperture: 0.05,
    focus: 9,
    update,
    jitter: (i, N, h) => key.position.set(4 + h[2] * 0.8, 7, 3.5 + h[3] * 0.8),
    grade: { bloom: 0.06, vig: 0.3 },
  });
window.ready = Promise.resolve();
