/* The 3D layer (Three.js, served from /vendor/three).
   CW.Stage3D  one WebGL stage that can show: the lobby line-up, the winner's podium, or one character to spin (phones).
   CW.Bg3D     floating 3D shapes behind the TV screens, themed per game, that bounce on big moments.
   Characters are built from simple shapes with toon shading and ink outlines so they match the 2D drawings
   (same kind, colour, hat and glasses, from CW.traits). Turn the whole thing off with localStorage cw3d=off. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const CW = window.CW;
const INK = 0x14112b;
const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}
const enabled = () => hasWebGL() && localStorage.getItem('cw3d') !== 'off';

// ------------------------------------------------------------------ materials
const GRAD = (() => {
  const t = new THREE.DataTexture(new Uint8Array([70, 150, 230, 255]), 4, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter; t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  return t;
})();
const matCache = new Map();
function toon(color, extra = {}) {
  const key = `${color}|${JSON.stringify(extra)}`;
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshToonMaterial({ color: new THREE.Color(color), gradientMap: GRAD, ...extra }));
  return matCache.get(key);
}
const INK_MAT = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

// A mesh with a cartoon ink outline (inverted hull). Geometry should be centred on its own origin.
function part(geo, color, { outline = 0.06, pos, rot, scale, shadow = true, mat } = {}) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, mat || toon(color));
  m.castShadow = shadow;
  g.add(m);
  if (outline) {
    const o = new THREE.Mesh(geo, INK_MAT);
    geo.computeBoundingSphere();
    const r = geo.boundingSphere.radius || 1;
    o.scale.setScalar(1 + outline / r);
    g.add(o);
  }
  if (pos) g.position.set(...pos);
  if (rot) g.rotation.set(...rot);
  if (scale) (Array.isArray(scale) ? g.scale.set(...scale) : g.scale.setScalar(scale));
  return g;
}
const sphere = (r, w = 24, h = 18, ...rest) => new THREE.SphereGeometry(r, w, h, ...rest);
const capsule = (r, len) => new THREE.CapsuleGeometry(r, len, 6, 16);
const cone = (r, h, seg = 16) => new THREE.ConeGeometry(r, h, seg);
const cyl = (r1, r2, h, seg = 20) => new THREE.CylinderGeometry(r1, r2, h, seg);

function labelSprite(text, colour) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const x = c.getContext('2d');
  x.font = '800 64px Inter, system-ui, sans-serif';
  const w = Math.min(500, x.measureText(text).width + 60);
  x.fillStyle = 'rgba(20,17,43,.88)';
  x.beginPath(); x.roundRect((512 - w) / 2, 14, w, 100, 50); x.fill();
  x.lineWidth = 8; x.strokeStyle = colour; x.stroke();
  x.fillStyle = '#fff8ec'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, 256, 66, 460);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  s.scale.set(1.6, 0.4, 1);
  s.renderOrder = 10;
  return s;
}

// ------------------------------------------------------------------ characters
const BODY_TOP = 2.0;
function makeBody(t) {
  const c = t.colour;
  switch (t.body) {
    case 1: return { mesh: part(capsule(0.56, 0.62), c, { pos: [0, 1.3, 0] }), front: 0.56, top: 2.15, width: 0.56 };
    case 2: return { mesh: part(new RoundedBoxGeometry(1.25, 1.3, 1.0, 4, 0.24), c, { pos: [0, 1.3, 0] }), front: 0.5, top: 1.95, width: 0.62 };
    case 3: {
      const pts = [];
      for (let i = 0; i <= 20; i++) { const v = i / 20; const y = v * 1.45; const r = 0.08 + Math.sin(v * Math.PI) * (0.78 - v * 0.38) + (v < 0.1 ? v * 2 : 0); pts.push(new THREE.Vector2(Math.max(0.001, r * (v > 0.97 ? (1 - v) * 30 : 1)), y)); }
      const g = new THREE.LatheGeometry(pts, 32); g.translate(0, -0.72, 0);
      return { mesh: part(g, c, { pos: [0, 1.28, 0] }), front: 0.66, top: 1.98, width: 0.72 };
    }
    default: return { mesh: part(sphere(0.78, 32, 24), c, { pos: [0, 1.3, 0], scale: [1, 0.95, 0.88] }), front: 0.68, top: 2.02, width: 0.76 };
  }
}


// ---------- clothes: cut the lower part off the character's own body shape so a top fits every kind ----------
function bodyGeo(B) { const m = B.mesh.children[0]; return { geo: m.geometry, g: B.mesh }; }
// Half-widths (x, z) of the body at height y, in character space.
function ringAt(B, y) {
  const { geo, g } = bodyGeo(B);
  const pos = geo.attributes.position;
  let rx = 0; let rz = 0; let best = Infinity;
  for (let i = 0; i < pos.count; i++) {
    const wy = g.position.y + pos.getY(i) * g.scale.y;
    const d = Math.abs(wy - y);
    if (d < 0.07) { rx = Math.max(rx, Math.abs(pos.getX(i) * g.scale.x)); rz = Math.max(rz, Math.abs(pos.getZ(i) * g.scale.z)); }
    best = Math.min(best, d);
  }
  return { rx: rx || B.width, rz: rz || B.width * 0.9 };
}
function clothPiece(B, fromY, toY, colour, inflate = 1.045, rise = 0) {
  const { geo, g } = bodyGeo(B);
  const src = geo.index ? geo.toNonIndexed() : geo.clone();
  const p = src.attributes.position;
  const keep = [];
  for (let i = 0; i < p.count; i += 3) {
    let ok = true;
    for (let k = 0; k < 3; k++) {
      const wy = g.position.y + p.getY(i + k) * g.scale.y;
      // scoop neck: low at the front (under the mouth), up to the shoulders at the sides and back
      const ang = Math.atan2(p.getX(i + k), p.getZ(i + k));
      const lim = toY + rise * (1 - Math.cos(ang)) / 2;
      if (wy > lim || wy < fromY) ok = false;
    }
    if (ok) for (let k = 0; k < 3; k++) keep.push(p.getX(i + k), p.getY(i + k), p.getZ(i + k));
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(keep, 3));
  out.computeVertexNormals();
  const piece = part(out, colour, { outline: 0.03, pos: [g.position.x, g.position.y, g.position.z] });
  piece.scale.set(g.scale.x * inflate, g.scale.y * (1 + (inflate - 1) * 0.4), g.scale.z * inflate);
  piece.children.forEach((m) => { m.material = m.material === INK_MAT ? m.material : toon(colour, { side: THREE.DoubleSide }); });
  return piece;
}
function ringMesh(B, y, colour, thick = 0.06, grow = 1.06) {
  const r = ringAt(B, y);
  const m = part(new THREE.TorusGeometry(1, thick, 10, 40), colour, { outline: 0.02, pos: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
  m.scale.set(r.rx * grow, r.rz * grow, 1);
  return m;
}

function makeCharacter(p, ov = {}) {
  const t = { ...CW.traits(p), ...(ov.traits || {}) };
  const root = new THREE.Group();
  const bounce = new THREE.Group(); // jumps and bobs
  const squash = new THREE.Group(); // squash and stretch around the feet
  root.add(bounce); bounce.add(squash);
  const B = makeBody(t);
  squash.add(B.mesh);
  const fz = B.front;
  const col = t.colour;
  const footCol = t.shoes || (t.kind === 'penguin' ? '#ffb347' : '#14112b');
  const longSleeve = ['hoodie', 'tracksuit', 'jumper'].includes(t.top);
  const armCol = longSleeve ? t.topCol : col;
  const legCol = t.top === 'tracksuit' ? t.topCol : col;

  // legs and feet
  const legs = [];
  [-0.26, 0.26].forEach((x) => {
    const leg = new THREE.Group();
    leg.add(part(capsule(0.12, 0.28), legCol, { pos: [0, 0.4, 0], outline: 0.04 }));
    leg.add(part(sphere(0.17), footCol, { pos: [0, 0.12, 0.06], scale: [1, 0.55, 1.3], outline: 0.03 }));
    leg.position.x = x;
    squash.add(leg); legs.push(leg);
  });
  // arms on shoulder pivots so they can wave
  const arms = [];
  [-1, 1].forEach((s) => {
    const pivot = new THREE.Group();
    pivot.position.set(s * (B.width + 0.02), 1.32, 0);
    pivot.add(part(capsule(0.09, 0.42), armCol, { pos: [s * 0.16, -0.18, 0], rot: [0, 0, s * 0.7], outline: 0.035 }));
    if (t.top === 'tee' || t.top === 'footy') pivot.add(part(sphere(0.15), t.topCol, { pos: [s * 0.05, -0.04, 0], outline: 0.025 }));
    if (t.top === 'tracksuit') pivot.add(part(capsule(0.095, 0.3), '#ffffff', { pos: [s * 0.19, -0.2, 0.02], rot: [0, 0, s * 0.7], scale: [0.35, 1, 1.02], outline: 0 }));
    pivot.rotation.z = s * 0.15;
    squash.add(pivot); arms.push(pivot);
  });

  // face
  const face = new THREE.Group();
  const eyeY = t.kind === 'frog' ? 1.86 : 1.42;
  const eyeZ = t.kind === 'frog' ? 0.46 : fz - 0.04;
  const eyes = new THREE.Group();
  [-0.23, 0.23].forEach((x) => {
    const e = new THREE.Group();
    e.add(part(sphere(0.135), ov.eyeCol || '#ffffff', { outline: 0.03, mat: ov.eyeCol ? new THREE.MeshToonMaterial({ color: new THREE.Color(ov.eyeCol), gradientMap: GRAD, emissive: new THREE.Color(ov.eyeCol), emissiveIntensity: 0.5 }) : undefined }));
    const pupil = new THREE.Mesh(sphere(0.07), toon('#14112b'));
    pupil.position.z = 0.09;
    e.add(pupil);
    e.position.set(x, eyeY, eyeZ);
    eyes.add(e);
  });
  face.add(eyes);
  const brows = new THREE.Group();
  [-1, 1].forEach((s) => { const b = part(new THREE.BoxGeometry(0.26, 0.06, 0.05), '#14112b', { pos: [s * 0.23, eyeY + 0.2, eyeZ + 0.06], outline: 0 }); b.rotation.z = s * -0.35; b.userData.side = s; brows.add(b); });
  brows.visible = !!ov.brows;
  face.add(brows);
  const tear = new THREE.Mesh(sphere(0.06), new THREE.MeshToonMaterial({ color: 0x7cd3ff, gradientMap: GRAD }));
  tear.scale.set(0.8, 1.3, 0.8); tear.position.set(-0.36, eyeY - 0.2, eyeZ); tear.visible = false; face.add(tear);
  const eyewear = t.eyes || (t.glasses ? 'glasses' : 'none');
  if (eyewear === 'glasses' || eyewear === 'shades') {
    [-0.23, 0.23].forEach((x) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.025, 8, 24), toon('#14112b')); r.position.set(x, eyeY, eyeZ + 0.1); face.add(r); });
    const br = new THREE.Mesh(cyl(0.02, 0.02, 0.1, 6), toon('#14112b')); br.rotation.z = Math.PI / 2; br.position.set(0, eyeY, eyeZ + 0.12); face.add(br);
    if (eyewear === 'shades') [-0.23, 0.23].forEach((x) => { const l = new THREE.Mesh(new THREE.CircleGeometry(0.185, 24), new THREE.MeshBasicMaterial({ color: 0x14112b })); l.position.set(x, eyeY, eyeZ + 0.11); face.add(l); const sh = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })); sh.position.set(x - 0.07, eyeY + 0.07, eyeZ + 0.115); face.add(sh); });
  }
  if (eyewear === 'monocle') {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 24), toon('#c9a227')); r.position.set(0.23, eyeY, eyeZ + 0.1); face.add(r);
    const ch2 = new THREE.Mesh(cyl(0.012, 0.012, 0.45, 6), toon('#c9a227')); ch2.position.set(0.4, eyeY - 0.26, eyeZ + 0.02); ch2.rotation.z = 0.35; face.add(ch2);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 20, Math.PI), toon('#14112b'));
  mouth.rotation.z = Math.PI; mouth.position.set(0, 1.18, fz - 0.01);
  face.add(mouth);
  const openMouth = new THREE.Mesh(sphere(0.12, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon('#7a1f35'));
  openMouth.scale.set(1.2, 0.9, 0.5); openMouth.rotation.x = Math.PI; openMouth.position.set(0, 1.2, fz - 0.06); openMouth.visible = false;
  face.add(openMouth);
  [-0.42, 0.42].forEach((x) => { const ch = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), new THREE.MeshBasicMaterial({ color: 0xff8fab, transparent: true, opacity: 0.6 })); ch.position.set(x, 1.24, fz - 0.07); ch.rotation.y = x * 0.9; face.add(ch); });
  squash.add(face);

  // what makes each kind
  const K = t.kind;
  const add = (o) => { squash.add(o); return o; };
  if (K === 'cat') [-1, 1].forEach((s) => { add(part(cone(0.2, 0.42, 4), col, { pos: [s * 0.4, B.top - 0.05, 0], rot: [0, Math.PI / 4, s * -0.35] })); add(part(cone(0.1, 0.24, 4), '#ff8fab', { pos: [s * 0.4, B.top - 0.06, 0.1], rot: [0, Math.PI / 4, s * -0.35], outline: 0 })); });
  if (K === 'bear') {
    [-1, 1].forEach((s) => add(part(sphere(0.21), col, { pos: [s * 0.48, B.top - 0.12, -0.05], scale: [1, 1, 0.6] })));
    add(part(sphere(0.25), '#fff8ec', { pos: [0, 1.2, fz - 0.06], scale: [1, 0.75, 0.55], outline: 0.03 }));
    add(part(sphere(0.07), '#14112b', { pos: [0, 1.27, fz + 0.06], scale: [1.3, 1, 1], outline: 0 }));
  }
  if (K === 'bunny') [-1, 1].forEach((s) => { add(part(capsule(0.12, 0.62), col, { pos: [s * 0.24, B.top + 0.32, 0], rot: [0, 0, s * -0.2] })); add(part(capsule(0.06, 0.48), '#ff8fab', { pos: [s * 0.24, B.top + 0.32, 0.08], rot: [0, 0, s * -0.2], outline: 0 })); });
  if (K === 'frog') [-1, 1].forEach((s) => add(part(sphere(0.25), col, { pos: [s * 0.23, 1.84, 0.26] })));
  if (K === 'robot') {
    add(part(cyl(0.025, 0.025, 0.36, 8), '#c8c3d8', { pos: [0, B.top + 0.16, 0], outline: 0.02 }));
    const bulb = add(part(sphere(0.1), '#ff5d73', { pos: [0, B.top + 0.38, 0], mat: new THREE.MeshToonMaterial({ color: 0xff5d73, gradientMap: GRAD, emissive: 0xff2040, emissiveIntensity: 0.6 }) }));
    bulb.userData.blink = true;
    [-1, 1].forEach((s) => add(part(cyl(0.09, 0.09, 0.08, 12), '#c8c3d8', { pos: [s * (B.width + 0.02), 1.4, 0], rot: [0, 0, Math.PI / 2] })));
  }
  if (K === 'alien') {
    [-1, 1].forEach((s) => { add(part(cyl(0.022, 0.022, 0.5, 6), '#14112b', { pos: [s * 0.22, B.top + 0.18, 0], rot: [0, 0, s * -0.45], outline: 0 })); add(part(sphere(0.1), '#3ddc97', { pos: [s * 0.34, B.top + 0.4, 0], mat: new THREE.MeshToonMaterial({ color: 0x3ddc97, gradientMap: GRAD, emissive: 0x1aa06a, emissiveIntensity: 0.5 }) })); });
    const e3 = new THREE.Group(); e3.add(part(sphere(0.1), '#ffffff', { outline: 0.025 })); const pp = new THREE.Mesh(sphere(0.05), toon('#14112b')); pp.position.z = 0.07; e3.add(pp); e3.position.set(0, 1.7, fz - 0.08); eyes.add(e3);
  }
  if (K === 'dino') {
    [[-0.12, 0.2], [0.1, 0.05], [0.28, -0.2]].forEach(([y, z], i) => add(part(cone(0.13, 0.3, 6), '#3ddc97', { pos: [0, B.top - 0.06 + y * 0.6, -0.1 - i * 0.22], rot: [-0.5 - i * 0.35, 0, 0] })));
    add(part(cone(0.22, 0.75, 12), col, { pos: [0.1, 0.75, -0.7], rot: [-1.9, 0.2, 0] }));
  }
  if (K === 'monster') {
    [-1, 1].forEach((s) => add(part(cone(0.12, 0.45, 12), '#fff8ec', { pos: [s * 0.36, B.top + 0.06, 0], rot: [0, 0, s * -0.5] })));
    [-0.06, 0.06].forEach((x) => add(part(cone(0.035, 0.09, 6), '#ffffff', { pos: [x * 1.6, 1.12, fz - 0.03], rot: [Math.PI, 0, 0], outline: 0.01 })));
  }
  if (K === 'penguin') {
    add(part(sphere(0.62), '#fff8ec', { pos: [0, 1.15, fz - 0.42], scale: [0.95, 1, 0.6], outline: 0 }));
    add(part(cone(0.09, 0.22, 10), '#ffb347', { pos: [0, 1.28, fz + 0.06], rot: [Math.PI / 2, 0, 0], outline: 0.02 }));
  }

  // clothes
  const cut = { tee: 1.03, footy: 1.03, hoodie: 1.03, tracksuit: 1.03, jumper: 1.03 }[t.top];
  if (cut) {
    add(clothPiece(B, -1, cut, t.topCol, 1.045, 0.62));
    if (t.top === 'jumper') { add(ringMesh(B, 0.8, '#ffffff', 0.07, 1.1)); const r = ringAt(B, 0.8); for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3; add(part(sphere(0.05), i % 2 ? '#3ddc97' : '#e63946', { pos: [Math.sin(a) * r.rx * 1.12, 0.8, Math.cos(a) * r.rz * 1.12], outline: 0 })); } }
    if (t.top === 'footy') { const r = ringAt(B, 0.8); add(part(new THREE.BoxGeometry(0.1, 0.42, 0.05), '#ffffff', { pos: [0, 0.78, r.rz * 1.05], outline: 0 })); }
    if (t.top === 'tracksuit') { const r = ringAt(B, 0.8); add(part(cyl(0.012, 0.012, 0.42, 6), '#d8d4e8', { pos: [0, 0.8, r.rz * 1.06], outline: 0 })); }
    if (t.top === 'hoodie') {
      // hood hangs down the back
      const hy = cut + 0.5;
      const r = ringAt(B, hy);
      const hood = part(new THREE.TorusGeometry(1, 0.16, 10, 30, Math.PI), t.topCol, { outline: 0.02, pos: [0, hy, -0.04], rot: [-Math.PI / 2 - 0.35, 0, 0] });
      hood.scale.set(r.rx * 1.02, r.rz * 1.05, 1); add(hood);
      [-0.12, 0.12].forEach((x) => add(part(cyl(0.015, 0.015, 0.26, 6), '#ffffff', { pos: [x, cut - 0.12, ringAt(B, cut - 0.12).rz * 1.06], outline: 0 })));
    }
  }
  // extras
  const accCol = t.accCol || t.hat;
  if (t.extra === 'scarf') {
    const y = 0.97;
    add(ringMesh(B, y, accCol, 0.085, 1.07));
    const r = ringAt(B, y);
    add(part(new THREE.BoxGeometry(0.2, 0.45, 0.07), accCol, { pos: [0.24, y - 0.22, r.rz * 1.02], rot: [0.15, 0, 0.12], outline: 0.02 }));
  }
  if (t.extra === 'bowtie') {
    const y = 0.97; const r = ringAt(B, y);
    const bt = new THREE.Group();
    [-1, 1].forEach((sd) => bt.add(part(cone(0.1, 0.18, 4), accCol, { pos: [sd * 0.09, 0, 0], rot: [0, 0, sd * Math.PI / 2], outline: 0.02 })));
    bt.add(part(sphere(0.05), accCol, { outline: 0.015 }));
    bt.position.set(0, y, r.rz * 1.03); add(bt);
  }
  if (t.extra === 'chain') {
    const y = 0.98; const ch3 = ringMesh(B, y, '#ffd23f', 0.035, 1.07); ch3.rotation.x = Math.PI / 2 - 0.35; add(ch3);
    const r = ringAt(B, 0.86);
    add(part(sphere(0.08), '#ffd23f', { pos: [0, 0.84, r.rz * 1.08], outline: 0.015 }));
  }
  if (t.extra === 'cape') {
    const r = ringAt(B, 1.1);
    const cape = part(new THREE.CylinderGeometry(r.rx * 1.05, r.rx * 1.35, 1.1, 24, 1, true, Math.PI / 2 + 0.25, Math.PI - 0.5), accCol, { outline: 0.02, pos: [0, 0.75, 0] });
    cape.scale.set(1, 1, (r.rz / r.rx) * 1.15);
    cape.children.forEach((m) => { if (m.material !== INK_MAT) m.material = toon(accCol, { side: THREE.DoubleSide }); });
    add(cape);
  }

  // hats
  const hatCol = t.hat;
  const top = B.top;
  const hatName = t.hatName || ['none', 'bobble', 'cap', 'crown', 'headphones', 'tophat', 'none'][t.acc] || 'none';
  if (hatName === 'party') { add(part(cone(0.3, 0.62, 24), hatCol, { pos: [0, top + 0.22, 0], outline: 0.025 })); add(part(sphere(0.09), '#ffffff', { pos: [0, top + 0.56, 0] })); [0.05, 0.25].forEach((y, i) => add(part(new THREE.TorusGeometry(0.25 - y * 0.8, 0.025, 6, 24), i ? '#ffd23f' : '#ffffff', { pos: [0, top + y, 0], rot: [Math.PI / 2, 0, 0], outline: 0 }))); }
  if (hatName === 'santa') {
    const sh = new THREE.Group();
    sh.add(part(cone(0.42, 0.75, 24), '#e63946', { pos: [0, 0.32, 0], rot: [0, 0, -0.35], outline: 0.025 }));
    sh.add(part(new THREE.TorusGeometry(0.44, 0.1, 10, 28), '#ffffff', { rot: [Math.PI / 2, 0, 0], outline: 0.02 }));
    sh.add(part(sphere(0.12), '#ffffff', { pos: [0.3, 0.62, 0] }));
    sh.position.set(0, top - 0.1, 0); add(sh);
  }
  if (hatName === 'bobble') { add(part(sphere(0.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), hatCol, { pos: [0, top - 0.12, 0], scale: [1, 0.85, 1] })); add(part(new THREE.TorusGeometry(0.47, 0.08, 10, 28), '#fff8ec', { pos: [0, top - 0.1, 0], rot: [Math.PI / 2, 0, 0] })); add(part(sphere(0.14), '#fff8ec', { pos: [0, top + 0.36, 0] })); }
  if (hatName === 'cap') { add(part(sphere(0.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), hatCol, { pos: [0, top - 0.12, 0], scale: [1, 0.7, 1] })); add(part(new THREE.BoxGeometry(0.5, 0.05, 0.4), hatCol, { pos: [0, top - 0.1, 0.5], outline: 0.025 })); }
  if (hatName === 'crown') { const cr = new THREE.Group(); cr.add(part(cyl(0.34, 0.34, 0.2, 20), '#ffd23f', { outline: 0.03 })); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; cr.add(part(cone(0.07, 0.2, 6), '#ffd23f', { pos: [Math.sin(a) * 0.3, 0.18, Math.cos(a) * 0.3], outline: 0.02 })); } cr.position.set(0, top + 0.02, 0); add(cr); }
  if (hatName === 'headphones') { add(part(new THREE.TorusGeometry(B.width + 0.02, 0.05, 8, 24, Math.PI), '#14112b', { pos: [0, 1.4, 0], outline: 0 })); [-1, 1].forEach((s) => add(part(cyl(0.17, 0.17, 0.14, 16), hatCol, { pos: [s * (B.width + 0.04), 1.4, 0], rot: [0, 0, Math.PI / 2] }))); }
  if (hatName === 'tophat') { add(part(cyl(0.3, 0.3, 0.5, 20), '#14112b', { pos: [0, top + 0.2, 0], outline: 0.02 })); add(part(cyl(0.48, 0.48, 0.05, 24), '#14112b', { pos: [0, top - 0.04, 0], outline: 0.02 })); add(part(cyl(0.305, 0.305, 0.09, 20), '#ff5d73', { pos: [0, top + 0.02, 0], outline: 0 })); }

  // ghost-free shadow blob for when shadows are off
  const label = labelSprite(p.name || '', col);
  label.position.set(0, 2.75 + (K === 'bunny' ? 0.35 : 0), 0);
  root.add(label);

  const ch = {
    root, bounce, squash, arms, legs, eyes, mouth, openMouth, label, id: p.id, brows, tear, face,
    key: `${p.id}|${t.kind}|${t.body}|${t.acc}|${p.colour}|${p.name}|${t.sig || ''}`,
    mood: 'idle', phase: Math.random() * 10, born: performance.now(), nextBlink: performance.now() + 1500 + Math.random() * 3000, spin: 0, spinV: 0,
    jumpAt: 0,
  };
  root.scale.setScalar(0.001);
  return ch;
}

function animateCharacter(ch, now, dt) {
  const t = now / 1000 + ch.phase;
  const age = (now - ch.born) / 1000;
  // pop in with a bounce
  const k = Math.min(1, age / 0.7);
  const s = k >= 1 ? 1 : 1 - Math.cos(k * Math.PI * 4.5) * (1 - k) ** 2.2;
  ch.root.scale.setScalar(Math.max(0.001, s * (ch.size || 1)));
  if (reduced) return;
  let y = 0; let sq = 1; let rotZ = 0;
  const armL = ch.arms[0]; const armR = ch.arms[1];
  if (ch.mood === 'dance') {
    y = Math.abs(Math.sin(t * 4)) * 0.18; sq = 1 + Math.sin(t * 8) * 0.04; rotZ = Math.sin(t * 4) * 0.12;
    armL.rotation.z = -0.15 - Math.max(0, Math.sin(t * 4)) * 1.6; armR.rotation.z = 0.15 + Math.max(0, -Math.sin(t * 4)) * 1.6;
  } else if (ch.mood === 'win') {
    const j = Math.abs(Math.sin(t * 3.2)); y = j * 0.7; sq = 1 + (j < 0.15 ? -0.12 : 0.05);
    armL.rotation.z = -2.6 + Math.sin(t * 9) * 0.25; armR.rotation.z = 2.6 - Math.sin(t * 9) * 0.25;
    ch.mouth.visible = false; ch.openMouth.visible = true;
  } else if (ch.mood === 'clap') {
    y = Math.abs(Math.sin(t * 2)) * 0.06;
    armL.rotation.z = -1.2 + Math.sin(t * 12) * 0.35; armR.rotation.z = 1.2 - Math.sin(t * 12) * 0.35;
  } else if (ch.mood === 'sad') {
    sq = 0.93 + Math.sin(t * 1.5) * 0.01; armL.rotation.z = 0.25; armR.rotation.z = -0.25;
  } else {
    y = Math.sin(t * 2.2) * 0.03; sq = 1 + Math.sin(t * 2.2) * 0.025;
    armL.rotation.z = -0.15 + Math.sin(t * 1.7) * 0.08; armR.rotation.z = 0.15 - Math.sin(t * 1.7 + 1) * 0.08;
    ch.mouth.visible = true; ch.openMouth.visible = false;
  }
  // a hop when tapped or when they just joined
  if (ch.jumpAt) {
    const jt = (now - ch.jumpAt) / 600;
    if (jt < 1) { y += Math.sin(jt * Math.PI) * 0.8; ch.flip = (1 - Math.cos(jt * Math.PI)) * Math.PI; } else { ch.jumpAt = 0; ch.flip = 0; }
  }
  ch.bounce.position.y = y;
  ch.squash.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
  ch.squash.rotation.z = rotZ;
  // blink
  if (now > ch.nextBlink) { ch.blinkUntil = now + 130; ch.nextBlink = now + 2200 + Math.random() * 3500; }
  const blink = ch.blinkUntil && now < ch.blinkUntil ? 0.1 : 1;
  ch.eyes.children.forEach((e) => { e.scale.y = blink; });
  // spin from dragging (phones)
  if (ch.spinV) { ch.spin += ch.spinV * dt; ch.spinV *= Math.pow(0.04, dt); if (Math.abs(ch.spinV) < 0.05) ch.spinV = 0; }
  ch.root.rotation.y = (ch.baseRotY || 0) + (ch.flip || 0) + (ch.allowSpin ? ch.spin + (ch.spinV ? 0 : Math.sin(t * 0.6) * 0.25) : 0);
  ch.root.traverse((o) => { if (o.userData.blink) o.visible = Math.sin(now / 300) > -0.3; });
}

// ------------------------------------------------------------------ the stage
class Stage3D {
  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'stage3d-host';
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.el.appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 2, 0.1, 100);
    this.scene.add(new THREE.HemisphereLight(0xfff4e0, 0x3a2a6a, 1.6));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(3, 8, 6); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0xff8fd0, 1.2); rim.position.set(-6, 4, -4); this.scene.add(rim);
    // floor: a glowing round stage
    const floor = new THREE.Mesh(new THREE.CircleGeometry(7, 64), new THREE.MeshToonMaterial({ color: 0x2a1f55, gradientMap: GRAD }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    this.scene.add(floor);
    const ring = new THREE.Mesh(new THREE.RingGeometry(6.6, 7, 64), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.55 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.01; this.scene.add(ring);
    this.spot = new THREE.Mesh(new THREE.CircleGeometry(1.6, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.08 }));
    this.spot.rotation.x = -Math.PI / 2; this.spot.position.y = 0.02; this.scene.add(this.spot);
    this.group = new THREE.Group(); this.scene.add(this.group);
    this.podium = null;
    this.chars = new Map();
    this.mode = 'lobby';
    this.confetti = null;
    this.running = false;
    this.last = performance.now();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.el);
    this.bindDrag();
    this.loop = this.loop.bind(this);
  }

  mount(placeholder) {
    if (this.el.parentNode !== placeholder) placeholder.appendChild(this.el);
    this.resize();
    if (!this.running) { this.running = true; this.last = performance.now(); requestAnimationFrame(this.loop); }
  }

  park() { this.running = false; if (this.el.parentNode) this.el.parentNode.removeChild(this.el); }

  resize() {
    const r = this.el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    this.renderer.setSize(r.width, r.height, false);
    this.camera.aspect = r.width / r.height;
    this.frame();
  }

  // players: [{id,name,colour,look,kind,connected}], opts: { mode: lobby|podium|solo, order }
  show(players, mode = 'lobby') {
    this.mode = mode;
    const keep = new Set();
    players.forEach((p) => {
      const ch0 = this.chars.get(p.id);
      const key = `${p.id}|${CW.traits(p).kind}|${CW.traits(p).body}|${CW.traits(p).acc}|${p.colour}|${p.name}|${CW.traits(p).sig || ""}`;
      if (ch0 && ch0.key === key) { keep.add(p.id); return; }
      if (ch0) this.group.remove(ch0.root);
      const ch = makeCharacter(p);
      if (ch0) { ch.born = performance.now() - 200; ch.jumpAt = performance.now(); }
      this.chars.set(p.id, ch);
      this.group.add(ch.root);
      keep.add(p.id);
    });
    for (const [id, ch] of this.chars) if (!keep.has(id)) { this.group.remove(ch.root); this.chars.delete(id); }
    this.layout(players);
  }

  layout(players) {
    const list = players.map((p) => this.chars.get(p.id)).filter(Boolean);
    if (this.podium) { this.scene.remove(this.podium); this.podium = null; }
    if (this.confetti && this.mode !== 'podium') { this.scene.remove(this.confetti.mesh); this.confetti = null; }
    if (this.mode === 'podium') {
      this.podium = new THREE.Group();
      const spots = [[0, 1.3, '#ffd23f', '1'], [-1.9, 0.9, '#c8c3d8', '2'], [1.9, 0.6, '#ff8a5c', '3']];
      spots.forEach(([x, h, c, n], i) => {
        if (!list[i]) return;
        const block = part(new RoundedBoxGeometry(1.7, h, 1.5, 3, 0.12), c, { pos: [x, h / 2, 0], outline: 0.04 });
        block.children[0].receiveShadow = true;
        this.podium.add(block);
        this.podium.add(numberPlate(n, x, h));
        const ch = list[i];
        ch.root.position.set(x, h, 0.05);
        ch.mood = i === 0 ? 'win' : 'clap';
        ch.size = i === 0 ? 1.15 : 1;
        ch.baseRotY = 0;
      });
      // everyone else claps from the floor either side of the podium
      list.slice(3).forEach((ch, j) => {
        const side = j % 2 ? 1 : -1;
        const step = Math.floor(j / 2);
        ch.root.position.set(side * (3.4 + step * 1.05), 0, 0.9 - step * 0.5);
        ch.mood = 'clap'; ch.size = 0.85; ch.baseRotY = -side * 0.35;
      });
      this.scene.add(this.podium);
      if (!this.confetti) { this.confetti = makeConfetti(); this.scene.add(this.confetti.mesh); }
    } else if (this.mode === 'solo') {
      list.forEach((ch) => { ch.root.position.set(0, 0, 0); ch.mood = 'idle'; ch.allowSpin = true; ch.size = 1; ch.baseRotY = 0; ch.label.visible = false; });
    } else {
      const n = list.length;
      const gap = n > 6 ? 1.35 : 1.6;
      list.forEach((ch, i) => {
        const x = (i - (n - 1) / 2) * gap;
        ch.root.position.set(x, 0, -Math.abs(x) * 0.22);
        ch.baseRotY = -x * 0.05;
        ch.mood = 'dance'; ch.size = 1;
      });
    }
    this.count = list.length;
    this.frame();
  }

  // Fit the camera to how many are on stage.
  frame() {
    const n = Math.max(1, this.count || 1);
    if (this.mode === 'solo') { this.camera.position.set(0, 1.5, 6.2); this.camTarget = new THREE.Vector3(0, 1.25, 0); }
    else if (this.mode === 'podium') { const wide = (this.count || 3) > 3 ? 1.5 : 0; this.camera.position.set(0, 3.4, 10.5 + wide * 1.6); this.camTarget = new THREE.Vector3(0, 1.7, 0); }
    else {
      const width = Math.max(4, n * (n > 6 ? 1.35 : 1.6) + 1.2);
      const dist = Math.max(5.8, (width / 2) / Math.tan((this.camera.fov * Math.PI / 360)) / Math.max(0.6, this.camera.aspect) + 0.4);
      this.camera.position.set(0, 2.2, dist); this.camTarget = new THREE.Vector3(0, 1.35, 0);
    }
    this.baseCam = this.camera.position.clone();
    this.camera.lookAt(this.camTarget);
    this.camera.updateProjectionMatrix();
  }

  celebrate(id) { const ch = id ? this.chars.get(id) : null; (ch ? [ch] : [...this.chars.values()]).forEach((c) => { c.jumpAt = performance.now(); }); }

  bindDrag() {
    let x0 = null; let t0 = 0; let moved = 0;
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', (e) => { x0 = e.clientX; t0 = performance.now(); moved = 0; dom.setPointerCapture(e.pointerId); });
    dom.addEventListener('pointermove', (e) => {
      if (x0 == null || this.mode !== 'solo') return;
      const dx = e.clientX - x0; x0 = e.clientX; moved += Math.abs(dx);
      this.chars.forEach((ch) => { ch.spin += dx * 0.012; ch.spinV = dx * 0.6; });
    });
    dom.addEventListener('pointerup', () => {
      if (moved < 6 && performance.now() - t0 < 400) { this.celebrate(); if (CW.buzz) CW.buzz(20); }
      x0 = null;
    });
  }

  loop(now) {
    if (!this.running) return;
    requestAnimationFrame(this.loop);
    if (document.hidden) return;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.chars.forEach((ch) => animateCharacter(ch, now, dt));
    if (this.confetti) this.confetti.update(dt);
    if (this.baseCam && !reduced) {
      const s = now / 1000;
      this.camera.position.x = this.baseCam.x + Math.sin(s * 0.25) * (this.mode === 'podium' ? 1.6 : 0.5);
      this.camera.position.y = this.baseCam.y + Math.sin(s * 0.33) * 0.15;
      this.camera.lookAt(this.camTarget);
    }
    this.spot.position.x = this.mode === 'podium' ? 0 : Math.sin(now / 1400) * 2.5;
    this.renderer.render(this.scene, this.camera);
  }
}

function numberPlate(n, x, h) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#14112b'; g.font = '900 100px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(n, 64, 70);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  m.position.set(x, h / 2, 0.77);
  return m;
}

function makeConfetti(n = 260) {
  const geo = new THREE.PlaneGeometry(0.09, 0.16);
  const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const mesh = new THREE.InstancedMesh(geo, mat, n);
  const cols = ['#ff5d73', '#ffd23f', '#3ddc97', '#4cc9f0', '#b388ff', '#fff8ec'].map((c) => new THREE.Color(c));
  const P = Array.from({ length: n }, (_, i) => ({ x: (Math.random() - 0.5) * 12, y: 3 + Math.random() * 7, z: (Math.random() - 0.5) * 5, r: Math.random() * 6, vr: (Math.random() - 0.5) * 8, vy: 0.8 + Math.random() * 1.2, sway: Math.random() * 6 }));
  P.forEach((_, i) => mesh.setColorAt(i, cols[i % cols.length]));
  const m4 = new THREE.Matrix4(); const q = new THREE.Quaternion(); const e = new THREE.Euler(); const v = new THREE.Vector3(); const one = new THREE.Vector3(1, 1, 1);
  let t = 0;
  return {
    mesh,
    update(dt) {
      t += dt;
      P.forEach((p, i) => {
        p.y -= p.vy * dt; p.r += p.vr * dt;
        if (p.y < -0.2) { p.y = 7 + Math.random() * 3; p.x = (Math.random() - 0.5) * 12; }
        e.set(p.r, p.r * 0.7, 0); q.setFromEuler(e);
        v.set(p.x + Math.sin(t + p.sway) * 0.3, p.y, p.z);
        m4.compose(v, q, one); mesh.setMatrixAt(i, m4);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

// ------------------------------------------------------------------ background
const BG = {
  party: { cols: ['#7b2ff7', '#ff5d73', '#3ddc97', '#4cc9f0', '#ffd23f', '#b388ff'], shapes: ['ico', 'torus', 'oct', 'sphere', 'box'] },
  pub: { cols: ['#ffb347', '#ffd23f', '#ff8a5c', '#ffe7a3', '#c9965f'], shapes: ['sphere', 'torus', 'cyl'] },
  road: { cols: ['#ffd23f', '#4cc9f0', '#ff5d73', '#fff8ec'], shapes: ['box', 'cyl', 'torus'] },
  spot: { cols: ['#b388ff', '#ff5d73', '#5b3fa8'], shapes: ['oct', 'ico'], dim: true },
  night: { cols: ['#fff3c4', '#b388ff', '#4cc9f0'], shapes: ['star', 'sphere'], stars: true },
  arena: { cols: ['#ff5d73', '#4cc9f0'], shapes: ['ico', 'oct', 'torus'] },
  paper: { cols: ['#ff8fab', '#ffd23f', '#3ddc97', '#4cc9f0'], shapes: ['torus', 'sphere', 'box'] },
  stage: { cols: ['#ffd23f', '#ffe7a3', '#ffb347'], shapes: ['star', 'coin'] },
  stadium: { cols: ['#ffffff'], shapes: ['ball'], extra: ['#3ddc97'] },
};
function bgGeo(kind) {
  switch (kind) {
    case 'ico': return new THREE.IcosahedronGeometry(0.6, 0);
    case 'oct': return new THREE.OctahedronGeometry(0.6, 0);
    case 'torus': return new THREE.TorusGeometry(0.45, 0.17, 12, 28);
    case 'box': return new RoundedBoxGeometry(0.8, 0.8, 0.8, 3, 0.15);
    case 'cyl': return new THREE.CylinderGeometry(0.3, 0.24, 0.9, 20);
    case 'coin': return new THREE.CylinderGeometry(0.45, 0.45, 0.1, 28);
    case 'star': {
      const s = new THREE.Shape();
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.25 : 0.6; const a = (i / 10) * Math.PI * 2 + Math.PI / 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }); g.center(); return g;
    }
    case 'ball': return new THREE.IcosahedronGeometry(0.55, 1);
    default: return new THREE.SphereGeometry(0.5, 24, 16);
  }
}
let ballTex = null;
function footballMat() {
  if (!ballTex) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#14112b';
    [[40, 30], [120, 64], [200, 30], [80, 110], [170, 108], [250, 90], [10, 90]].forEach(([x, y]) => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; g.lineTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18); } g.fill(); });
    ballTex = new THREE.CanvasTexture(c); ballTex.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshToonMaterial({ map: ballTex, gradientMap: GRAD, flatShading: true });
}

class Bg3D {
  constructor() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    const dom = this.renderer.domElement;
    dom.id = 'fx-3d';
    document.body.appendChild(dom);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    this.camera.position.set(0, 0, 14);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x302060, 1.5));
    const d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(4, 6, 8); this.scene.add(d);
    this.items = [];
    this.theme = null;
    this.pulseT = 0;
    this.last = 0;
    window.addEventListener('resize', () => this.resize());
    this.resize();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  resize() {
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
  }

  setTheme(name) {
    if (!BG[name]) name = 'party';
    if (name === this.theme) return;
    this.theme = name;
    const cfg = BG[name];
    this.items.forEach((it) => { it.leaving = performance.now(); });
    if (this.stars) { this.scene.remove(this.stars); this.stars = null; }
    if (cfg.stars) {
      const g = new THREE.BufferGeometry();
      const pts = new Float32Array(600 * 3);
      for (let i = 0; i < pts.length; i += 3) { pts[i] = (Math.random() - 0.5) * 60; pts[i + 1] = (Math.random() - 0.5) * 34; pts[i + 2] = -10 - Math.random() * 10; }
      g.setAttribute('position', new THREE.BufferAttribute(pts, 3));
      this.stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.8 }));
      this.scene.add(this.stars);
    }
    const n = cfg.dim ? 6 : 10; // kept sparse so the TV stays easy to read
    for (let i = 0; i < n; i++) {
      const shape = cfg.shapes[i % cfg.shapes.length];
      const mat = shape === 'ball' ? footballMat() : toon(cfg.cols[i % cfg.cols.length], { transparent: true, opacity: cfg.dim ? 0.45 : 0.7 });
      const m = new THREE.Mesh(bgGeo(shape), mat);
      // keep the middle clear for the screen's content: shapes live round the edges
      const side = i % 2 ? 1 : -1;
      const z = -2 - Math.random() * 10;
      // how wide the view is at that depth, so shapes stay in the outer fifth of the screen
      const halfW = Math.tan((this.camera.fov * Math.PI) / 360) * (this.camera.position.z - z) * this.camera.aspect;
      const x = side * halfW * (0.84 + Math.random() * 0.22);
      const y = (Math.random() - 0.5) * halfW / this.camera.aspect * 1.7;
      const s = 0.5 + Math.random() * 0.8;
      m.position.set(x, y, z);
      m.rotation.set(Math.random() * 6, Math.random() * 6, 0);
      this.scene.add(m);
      this.items.push({ m, base: new THREE.Vector3(x, y, z), s, spin: new THREE.Vector3((Math.random() - 0.5) * 0.25, (Math.random() - 0.5) * 0.35, 0), ph: Math.random() * 10, born: performance.now() });
    }
  }

  pulse() { this.pulseT = performance.now(); }

  loop(now) {
    requestAnimationFrame(this.loop);
    if (document.hidden || now - this.last < 32) return; // ~30fps is plenty for a background
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    const pulse = this.pulseT ? Math.max(0, 1 - (now - this.pulseT) / 700) : 0;
    this.items = this.items.filter((it) => {
      const t = now / 1000 + it.ph;
      let k = Math.min(1, (now - it.born) / 1200);
      if (it.leaving) { k = Math.max(0, 1 - (now - it.leaving) / 800); if (k === 0) { this.scene.remove(it.m); return false; } }
      const ease = k * k * (3 - 2 * k);
      it.m.scale.setScalar(it.s * ease * (1 + pulse * 0.15 * Math.sin(pulse * Math.PI)));
      it.m.position.set(it.base.x + Math.sin(t * 0.18) * 0.35, it.base.y + Math.sin(t * 0.25) * 0.45 + pulse * 0.25, it.base.z);
      if (!reduced) { it.m.rotation.x += it.spin.x * dt * (1 + pulse * 2); it.m.rotation.y += it.spin.y * dt * (1 + pulse * 2); }
      return true;
    });
    if (this.stars) this.stars.rotation.z += dt * 0.004;
    this.camera.position.x = Math.sin(now / 14000) * 0.4;
    this.camera.lookAt(0, 0, 0);
    this.renderer.render(this.scene, this.camera);
  }
}

// ------------------------------------------------------------------ still pictures of characters
// Crowds, scoreboards and the chase use lots of small characters, so instead of a live 3D scene each,
// render each character's moods once to a picture and reuse it.
function pose(ch, mood) {
  const [L, R] = ch.arms;
  ch.mouth.visible = true; ch.openMouth.visible = false;
  if (mood === 'happy') { L.rotation.z = -2.5; R.rotation.z = 2.5; ch.mouth.visible = false; ch.openMouth.visible = true; ch.eyes.children.forEach((e) => { e.scale.set(1.05, 0.45, 1); }); ch.bounce.position.y = 0.12; }
  else if (mood === 'sad') { L.rotation.z = 0.3; R.rotation.z = -0.3; ch.mouth.rotation.z = 0; ch.mouth.position.y = 1.08; ch.squash.scale.set(1.04, 0.92, 1.04); ch.eyes.children.forEach((e) => { e.scale.set(1, 0.7, 1); }); ch.tear.visible = true; ch.face.rotation.x = 0.12; }
  else if (mood === 'scared') { L.rotation.z = -2.2; R.rotation.z = 2.2; ch.eyes.children.forEach((e) => { e.scale.setScalar(1.3); e.children[1] && e.children[1].scale.setScalar(0.6); }); ch.mouth.visible = false; ch.openMouth.visible = true; ch.openMouth.scale.set(0.7, 1.1, 0.5); ch.squash.rotation.z = 0.06; }
  else if (mood === 'run') { L.rotation.z = -1.1; R.rotation.z = 0.4; ch.legs[0].rotation.x = 0.55; ch.legs[1].rotation.x = -0.55; ch.squash.rotation.z = -0.12; ch.eyes.children.forEach((e) => { e.children[1] && (e.children[1].position.x = 0.04); }); }
  else if (mood === 'stomp' || mood === 'gloat') { L.rotation.z = mood === 'gloat' ? -2.3 : -0.6; R.rotation.z = mood === 'gloat' ? 2.3 : 0.6; ch.mouth.visible = false; ch.openMouth.visible = true; }
  else if (mood === 'sulk') { L.rotation.z = 0.3; R.rotation.z = -0.3; ch.mouth.rotation.z = 0; ch.mouth.position.y = 1.08; ch.brows.children.forEach((b) => { b.rotation.z = b.userData.side * 0.35; }); }
  else { L.rotation.z = -0.2; R.rotation.z = 0.2; }
  ch.label.visible = false;
  ch.root.scale.setScalar(1);
}
let snap = null;
function snapper() {
  if (snap) return snap;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x3a2a6a, 1.7));
  const key = new THREE.DirectionalLight(0xffffff, 2.3); key.position.set(2.5, 6, 7); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff8fd0, 1.1); rim.position.set(-5, 3, -4); scene.add(rim);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  snap = { renderer, scene, camera, cache: new Map() };
  return snap;
}
function disposeTree(o) { o.traverse((n) => { if (n.geometry) n.geometry.dispose(); if (n.material && n.material.map) n.material.map.dispose(); }); }

function snapshot(p, mood = 'idle') {
  const t = CW.traits(p);
  const k = `${t.kind}|${t.body}|${t.acc}|${t.hat}|${p.colour}|${mood}|${t.sig || ''}`;
  const S = snapper();
  if (S.cache.has(k)) return S.cache.get(k);
  const W = 200; const H = 230;
  S.renderer.setSize(W, H, false);
  S.camera.aspect = W / H; S.camera.updateProjectionMatrix();
  const ch = makeCharacter(p);
  pose(ch, mood);
  S.scene.add(ch.root);
  const tall = t.kind === 'bunny' ? 0.45 : t.kind === 'alien' || t.kind === 'robot' ? 0.3 : 0.15;
  S.camera.position.set(0, 1.5 + tall / 2, 5.8 + tall * 1.8);
  S.camera.lookAt(0, 1.28 + tall / 2, 0);
  S.renderer.render(S.scene, S.camera);
  const url = S.renderer.domElement.toDataURL('image/png');
  S.scene.remove(ch.root);
  disposeTree(ch.root);
  S.cache.set(k, url);
  return url;
}

// The Final Chase chasers as a trio of 3D characters.
const CREW3D = {
  family: [{ c: '#3b1a4f', acc: 2, hat: '#5b5048' }, { c: '#561f5e', acc: 1, hat: '#ff8fab' }, { c: '#6e3a7a', acc: 6 }],
  mates: [{ c: '#173a52', acc: 2, hat: '#ff5d73' }, { c: '#1d4a3c', acc: 1, hat: '#ffd23f' }, { c: '#5a2a1e', acc: 1, hat: '#3ddc97' }],
  knowalls: [{ c: '#1b2a5c', acc: 5 }, { c: '#24456b', acc: 6 }, { c: '#3d2b6b', acc: 6 }],
};
function crewSnapshot(id = 'family', mood = 'stomp') {
  const S = snapper();
  const k = `crew|${id}|${mood}`;
  if (S.cache.has(k)) return S.cache.get(k);
  const W = 360; const H = 300;
  S.renderer.setSize(W, H, false);
  S.camera.aspect = W / H; S.camera.updateProjectionMatrix();
  const group = new THREE.Group();
  (CREW3D[id] || CREW3D.family).forEach((m, i) => {
    const ch = makeCharacter({ id: `crew${i}`, name: '', colour: m.c, kind: 'blob' }, { traits: { kind: 'blob', body: [1, 0, 3][i], acc: m.acc, hat: m.hat || '#14112b', glasses: m.acc === 6 }, brows: true, eyeCol: '#ffd23f' });
    pose(ch, mood);
    ch.root.scale.setScalar([1.35, 1.12, 0.92][i]);
    ch.root.position.set([-1.45, 0.05, 1.4][i], 0, [0, 0.4, 0.8][i]);
    ch.root.rotation.y = [0.25, 0, -0.25][i];
    group.add(ch.root);
  });
  S.scene.add(group);
  S.camera.position.set(0, 2.2, 10.5); S.camera.lookAt(0, 1.5, 0);
  S.renderer.render(S.scene, S.camera);
  const url = S.renderer.domElement.toDataURL('image/png');
  S.scene.remove(group);
  disposeTree(group);
  S.cache.set(k, url);
  return url;
}

// ------------------------------------------------------------------ hook up
let stage = null;
let bg = null;
CW.three = {
  enabled: enabled(),
  stage() { if (!this.enabled) return null; if (!stage) stage = new Stage3D(); return stage; },
  bg() { if (!this.enabled) return null; if (!bg) bg = new Bg3D(); return bg; },
  snapshot: (p, mood) => snapshot(p, mood),
  crew: (id, mood) => crewSnapshot(id, mood),
  ready: true,
};
window.dispatchEvent(new Event('cw3d-ready'));
