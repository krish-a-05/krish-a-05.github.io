/* The office, drawn with three.js. Units are metres. Facts live in stations.js. History: future-plans/2026-12-12-webgl-room.md */
import * as THREE from 'three';
import { GLTFLoader } from './lib/three/loaders/GLTFLoader.js';
import { RoomEnvironment } from './lib/three/environments/RoomEnvironment.js';
import { STATIONS, PHOTOS, PICS } from './stations.js';

const $ = id => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (still) document.documentElement.dataset.motion = 'still';
const ROOM = { w: 3.4, d: 2.9, h: 2.4 };
const BACK = -ROOM.d / 2, LEFT = -ROOM.w / 2, WALL = 0.12;

/* ================= renderer. No WebGL is not an error: the station list and files still work ================= */
let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ canvas: $('room'), antialias: true });
} catch (e) {
  document.documentElement.dataset.flat = '';
  $('status').textContent = 'This browser cannot draw the 3D room. Step in for the list of files, or read it as text.';
}

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 40);
let pending = false;
function invalidate() {
  if (renderer && !pending) { pending = true; requestAnimationFrame(frame); }
}

/* ================= loading ================= */
const manager = new THREE.LoadingManager();
manager.onProgress = (url, n, total) => { if (renderer) $('status').textContent = `Loading the room, ${n} of ${total}`; };
manager.onLoad = () => { if (renderer) $('status').textContent = ''; shadows(); };
const textures = new THREE.TextureLoader(manager);

function tiled(url, metres, wide, high, colour) {
  const t = textures.load(url, invalidate);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(wide / metres, high / metres);
  t.anisotropy = 8;
  if (colour) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function drawn(w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/* ================= geometry helpers ================= */
/* a box with softened edges, centred on its own middle */
function softBox(w, h, d, r = 0.006) {
  const x = w / 2 - r, y = h / 2 - r, s = new THREE.Shape();
  s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelSize: r, bevelThickness: r, bevelSegments: 3 });
  return g.translate(0, 0, -d / 2 + r);
}
function add(parent, geo, mat, x, y, z, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = shadow;
  parent.add(m); return m;
}

/* ================= room shell ================= */
const oak = u => tiled('models/oak-floor/' + u + '.jpg', 2, ROOM.w, ROOM.d, u === 'color');
const floor = add(scene, new THREE.PlaneGeometry(ROOM.w, ROOM.d),
  new THREE.MeshStandardMaterial({ map: oak('color'), normalMap: oak('normal'), roughnessMap: oak('rough') }), 0, 0, 0);
floor.rotation.x = -Math.PI / 2; floor.castShadow = false;

const WIN = { x: -1.04, y: 1.85, w: 0.92, h: 0.84 };
/* ExtrudeGeometry maps a wall in metres, so one tile here is simply 1 / its size */
const plaster = u => tiled('models/plaster-wall/' + u + '.jpg', 1.6, 1, 1);
const wallMat = new THREE.MeshStandardMaterial({ color: 0xeee8dc, normalMap: plaster('normal'), roughness: 0.94 });
wallMat.normalScale.set(0.7, 0.7);

function wall(len, hole) {
  const s = new THREE.Shape();
  s.moveTo(-len / 2, 0); s.lineTo(len / 2, 0); s.lineTo(len / 2, ROOM.h); s.lineTo(-len / 2, ROOM.h); s.closePath();
  if (hole) {
    const p = new THREE.Path(), l = hole.x - hole.w / 2, r = hole.x + hole.w / 2, b = hole.y - hole.h / 2, t = hole.y + hole.h / 2;
    p.moveTo(l, b); p.lineTo(l, t); p.lineTo(r, t); p.lineTo(r, b); p.closePath(); s.holes.push(p);
  }
  return new THREE.ExtrudeGeometry(s, { depth: WALL, bevelEnabled: false });
}
add(scene, wall(ROOM.w + 0.0, WIN), wallMat, 0, 0, BACK - WALL);
const left = add(scene, wall(ROOM.d + WALL), wallMat, LEFT, 0, -WALL / 2);
left.rotation.y = -Math.PI / 2;

/* unseen ceiling: the room is open to the camera, but the sun must only come in by the window */
/* its back edge stops at the back wall, or it would shade the window too */
const lid = add(scene, new THREE.PlaneGeometry(7, 6.4), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }), LEFT - 0.2 + 3.5, ROOM.h + 0.01, BACK - WALL + 3.2);
lid.rotation.x = -Math.PI / 2; lid.receiveShadow = false;

const trim = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.5 });
add(scene, softBox(ROOM.w, 0.1, 0.016, 0.004), trim, 0, 0.05, BACK + 0.008);
add(scene, softBox(0.016, 0.1, ROOM.d, 0.004), trim, LEFT + 0.008, 0.05, 0);

/* window: casing, one mullion each way, a sill, and the view beyond */
{
  const g = new THREE.Group(); g.position.set(WIN.x, WIN.y, BACK); scene.add(g);
  const t = 0.05;
  add(g, softBox(WIN.w + 2 * t, t, 0.05), trim, 0, WIN.h / 2 + t / 2, 0);
  add(g, softBox(WIN.w + 0.2, 0.035, 0.16), trim, 0, -WIN.h / 2 - 0.0175, 0.03);
  for (const sx of [-1, 1]) add(g, softBox(t, WIN.h, 0.05), trim, sx * (WIN.w / 2 + t / 2), 0, 0);
  add(g, softBox(0.035, WIN.h, 0.035), trim, 0, 0, -0.06);
  add(g, softBox(WIN.w, 0.03, 0.035), trim, 0, 0.1, -0.06);
}
const sky = {};
for (const [name, c] of Object.entries({
  light: ['#8fbbe0', '#cfe3ef', '#efe8d8', '#93ab90', '#789478'],
  dark: ['#0c1526', '#1d2c48', '#33415f', '#16211f', '#0f1817'] })) {
  sky[name] = drawn(1024, 640, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h * 0.75);
    g.addColorStop(0, c[0]); g.addColorStop(0.6, c[1]); g.addColorStop(1, c[2]);
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    [[0.62, 40, 0.004, 0.4, c[3]], [0.74, 28, 0.007, 2.1, c[4]]].forEach(([y, amp, f, ph, col]) => {
      x.fillStyle = col; x.beginPath(); x.moveTo(0, h);
      for (let i = 0; i <= w; i += 8) x.lineTo(i, h * y + Math.sin(i * f + ph) * amp + Math.sin(i * f * 2.7) * amp * 0.3);
      x.lineTo(w, h); x.fill();
    });
  });
}
const view = add(scene, new THREE.PlaneGeometry(1.5, 1.06), new THREE.MeshBasicMaterial({ toneMapped: false }), WIN.x + 0.05, 1.83, BACK - WALL - 0.06, false);

/* ================= materials and furniture, built in code or loaded from models/ ================= */
const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const walnutMap = drawn(1024, 256, (x, w, h) => {
  const r = seeded(7);
  x.fillStyle = '#6a4730'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) {
    const y = r() * h, a = 1 + r() * 5, ph = r() * 6;
    x.strokeStyle = `rgba(${r() < 0.6 ? '40,22,12' : '158,112,78'},${0.05 + r() * 0.14})`;
    x.lineWidth = 0.5 + r() * 1.8; x.beginPath();
    for (let i2 = 0; i2 <= w; i2 += 16) x.lineTo(i2, y + Math.sin(i2 * 2 * Math.PI / w + ph) * a);
    x.stroke();
  }
});
walnutMap.wrapS = walnutMap.wrapT = THREE.RepeatWrapping; walnutMap.repeat.set(0.8, 2.4);
const walnut = new THREE.MeshStandardMaterial({ map: walnutMap, roughness: 0.48 });
const black = new THREE.MeshStandardMaterial({ color: 0x17191b, roughness: 0.42, metalness: 0.2 });
const steel = new THREE.MeshStandardMaterial({ color: 0xb9bdc0, roughness: 0.28, metalness: 0.95 });
const enamel = new THREE.MeshStandardMaterial({ color: 0xc3c7c2, roughness: 0.5, metalness: 0.15 });

const loader = new GLTFLoader(manager);
/* use(scene) puts a loaded model in place. If the file is missing, a plain block of [w,h,d] at the same spot stands in.
   mid is the model's middle, measured from its own origin: most stand on it, wall pieces are centred on it */
function model(file, parent, [w, h, d], at, use, mid = [0, h / 2, 0]) {
  loader.load('models/' + file, gltf => {
    const m = gltf.scene;
    m.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.material.map) o.material.map.anisotropy = 8; } });
    m.position.set(...at); m.name = file; use(m); parent.add(m); shadows();
  }, undefined, () => { add(parent, softBox(w, h, d, 0.01), enamel, at[0] + mid[0], at[1] + mid[1], at[2] + mid[2]).name = file; shadows(); });
}

/* no logos in the room: cover a maker's mark with clean texture from dx,dy away. Numbers are fractions of the image */
function unbrand(m, slot, x, y, w, h, dx, dy) {
  m.traverse(o => {
    const t = o.isMesh && o.material[slot]; if (!t || t.isCanvasTexture) return;
    const c = document.createElement('canvas'), W = c.width = t.image.width, H = c.height = t.image.height, k = c.getContext('2d');
    k.drawImage(t.image, 0, 0);
    k.drawImage(t.image, (x + dx) * W, (y + dy) * H, w * W, h * H, x * W, y * H, w * W, h * H);
    const n = new THREE.CanvasTexture(c); n.flipY = t.flipY; n.colorSpace = t.colorSpace; n.anisotropy = t.anisotropy; n.wrapS = t.wrapS; n.wrapT = t.wrapT;
    o.material[slot] = n;
  });
}

/* a title drawn to fit its plane: lines are scaled to the widest one */
const UI = 'system-ui,-apple-system,"Segoe UI",sans-serif';
function sign(parent, w, h, lines, o, x, y, z) {
  const k = Math.min(1700, 1500 / Math.max(w, h));
  const map = drawn(Math.round(w * k), Math.round(h * k), (c, W, H) => {
    c.fillStyle = o.bg; c.fillRect(0, 0, W, H);
    if (o.paint) o.paint(c, W, H);
    const weight = o.weight || 600, font = o.font || UI, lead = 1.16;
    c.font = `${weight} 100px ${font}`;
    const widest = Math.max(...lines.map(l => c.measureText(l).width));
    const size = Math.min(W * (o.fill || 0.8) / widest * 100, H * (o.tall || 0.66) / (lines.length * lead));
    c.font = `${weight} ${size}px ${font}`; c.fillStyle = o.ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    lines.forEach((l, i) => c.fillText(l, W / 2, H * (o.mid || 0.5) + (i - (lines.length - 1) / 2) * size * lead));
  });
  const mat = o.lit ? new THREE.MeshBasicMaterial({ map, toneMapped: false }) : new THREE.MeshStandardMaterial({ map, roughness: o.rough || 0.8 });
  const m = add(parent, new THREE.PlaneGeometry(w, h), mat, x, y, z, false); m.receiveShadow = true;
  return m;
}

/* every station: a group to click, a title plane to face, and an outline for hover and focus */
const props = {}, glow = new THREE.MeshBasicMaterial({ color: 0x4f9a8c, toneMapped: false });
function station(id, group, plane, w, h, at = [0, 0, 0], parent = group, swing = 0) {   /* swing: look from the side, when straight on is blocked */
  const outline = add(parent, softBox(w + 0.036, h + 0.036, 0.008, 0.003), glow, ...at, false);
  outline.visible = false; group.userData.id = id;
  props[id] = { group, plane, w, h, outline, swing };
}
function group(x, y, z, turn = 0, parent = scene) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = turn; parent.add(g); return g;
}
const WEST = Math.PI / 2;                            /* turn for anything that hangs on, or faces out from, the left wall */

/* ---- large furniture ---- */
const DESK = { x: -0.1, z: BACK + 0.49, h: 0.788 }, CRED = { x: LEFT + 0.29, z: 0.2, h: 0.68 };
model('desk/desk.glb', scene, [2, 0.788, 0.92], [DESK.x, 0, DESK.z], () => {});
model('credenza/credenza.glb', scene, [0.52, 0.68, 2.44], [CRED.x, 0, CRED.z], m => { m.rotation.y = WEST; });
const CHAIR = { x: 0.62, z: -0.02, turn: -0.6 + Math.PI };
model('office-chair/chair.glb', scene, [0.5, 0.46, 0.5], [CHAIR.x, 0, CHAIR.z], m => { m.rotation.y = CHAIR.turn; });
{
  const rug = add(scene, new THREE.PlaneGeometry(2.1, 1.5), new THREE.MeshStandardMaterial({ roughness: 1, map: drawn(1024, 732, (x, w, h) => {
    const r = seeded(11);
    x.fillStyle = '#8d8f86'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#d9d4c6'; x.lineWidth = 7; x.strokeRect(38, 38, w - 76, h - 76);
    x.lineWidth = 2; x.strokeRect(56, 56, w - 112, h - 112);
    for (let y = 0; y < h; y += 3) for (let i = 0; i < w; i += 3) { x.fillStyle = `rgba(${r() < 0.5 ? '30,32,28' : '240,236,224'},${r() * 0.16})`; x.fillRect(i, y, 3, 2); }
  }) }), 0.22, 0.006, 0.42, false);
  rug.rotation.x = -Math.PI / 2; rug.receiveShadow = true;
}

/* ---- on the desk ---- */
const onDesk = (x, z, turn) => group(DESK.x + x, DESK.h, DESK.z + z, turn);
let bulb = null;
model('lamp/lamp.glb', scene, [0.12, 0.5, 0.12], [DESK.x - 0.97, DESK.h + 0.06, DESK.z + 0.04], m => {
  m.scale.setScalar(0.72); m.rotation.y = -0.35;
  m.traverse(o => { if (o.isMesh && o.material.name.endsWith('_light')) bulb = o.material; }); glowLamp();
});
{
  const W = 0.72, H = 0.42, g = onDesk(-0.4, -0.14, 0.12), s = group(0, 0.35, 0, 0, g);
  add(s, softBox(W, H, 0.022), black, 0, 0, 0);
  add(s, softBox(0.05, 0.26, 0.02), black, 0, -0.21, -0.024);
  add(s, softBox(0.24, 0.012, 0.18, 0.004), black, 0, -0.344, -0.01);
  const p = sign(s, W - 0.024, H - 0.03, ['Software I', 'build and run'], { lit: true, ink: '#eef4f5', bg: '#15222a', fill: 0.78,
    paint: (x, w, h) => { const b = x.createLinearGradient(0, 0, w, h); b.addColorStop(0, '#1f313a'); b.addColorStop(1, '#0c1318'); x.fillStyle = b; x.fillRect(0, 0, w, h); } }, 0, 0.004, 0.0115);
  add(g, softBox(0.44, 0.018, 0.14, 0.005), black, 0, 0.009, 0.3);
  add(g, softBox(0.06, 0.024, 0.1, 0.01), black, 0.31, 0.012, 0.3);
  station('builds', g, p, W, H, [0, 0, -0.008], s);
}
{
  const W = 0.38, H = 0.25, g = onDesk(0.2, 0.08, 0.16), metal = new THREE.MeshStandardMaterial({ color: 0x9a9ea0, roughness: 0.38, metalness: 0.7 });
  add(g, softBox(W, 0.014, 0.26, 0.005), metal, 0, 0.008, 0);
  add(g, softBox(W - 0.05, 0.002, 0.1, 0.0008), black, 0, 0.0155, -0.045);
  add(g, softBox(0.11, 0.002, 0.07, 0.0008), steel, 0, 0.0152, 0.07);
  const lid = group(0, 0.014, -0.128, 0, g); lid.rotation.x = -0.24;
  add(lid, softBox(W, H, 0.008, 0.003), metal, 0, H / 2, 0);
  const p = sign(lid, W - 0.014, H - 0.014, ['Rolodesk'], { lit: true, ink: '#16262a', bg: '#dfe7e4', fill: 0.78 }, 0, H / 2, 0.0046);
  station('rolodesk', g, p, W, H, [0, H / 2, -0.003], lid);
}
{
  const W = 0.33, H = 0.39, g = onDesk(0.64, -0.06, 0.3), t = group(0, 0.02, 0, 0, g); t.rotation.x = -0.3;
  add(g, softBox(0.2, 0.012, 0.2, 0.004), black, 0, 0.006, -0.03);
  add(t, softBox(0.16, 0.26, 0.006, 0.002), black, 0, 0.13, -0.03);
  add(t, softBox(0.2, 0.008, 0.06, 0.002), black, 0, -0.002, 0);
  model('binder/binder.glb', t, [W, H, 0.04], [-0.145, 0.197, -0.02], m => { m.rotation.x = Math.PI / 2; m.scale.setScalar(1.95); m.children[0].position.x = 0;   /* the file keeps it beside an open copy */
    for (const slot of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap']) unbrand(m, slot, 0.175, 0.262, 0.1, 0.095, 0, -0.1);
  }, [0.145, 0, 0]);
  const p = sign(t, 0.262, 0.262, ['Bone', 'density', 'analysis'], { ink: '#1d2326', bg: '#f3efe4', fill: 0.88, tall: 0.86 }, 0.012, 0.2, 0.0262);
  station('dexa', g, p, W, H, [0, 0.197, -0.026], t);
}
{
  const mug = onDesk(-0.02, 0.32), glaze = new THREE.MeshStandardMaterial({ color: 0x3f5755, roughness: 0.3, side: THREE.DoubleSide });
  add(mug, new THREE.LatheGeometry([[0, 0], [0.036, 0], [0.04, 0.006], [0.04, 0.094], [0.037, 0.096], [0.036, 0.09], [0.036, 0.01], [0, 0.01]].map(p => new THREE.Vector2(...p)), 40), glaze, 0, 0, 0);
  add(mug, new THREE.TorusGeometry(0.026, 0.006, 10, 24), glaze, 0.045, 0.05, 0);
  const tea = add(mug, new THREE.CircleGeometry(0.036, 32), new THREE.MeshStandardMaterial({ color: 0x2a1609, roughness: 0.15 }), 0, 0.08, 0, false); tea.rotation.x = -Math.PI / 2;
}

/* ---- left wall, from the back corner forward ---- */
const onLeft = (y, z) => group(LEFT, y, z, WEST);
{
  const W = 1.04, H = 0.74, g = onLeft(1.75, -0.86);
  add(g, softBox(W, H, 0.022, 0.006), steel, 0, 0, 0.014);
  const p = sign(g, W - 0.04, H - 0.04, ['How I work', 'with AI'], { ink: '#234a6b', bg: '#fafaf7', rough: 0.25, weight: 500, font: '"Marker Felt","Segoe Print","Bradley Hand",cursive', fill: 0.74 }, 0, 0, 0.0265);
  add(g, softBox(0.5, 0.014, 0.05, 0.004), steel, 0, -H / 2 + 0.005, 0.045);
  [['#234a6b', -0.13], ['#8a3b2e', 0.03]].forEach(([c, x]) => { const m = add(g, new THREE.CylinderGeometry(0.008, 0.008, 0.12, 16), new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 }), x, -H / 2 + 0.02, 0.05); m.rotation.z = Math.PI / 2; });
  station('method', g, p, W, H, [0, 0, 0.008]);
}
{
  const W = 0.82, H = 0.66, g = onLeft(1.75, 0.16);
  add(g, softBox(W, H, 0.026, 0.006), walnut, 0, 0, 0.015);
  const cork = sign(g, W - 0.05, H - 0.05, [''], { ink: '#000', bg: '#b98d5c', rough: 1, paint: (x, w, h) => { const r = seeded(5); for (let i = 0; i < 26000; i++) { x.fillStyle = `rgba(${['92,60,32', '214,172,122', '60,38,20'][r() * 3 | 0]},${0.12 + r() * 0.3})`; x.fillRect(r() * w, r() * h, 1 + r() * 5, 1 + r() * 4); } } }, 0, 0, 0.0285);
  const note = group(0, 0.01, 0.031, 0, g); note.rotation.z = 0.02;
  const p = sign(note, 0.58, 0.36, ['Graded', 'coursework'], { ink: '#1d2326', bg: '#f7f3e8', fill: 0.82, tall: 0.74 }, 0, 0, 0);
  for (const [x, y, c] of [[-0.26, 0.15, 0x9c3f31], [0.26, 0.15, 0x9c3f31]]) add(note, new THREE.SphereGeometry(0.011, 16, 12), new THREE.MeshStandardMaterial({ color: c, roughness: 0.3 }), x, y, 0.008);
  for (const [x, y, w, h, t, c] of [[-0.3, -0.23, 0.12, 0.09, 0.1, '#dfe7e4'], [0.29, 0.24, 0.13, 0.06, -0.06, '#e9d9a8'], [0.22, -0.24, 0.16, 0.08, -0.05, '#e9d9a8']]) { const s = sign(g, w, h, [''], { ink: '#000', bg: c }, x, y, 0.03); s.rotation.z = t; }
  station('coursework', g, p, W, H, [0, 0, 0.008]);
}

/* ---- framed pieces: one frame mesh, portrait as made or turned on its side ---- */
function framed(id, g, wide, lines, o, size) {
  const w = (wide ? 0.841 : 0.594) * size, h = (wide ? 0.594 : 0.841) * size;
  model('frame/frame.glb', g, [w, h, 0.016], [0, 0, 0.002], m => { m.scale.setScalar(size); if (wide) m.rotation.z = Math.PI / 2; }, [0, 0, 0]);
  const p = sign(g, w - 0.07 * size, h - 0.07 * size, lines, o, 0, 0, 0.0125);
  station(id, g, p, w, h, [0, 0, 0.005]);
}
const PAPER = { ink: '#1d2326', bg: '#f6f2e7', font: 'ui-serif,Georgia,serif', weight: 500, fill: 0.74 };
const rules = (x, w, h) => { x.strokeStyle = '#79685b'; x.lineWidth = h * 0.006; x.strokeRect(w * 0.045, h * 0.065, w * 0.91, h * 0.87); };
framed('certifications', onLeft(1.75, 1.01), true, ['Certifications'], { ...PAPER, fill: 0.8, paint: rules }, 0.92);
framed('education', group(1.2, 1.72, BACK), true, ['Education'], { ...PAPER, paint: rules }, 0.94);
framed('skills', group(0.36, 1.76, BACK), false, ['Skills,', 'kept', 'honest'], { ink: '#f2efe6', bg: '#3f5755', fill: 0.74, mid: 0.44,
  paint: (x, w, h) => { ['#f2efe6', 'rgba(242,239,230,.6)', 'rgba(242,239,230,.28)'].forEach((c, i) => { x.fillStyle = c; x.fillRect(w * 0.13, h * (0.8 + i * 0.045), w * (0.74 - i * 0.2), h * 0.018); }); } }, 1);

model('clock/clock.glb', scene, [0.32, 0.32, 0.04], [-0.24, 1.98, BACK], m => unbrand(m, 'map', 0.235, 0.588, 0.075, 0.062, 0, 0.18), [0, 0, 0.02]);

/* ---- on the credenza ---- */
const onCred = z => group(CRED.x + 0.03, CRED.h, z, WEST);
{
  const W = 0.62, H = 0.17, g = onCred(0.2);
  add(g, softBox(W, H, 0.24), walnut, 0, H / 2, 0);
  const p = sign(g, W - 0.05, H - 0.04, ['Engineering design'], { ink: '#1d2326', bg: '#d9dbd6', fill: 0.88, rough: 0.4 }, 0, H / 2, 0.1215);
  /* the marble sorter: a hopper, a sloped track and two bins */
  const part = new THREE.MeshStandardMaterial({ color: 0xd8d4c8, roughness: 0.6 }), track = group(0.02, H + 0.17, 0, 0, g); track.rotation.z = -0.28;
  add(track, softBox(0.38, 0.008, 0.07, 0.003), part, 0, 0, 0);
  for (const z of [-0.035, 0.035]) add(track, softBox(0.38, 0.03, 0.006, 0.002), part, 0, 0.012, z);
  for (const [x, h] of [[-0.14, 0.2], [0.15, 0.12]]) for (const z of [-0.05, 0.05]) add(g, softBox(0.012, h, 0.012, 0.003), steel, x, H + h / 2, z);
  add(g, new THREE.CylinderGeometry(0.07, 0.026, 0.1, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x3f5755, roughness: 0.5, side: THREE.DoubleSide }), -0.14, H + 0.268, 0);
  for (const z of [-0.04, 0.04]) { const b = group(0.25, H, z, 0, g); add(b, softBox(0.08, 0.006, 0.07, 0.002), part, 0, 0.003, 0); for (const s of [-1, 1]) { add(b, softBox(0.006, 0.05, 0.07, 0.002), part, s * 0.037, 0.028, 0); add(b, softBox(0.08, 0.05, 0.006, 0.002), part, 0, 0.028, s * 0.032); } }
  const ball = new THREE.SphereGeometry(0.0125, 20, 14), red = new THREE.MeshStandardMaterial({ color: 0x9c3f31, roughness: 0.15 }), blue = new THREE.MeshStandardMaterial({ color: 0x2f5d84, roughness: 0.15 });
  [[-0.1, red], [0, blue], [0.11, red]].forEach(([x, m]) => add(track, ball, m, x, 0.017, 0));
  [[0.24, -0.045, red], [0.262, -0.03, red], [0.24, 0.045, blue], [0.263, 0.035, blue]].forEach(([x, z, m]) => add(g, ball, m, x, H + 0.019, z));
  [[-0.15, 0.01, red], [-0.13, -0.015, blue], [-0.128, 0.02, red], [-0.16, -0.02, blue]].forEach(([x, z, m]) => add(g, ball, m, x, H + 0.293, z));
  station('engineering', g, p, W, H, [0, H / 2, 0.112], g, -0.5);   /* the chair stands straight in front */
}
{
  const W = 0.52, H = 0.36, g = onCred(0.98), t = group(0, 0.012, 0, 0, g); t.rotation.x = -0.2;
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9a86a, roughness: 0.35, metalness: 0.6 });
  add(t, softBox(W, H, 0.022, 0.006), walnut, 0, H / 2, 0);
  add(t, softBox(W - 0.06, H - 0.06, 0.004, 0.001), brass, 0, H / 2, 0.012);
  const p = sign(t, W - 0.08, H - 0.08, ['Service and', 'leadership'], { ...PAPER, ink: '#2a1d10', bg: '#dcc08a', fill: 0.84, rough: 0.5 }, 0, H / 2, 0.0146);
  add(g, softBox(0.3, 0.012, 0.16, 0.004), walnut, 0, 0.006, -0.03);
  add(g, softBox(0.02, 0.2, 0.012, 0.003), walnut, 0, 0.1, -0.1).rotation.x = 0.28;
  station('leadership', g, p, W, H, [0, H / 2, -0.004], t);
}
model('plant/plant.glb', scene, [0.17, 0.27, 0.17], [CRED.x, CRED.h, -0.42], () => {});

/* ---- filing cabinet, right of the desk ---- */
{
  const W = 0.5, H = 1.04, D = 0.58, g = group(1.27, 0, BACK + D / 2 + 0.02);
  add(g, softBox(W, H - 0.04, D), enamel, 0, H / 2 + 0.02, 0);
  add(g, softBox(W - 0.04, 0.04, D - 0.04, 0.004), black, 0, 0.02, 0);
  [0.21, 0.54, 0.87].forEach((y, i) => {
    add(g, softBox(W - 0.03, 0.31, 0.02, 0.005), enamel, 0, y, D / 2 + 0.006);
    if (i !== 1) { add(g, softBox(0.14, 0.014, 0.022, 0.005), steel, 0, y + 0.02, D / 2 + 0.034); add(g, softBox(0.1, 0.045, 0.003, 0.001), trim, 0, y + 0.09, D / 2 + 0.018); }
  });
  add(g, softBox(0.44, 0.21, 0.006, 0.002), steel, 0, 0.545, D / 2 + 0.018);
  const p = sign(g, 0.42, 0.19, ['NHIS', 'coverage study'], { ink: '#1d2326', bg: '#f6f2e7', fill: 0.86, tall: 0.8 }, 0, 0.545, D / 2 + 0.0218);
  station('nhis', g, p, W - 0.03, 0.31, [0, 0.54, D / 2 + 0.004]);

  const w = 0.46, h = 0.27, c = group(1.27, H, BACK + 0.36, 0.12), t = group(0, 0.004, 0, 0, c); t.rotation.x = -0.14;
  add(t, softBox(w, h, 0.014, 0.004), black, 0, h / 2, 0);
  const q = sign(t, w - 0.03, h - 0.03, ['Experience'], { ink: '#1d2326', bg: '#f6f2e7', fill: 0.82 }, 0, h / 2, 0.0076);
  add(c, softBox(0.1, 0.16, 0.006, 0.002), black, 0, 0.078, -0.055).rotation.x = 0.36;
  station('experience', c, q, w, h, [0, h / 2, -0.004], t);
}

function glowLamp() { if (bulb) { bulb.emissive.set(0xffd9a0); bulb.emissiveIntensity = isDark() ? 3 : 0.6; } }

/* ================= light ================= */
const sun = new THREE.DirectionalLight(0xfff0d6, 1);
sun.position.set(WIN.x - 1.5, 4.0, BACK - 3.4); sun.target.position.set(WIN.x + 0.45, 0, 0.35);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.01; sun.shadow.radius = 3;
Object.assign(sun.shadow.camera, { left: -3.6, right: 3.6, top: 3.4, bottom: -3.4, near: 0.5, far: 11 });
scene.add(sun, sun.target);
/* a ceiling light just under the lid: it seats the furniture on the floor, and lights the room at night */
const lamp = new THREE.SpotLight(0xffe2bd, 1, 7, 1.25, 0.9, 1.6);
lamp.position.set(0.5, ROOM.h - 0.08, 0.5); lamp.target.position.set(0.1, 0, -0.5);
lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.0006; lamp.shadow.normalBias = 0.012; lamp.shadow.radius = 7;
scene.add(lamp, lamp.target);
/* the desk lamp's own bulb. No shadow: the ceiling light already draws them */
const desk = new THREE.PointLight(0xffc98a, 1, 2.2, 2); desk.position.set(DESK.x - 0.9, DESK.h + 0.46, DESK.z - 0.1); scene.add(desk);

if (renderer) {
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;           /* nothing in the room moves, only the camera */
  reflections();
}
function reflections() {
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
}
if (renderer) {
  $('room').addEventListener('webglcontextlost', () => { pending = false; });
  $('room').addEventListener('webglcontextrestored', () => { reflections(); shadows(); });
}
function shadows() { if (renderer) { renderer.shadowMap.needsUpdate = true; invalidate(); } }

const dark = matchMedia('(prefers-color-scheme: dark)');
function isDark() { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : dark.matches; }
function theme() {
  const d = isDark();
  scene.environmentIntensity = d ? 0.17 : 0.75;
  sun.color.set(d ? 0x9fb8e8 : 0xfff0d6); sun.intensity = d ? 0.35 : 5.2;
  lamp.intensity = d ? 9 : 5;
  desk.intensity = d ? 1.6 : 0.5; glowLamp();
  view.material.map = sky[d ? 'dark' : 'light']; view.material.needsUpdate = true;
  scene.background = new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue('--paper').trim());
  shadows();
}
dark.addEventListener('change', theme);
$('theme').addEventListener('click', () => { document.documentElement.dataset.theme = isDark() ? 'light' : 'dark'; theme(); });

/* ================= camera =================
   A view is a target, two angles, a distance, and the part of the window it may use. The lens
   is fitted to that part with setViewOffset, so the panel never covers what is being read. */
const HOME = { target: new THREE.Vector3(-0.15, 1.05, -0.15), theta: 0.74, phi: 1.27 };
let cur = null, v = null, goal = null, from = null, t0 = 0;

function area(panel) {
  const w = innerWidth, h = innerHeight, side = w > 1180, railW = side ? 222 : 16, top = document.querySelector('.bar').offsetHeight + 12;
  const below = side ? 28 : document.querySelector('.rail').offsetHeight + 12;   /* on narrow windows the list sits under the room */
  const right = panel && w >= 900 ? 430 : 0;
  return [railW, top, Math.max(120, w - railW - right - 16), Math.max(120, h - top - below)];
}
function distanceFor(w, h, a, fill) {
  const tan = Math.tan(camera.fov * Math.PI / 360);
  return Math.max(h / 2 / tan, w / 2 / (tan * a[2] / a[3])) / fill;
}
function homeView() {
  const a = area(false), dir = new THREE.Vector3().setFromSphericalCoords(1, HOME.phi, HOME.theta);
  const right = new THREE.Vector3(Math.cos(HOME.theta), 0, -Math.sin(HOME.theta)), up = dir.clone().cross(right);
  const tan = Math.tan(camera.fov * Math.PI / 360), tanX = tan * a[2] / a[3];
  let r = 0;
  for (const x of [LEFT, -LEFT]) for (const y of [0, ROOM.h]) for (const z of [BACK, -BACK]) {
    const open = x > 0 && z > 0;
    if (open && y) continue;                       /* no wall stands at the open corner, */
    const p = new THREE.Vector3(open ? x * 0.6 : x, y, open ? z * 0.6 : z)   /* and its bare floor may run off the window */.sub(HOME.target), depth = p.dot(dir);
    r = Math.max(r, depth + Math.abs(p.dot(right)) / tanX, depth + Math.abs(p.dot(up)) / tan);
  }
  return { target: HOME.target.clone(), theta: HOME.theta, phi: HOME.phi, r: r * 1.02, a };
}
function stationView(id) {
  const p = props[id], a = area(true), n = new THREE.Vector3();
  p.plane.updateWorldMatrix(true, false);
  const target = new THREE.Vector3().setFromMatrixPosition(p.plane.matrixWorld);
  n.setFromMatrixColumn(p.plane.matrixWorld, 2);
  return { target, theta: Math.atan2(n.x, n.z) + p.swing, phi: Math.acos(n.y) - 0.04, r: distanceFor(p.w, p.h, a, 0.8), a };
}
function place() {
  camera.position.setFromSphericalCoords(v.r, v.phi, v.theta).add(v.target);
  camera.lookAt(v.target);
  camera.setViewOffset(v.a[2], v.a[3], -v.a[0], -v.a[1], innerWidth, innerHeight);
}
function go(to, now) {
  if (now || still || !v) { v = to; goal = null; }
  else { from = v; goal = to; t0 = performance.now(); }
  invalidate();
}
const mix = (a, b, k) => a + (b - a) * k;
const frames = [];
function frame(t) {
  pending = false;
  if (goal) {
    const k0 = Math.min(1, Math.max(0, (t - t0) / 900)), k = k0 < 0.5 ? 4 * k0 ** 3 : 1 - (-2 * k0 + 2) ** 3 / 2;
    v = { target: from.target.clone().lerp(goal.target, k), theta: mix(from.theta, goal.theta, k), phi: mix(from.phi, goal.phi, k),
      r: mix(from.r, goal.r, k), a: from.a.map((n, i) => mix(n, goal.a[i], k)) };
    if (k0 === 1) goal = null; else invalidate();
  }
  place(); renderer.render(scene, camera);
  frames.push(t); if (frames.length > 240) frames.shift();
}
function resize() {
  if (!renderer) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight, false);
  go(cur ? stationView(cur.id) : homeView(), true);
}
addEventListener('resize', resize);

/* ================= files ================= */
const panel = $('panel'), esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/* a picture slot: the real file if PHOTOS names one, otherwise a labelled placeholder of the same shape */
function photo([key, w, h, alt]) {
  if (PHOTOS[key]) return `<img class="ph" src="${esc(PHOTOS[key])}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy">`;
  return `<div class="ph ph-empty" style="aspect-ratio:${w}/${h}" role="img" aria-label="${esc(alt)}, picture not added yet"><span>${esc(alt)}</span></div>`;
}
function open(id, silent) {
  const o = STATIONS.find(s => s.id === id); if (!o) return;
  cur = o; light(null);
  $('pKind').textContent = $('crumb').textContent = o.kind;
  $('pTitle').textContent = o.title; $('pLede').textContent = o.lede;
  $('pBody').innerHTML = (PICS[id] ? `<div class="pics">${PICS[id].map(photo).join('')}</div>` : '') + o.entries.map(e => `<div class="entry">${e.logo ? `<img class="logo" src="${esc(e.logo[0])}" width="${e.logo[1]}" height="${e.logo[2]}" alt="${esc(e.t)} logo">` : ''}<h3>${esc(e.t)}</h3>${e.s ? `<div class="stack">${esc(e.s)}</div>` : ''}${e.p ? `<p>${e.p}</p>` : ''}</div>`).join('');
  panel.setAttribute('data-open', ''); $('back').hidden = false; mark();
  if (renderer) go(stationView(id), silent);
  history.replaceState(null, '', '#' + id);
  if (!silent) $('closePanel').focus();
}
function close() {
  if (!cur) return;
  const b = document.querySelector(`#railList button[data-id="${cur.id}"]`);
  cur = null; panel.removeAttribute('data-open'); $('back').hidden = true; $('crumb').textContent = 'Room view'; mark();
  if (renderer) go(homeView());
  history.replaceState(null, '', location.pathname + location.search); b.focus();
}
function mark() { document.querySelectorAll('#railList button').forEach(b => b.setAttribute('aria-current', String(!!cur && b.dataset.id === cur.id))); }
function light(id) {
  for (const k in props) props[k].outline.visible = k === id && !cur;
  invalidate();
}
STATIONS.forEach((o, i) => {
  const li = document.createElement('li'), b = document.createElement('button');
  b.type = 'button'; b.dataset.id = o.id; b.innerHTML = `<span class="k">${i + 1}</span><span>${esc(o.title)}</span>`;
  b.addEventListener('click', () => { enter(); open(o.id); });
  for (const e of ['focus', 'pointerenter']) b.addEventListener(e, () => light(o.id));
  for (const e of ['blur', 'pointerleave']) b.addEventListener(e, () => light(null));
  li.appendChild(b); $('railList').appendChild(li);
});
$('closePanel').addEventListener('click', close); $('back').addEventListener('click', close);
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || !$('intro').hidden) return;
  if (e.key === 'Escape') return close();
  if (/^[1-9]$/.test(e.key)) return open(STATIONS[+e.key - 1].id);
  if (e.key === 't' || e.key === 'T') return void (location.href = 'broadsheet.html');
  const turn = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!turn || !v || e.target.closest('.panel')) return;
  e.preventDefault(); goal = null;
  const step = e.shiftKey ? 0.2 : 0.07, home = cur ? stationView(cur.id) : HOME, span = cur ? 0.4 : 0.6;
  v.theta = clamp(v.theta - turn[0] * step, home.theta - span, home.theta + span);
  v.phi = clamp(v.phi + turn[1] * step, cur ? home.phi - 0.35 : 0.75, 1.52);
  invalidate();
});

/* ================= pointer: drag to look, wheel to zoom, click a prop to open its file ================= */
const ray = new THREE.Raycaster(), canvas = $('room');
function hit(e) {
  ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera);
  for (const h of ray.intersectObjects(scene.children, true)) {
    if (h.object === lid || !h.object.visible) continue;
    for (let o = h.object; o; o = o.parent) if (o.userData.id) return o.userData.id;
    return null;                                    /* something solid is in front */
  }
  return null;
}
let drag = null;
const clamp = THREE.MathUtils.clamp;
canvas.addEventListener('pointerdown', e => { if (v) { drag = { x: e.clientX, y: e.clientY, moved: false }; canvas.setPointerCapture(e.pointerId); } });
canvas.addEventListener('pointermove', e => {
  if (!v) return;
  if (!drag) { const id = cur ? null : hit(e); canvas.style.cursor = id ? 'pointer' : 'grab'; light(id); return; }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 5) return;
  drag.moved = true; drag.x = e.clientX; drag.y = e.clientY; goal = null;
  const home = cur ? stationView(cur.id) : HOME, span = cur ? 0.4 : 0.6;   /* stay on the open side of the room */
  v.theta = clamp(v.theta - dx * 0.005, home.theta - span, home.theta + span);
  v.phi = clamp(v.phi - dy * 0.004, cur ? home.phi - 0.35 : 0.75, 1.52);
  invalidate();
});
canvas.addEventListener('pointerup', e => {
  if (drag && !drag.moved) { const id = hit(e); if (id && !cur) open(id); else if (!id && cur) close(); }
  drag = null;
});
canvas.addEventListener('pointercancel', () => { drag = null; });
canvas.addEventListener('wheel', e => {
  e.preventDefault(); if (!v) return;
  const base = (cur ? stationView(cur.id) : homeView()).r;
  goal = null; v.r = clamp(v.r * Math.exp(e.deltaY * 0.001), base * 0.55, base * 1.25); invalidate();
}, { passive: false });

/* ================= start ================= */
function enter() { $('intro').hidden = true; }
$('enter').addEventListener('click', () => { enter(); document.querySelector('#railList button').focus(); });
theme(); resize();
/* links into one file: #dexa, #nhis and so on. Two old names still work, and #text goes to the written version */
const MOVED = { record: 'experience', bench: 'rolodesk' };
function follow(first) {
  let id = location.hash.slice(1); id = MOVED[id] || id;
  if (id === 'text') return location.replace('broadsheet.html');
  if (STATIONS.some(s => s.id === id)) { if (!cur || cur.id !== id) { enter(); open(id, first); } }
  else if (!first && cur) close();
}
follow(true);
addEventListener('hashchange', () => follow(false));

/* checks, run from the console: frame times, draw time, where each prop stands, where each title is on screen */
window.roomStats = () => {
  const gaps = frames.slice(1).map((t, i) => t - frames[i]).filter(g => g < 200).sort((a, b) => a - b);
  return { triangles: renderer?.info.render.triangles, calls: renderer?.info.render.calls,
    medianFrame: gaps[gaps.length >> 1], p95Frame: gaps[Math.floor(gaps.length * 0.95)], frames: gaps.length };
};
window.roomRender = n => {                          /* time n full draws, waiting for the GPU */
  const gl = renderer.getContext(), px = new Uint8Array(4), t = performance.now();
  for (let i = 0; i < n; i++) { renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
  return (performance.now() - t) / n;
};
window.roomBoxes = () => scene.children.filter(o => o.name || o.userData.id).map(o => {          /* where each prop stands, in metres */
  const b = new THREE.Box3(), f = v => v.toArray().map(n => +n.toFixed(3));
  o.updateWorldMatrix(true, true);
  o.traverse(m => { if (m.isMesh && m.material !== glow) b.union(new THREE.Box3().setFromObject(m, true)); });
  return { name: o.userData.id || o.name, min: f(b.min), max: f(b.max) };
});
window.roomSpots = () => Object.fromEntries(Object.entries(props).map(([id, p]) => {              /* where each title is on the page */
  const c = [[-1, -1], [1, 1], [0, 0]].map(([x, y]) => { const g = p.plane.geometry.parameters, q = p.plane.localToWorld(new THREE.Vector3(x * g.width / 2, y * g.height / 2, 0)).project(camera); return [(q.x + 1) / 2 * innerWidth, (1 - q.y) / 2 * innerHeight]; });
  return [id, { x: Math.round(c[2][0]), y: Math.round(c[2][1]), w: Math.round(c[1][0] - c[0][0]) }];
}));
