// The Abelov building: one three.js scene behind the whole page.
// Everything is driven by `t`, the scroll position in "section units":
// t = 1.5 means halfway through section 1 (Sales). See content.js for the order.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const lerp = (a, b, f) => a + (b - a) * f;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => {
  x = clamp01(x);
  return x * x * (3 - 2 * x);
};
const ramp = (t, a, b) => smooth((t - a) / (b - a));
const pulse = (t, a, b, c, d) => Math.min(ramp(t, a, b), 1 - ramp(t, c, d));

// keys: [[at, [values...]], ...] sorted by `at`. Eased between neighbours.
function sample(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, va] = keys[i];
    const [b, vb] = keys[i + 1];
    if (t <= b) {
      const f = smooth((t - a) / (b - a));
      return va.map((v, j) => lerp(v, vb[j], f));
    }
  }
  return keys[keys.length - 1][1];
}

const C = {
  wall: '#f4efe7',
  floor: '#ddd5c7',
  roof: '#e6e0d5',
  ground: '#c9d6b8',
  road: '#7f858d',
  walk: '#cfcac1',
  wood: '#b98a5e',
  dark: '#2b2f36',
  metal: '#8c939c',
  leaf: '#5f9d58',
  trunk: '#7a5a3c',
};

// Camera rail: [at, [posX, posY, posZ, targetX, targetY, targetZ]]
const CAMERA = [
  [0.0, [30, 24, 34, 0, 1, -2]],
  [0.85, [10, 9, 30, 0, 2, 8]],
  // Sales
  [1.0, [0, 3.2, 19.5, 0, 1.6, 8]],
  [1.3, [0, 2.2, 14, -1.5, 1.2, 7.5]],
  [1.6, [-2.5, 2, 12, -2, 1.3, 5.5]],
  [1.85, [3, 2.3, 13.2, 3, 1.1, 9]],
  // Engineering
  [2.02, [19, 4, 6, 12, 1, -1]],
  [2.15, [15.8, 1.8, 0.6, 12, 1, -1]],
  [2.3, [12.4, 3.3, -0.4, 12, 0.95, -1]],
  [2.45, [12.4, 3.3, -0.4, 12, 0.95, -1]],
  [2.56, [13.5, 1.5, 0.1, 12, 1.1, -1]],
  [2.72, [13.5, 1.5, 0.1, 12, 1.1, -1]],
  [2.84, [15.5, 2.4, -2.4, 12.5, 1.5, -5.3]],
  [2.94, [15.5, 2.4, -2.4, 12.5, 1.5, -5.3]],
  // IT Academy
  [3.02, [4, 6, 3, -6, 1.2, -9]],
  [3.14, [-7, 2.3, -4, -7.5, 1.6, -14]],
  [3.92, [-7, 2.0, -5.4, -7.5, 1.6, -14]],
  // Workspace
  [4.02, [3.5, 2.6, -3.4, 3.5, 1.0, -11]],
  [4.16, [3.5, 2.3, -4.6, 3.5, 1.0, -11]],
  [4.27, [-3, 12, 1, 0, 4.8, -10.5]],
  [4.37, [-3, 12, 1, 0, 4.8, -10.5]],
  [4.45, [20, 9, 10, 2, 2, -6]],
  [4.56, [20, 9, 10, 2, 2, -6]],
  [4.62, [14, 6.5, -1, 4, 10, -14]],
  [4.74, [14, 6.5, -1, 4, 10, -14]],
  [4.86, [7.2, 1.9, -5.6, 7.2, 0.9, -9]],
  [4.96, [7.2, 1.9, -5.6, 7.2, 0.9, -9]],
  // Why Abelov: high orbit
  [5.08, [28, 22, 28, 0, 1, -3]],
  [5.92, [28, 22, 28, 0, 1, -3]],
  // Contact: front of the building
  [6.1, [0, 4, 25, 0, 2.8, 8]],
  [7.0, [0, 3.4, 23, 0, 3, 8]],
];

// The laptop's journey: [at, [x, y, z, rotY, lidAngle]]
const OPEN = -0.3;
const SHUT = Math.PI / 2;
const LAPTOP = [
  [0, [-2, 0.92, 8.2, 0, OPEN]],
  [1.66, [-2, 0.92, 8.2, 0, OPEN]],
  [1.74, [3, 1.12, 9, 0, OPEN]],
  [1.77, [3, 1.12, 9, 0, SHUT]],
  [1.92, [3, 1.12, 9, 0, SHUT]],
  [1.97, [5, 1.4, 12.4, 0.6, SHUT]],
  [2.03, [16.5, 1.4, 6, 1.2, SHUT]],
  [2.08, [16.5, 1.4, -1, Math.PI / 2, SHUT]],
  [2.14, [12, 0.97, -1, Math.PI / 2, SHUT]],
  [2.17, [12, 0.97, -1, Math.PI / 2, OPEN]],
  [2.76, [12, 0.97, -1, Math.PI / 2, OPEN]],
  [2.79, [12, 0.97, -1, Math.PI / 2, SHUT]],
  [2.86, [12.5, 1.5, -5.2, Math.PI / 2, SHUT]],
  [2.96, [12.5, 1.5, -5.2, Math.PI / 2, SHUT]],
  [3.02, [7, 2.4, -4.2, 0.6, SHUT]],
  [3.08, [-4, 2.2, -4.6, 0, SHUT]],
  [3.13, [-7, 0.81, -7.4, 0, SHUT]],
  [3.16, [-7, 0.81, -7.4, 0, OPEN]],
];

export function createScene(canvas, { courses, accents, reducedMotion, lowPower, beats }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1.5 : 2));
  renderer.shadowMap.enabled = !lowPower;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
  const fog = new THREE.Fog('#e7edf4', 45, 140);
  scene.fog = fog;
  scene.background = new THREE.Color('#e7edf4');

  // ---------- helpers ----------
  const mats = new Map();
  const mat = (color, extra = {}) => {
    const key = color + JSON.stringify(extra);
    if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra }));
    return mats.get(key);
  };
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const box = (w, h, d, m, x, y, z, parent = scene) => {
    const mesh = new THREE.Mesh(boxGeo, typeof m === 'string' ? mat(m) : m);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const canvasTex = (w, h, draw) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const redraw = (...args) => {
      ctx.clearRect(0, 0, w, h);
      draw(ctx, w, h, ...args);
      tex.needsUpdate = true;
    };
    redraw();
    return { tex, redraw };
  };
  const disposables = [];

  // ---------- lights ----------
  const hemi = new THREE.HemisphereLight('#ffffff', '#b9b2a6', 1.3);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff4e0', 2.4);
  sun.position.set(22, 32, 18);
  sun.castShadow = !lowPower;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 90 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  // Abelov's own lights (on solar, so they stay on in a power cut).
  const insideLights = [
    [3.5, 3.6, -10],
    [-7.5, 3.6, -10],
    [0, 3.3, 8],
    [12, 3.1, -1],
  ].map(([x, y, z]) => {
    const l = new THREE.PointLight('#ffd9a0', 0, 16, 1.4);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  });

  // ---------- ground, street, neighbours ----------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), mat(C.ground));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  box(240, 0.04, 5, C.road, 0, 0.02, 16);
  box(240, 0.06, 2, C.walk, 0, 0.03, 12.5);
  box(240, 0.06, 2, C.walk, 0, 0.03, 19.5);
  for (let x = -60; x <= 60; x += 4) box(1.6, 0.05, 0.15, '#f1eee6', x, 0.05, 16);
  box(6, 0.05, 1.6, C.walk, 0, 0.03, -0.5); // courtyard path

  const windowMat = new THREE.MeshStandardMaterial({ color: '#3a4150', emissive: '#ffd38a', emissiveIntensity: 0, roughness: 0.4 });
  const block = (x, z, w, d, h, face) => {
    const tones = ['#e9e3d8', '#dcd6cc', '#efe9df', '#d6d9de'];
    box(w, h, d, tones[Math.abs(Math.round(x + z)) % tones.length], x, h / 2, z);
    const along = face === '+z' || face === '-z' ? w : d;
    for (let fy = 1.4; fy < h - 0.8; fy += 2) {
      for (let a = -along / 2 + 1; a <= along / 2 - 1; a += 1.8) {
        const s = 0.02;
        if (face === '-z') box(0.9, 1.0, s, windowMat, x + a, fy, z - d / 2 - s);
        if (face === '+z') box(0.9, 1.0, s, windowMat, x + a, fy, z + d / 2 + s);
        if (face === '-x') box(s, 1.0, 0.9, windowMat, x - w / 2 - s, fy, z + a);
        if (face === '+x') box(s, 1.0, 0.9, windowMat, x + w / 2 + s, fy, z + a);
      }
    }
  };
  [
    [-30, 25, 8, 6, 4.5], [-19, 25, 8, 6, 5], [-9, 25, 7, 6, 3.6], [9, 25, 7, 6, 4], [19, 25, 8, 6, 5], [30, 25, 8, 6, 3.6],
  ].forEach(([x, z, w, d, h]) => block(x, z, w, d, h, '-z'));
  [[-14, -24, 10, 7, 9], [-1, -24, 9, 7, 12], [12, -24, 10, 7, 8]].forEach(([x, z, w, d, h]) => block(x, z, w, d, h, '+z'));
  [[-24, -12, 7, 9, 8], [-24, 0, 7, 8, 6]].forEach(([x, z, w, d, h]) => block(x, z, w, d, h, '+x'));
  [[25, -14, 7, 9, 7]].forEach(([x, z, w, d, h]) => block(x, z, w, d, h, '-x'));

  const lampMat = new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd27a', emissiveIntensity: 0 });
  const lamp = (x, z) => {
    box(0.12, 3.6, 0.12, C.dark, x, 1.8, z);
    box(0.7, 0.12, 0.12, C.dark, x, 3.6, z);
    box(0.35, 0.2, 0.35, lampMat, x + 0.3, 3.5, z);
  };
  [-27, -18, -9, 9, 18, 27].forEach((x) => lamp(x, 13.4));
  [[-4, -3], [6, 2], [-11, 2], [-18, -6], [19, -8], [18, 8]].forEach(([x, z]) => lamp(x, z));

  const tree = (x, z, s = 1) => {
    box(0.25 * s, 1.2 * s, 0.25 * s, C.trunk, x, 0.6 * s, z);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.9 * s, 2.2 * s, 6), mat(C.leaf, { flatShading: true }));
    cone.position.set(x, 2.2 * s, z);
    scene.add(cone);
  };
  [[-6, -1.5], [2.5, 1], [-10, 2.5], [-14, -2], [6.5, -3], [-19, 10], [19, 3], [-20, -18], [21, -20], [-9, 1.5, 0.7]].forEach(
    ([x, z, s]) => tree(x, z, s),
  );

  // ---------- the three wings ----------
  const wing = ({ x, z, w, d, h, open, accent }) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.userData.static = true;
    scene.add(g);
    const t = 0.3;
    box(w, 0.2, d, C.floor, 0, 0.1, 0, g);
    if (open !== '-z') box(w, h, t, C.wall, 0, h / 2, -d / 2 + t / 2, g);
    if (open !== '+z') box(w, h, t, C.wall, 0, h / 2, d / 2 - t / 2, g);
    if (open !== '-x') box(t, h, d, C.wall, -w / 2 + t / 2, h / 2, 0, g);
    if (open !== '+x') box(t, h, d, C.wall, w / 2 - t / 2, h / 2, 0, g);
    box(w + 0.4, 0.3, d + 0.4, C.roof, 0, h + 0.15, 0, g);
    const accentMat = new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.15, roughness: 0.6 });
    if (open === '+z') box(w + 0.4, 0.3, 0.14, accentMat, 0, h + 0.15, d / 2 + 0.27, g);
    if (open === '+x') box(0.14, 0.3, d + 0.4, accentMat, w / 2 + 0.27, h + 0.15, 0, g);
    return accentMat;
  };
  const salesGlow = wing({ x: 0, z: 8, w: 14, d: 7, h: 4, open: '+z', accent: accents.sales });
  const engGlow = wing({ x: 12, z: -1, w: 7, d: 10, h: 3.8, open: '+x', accent: accents.engineering });
  const academyGlow = wing({ x: -2, z: -10, w: 22, d: 9, h: 4.5, open: '+z', accent: accents.academy });
  // Partition between classroom and coworking hall, with a doorway at the front.
  box(0.3, 4.5, 6.6, C.wall, -2.5, 2.25, -11.2);

  // Sign on the shop roof.
  const sign = canvasTex(1024, 220, (ctx, w, h) => {
    ctx.fillStyle = '#0f1b3d';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 130px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ABELOV', w / 2, h / 2 - 10);
    const bw = 120;
    [accents.sales, accents.engineering, accents.academy].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(w / 2 - bw * 1.5 + i * bw, h - 34, bw - 10, 14);
    });
  });
  const signMat = new THREE.MeshStandardMaterial({ map: sign.tex, emissive: '#ffffff', emissiveMap: sign.tex, emissiveIntensity: 0.2 });
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.12), signMat);
  signMesh.position.set(0, 5.05, 11.4);
  scene.add(signMesh);
  box(0.12, 0.8, 0.12, C.dark, -2, 4.5, 11.3);
  box(0.12, 0.8, 0.12, C.dark, 2, 4.5, 11.3);

  // ---------- Sales interior ----------
  box(0.2, 4, 0.2, C.dark, -7, 2, 11.4);
  box(0.2, 4, 0.2, C.dark, 7, 2, 11.4);
  const productColors = ['#2b2f36', '#4b5563', '#c7ccd4', accents.sales, '#111827'];
  [-4.8, 0, 4.8].forEach((sx) => {
    box(3.4, 2.8, 0.5, C.wood, sx, 1.6, 5.0);
    [0.9, 1.7, 2.5].forEach((sy, row) => {
      box(3.2, 0.06, 0.6, '#d8b994', sx, sy, 5.3);
      for (let i = 0; i < 5; i++) {
        const c = productColors[(i + row) % productColors.length];
        const isPhone = (i + row) % 2 === 0;
        box(isPhone ? 0.25 : 0.5, isPhone ? 0.45 : 0.35, 0.1, c, sx - 1.25 + i * 0.62, sy + (isPhone ? 0.26 : 0.21), 5.35);
      }
    });
  });
  box(2.2, 0.88, 1.3, C.wood, -2, 0.44, 8.2); // display table
  box(3.2, 1.1, 1, '#e6e0d5', 3, 0.55, 9); // counter
  const spinners = [];
  [[-6, 9.5], [6, 7]].forEach(([x, z]) => {
    box(0.9, 0.8, 0.9, '#e6e0d5', x, 0.4, z);
    const p = box(0.3, 0.55, 0.05, '#111827', x, 1.08, z);
    p.userData.dynamic = true;
    spinners.push(p);
  });

  // ---------- Engineering interior ----------
  box(2.6, 0.95, 1.5, C.wood, 12, 0.475, -1); // bench
  box(0.08, 1.4, 0.08, C.dark, 11.2, 1.65, -1.6); // lamp
  box(0.9, 0.06, 0.08, C.dark, 11.6, 2.35, -1.6);
  const benchLamp = box(0.35, 0.18, 0.35, mat('#fff3c4', { emissive: '#ffd27a', emissiveIntensity: 1 }), 12, 2.25, -1.6);
  box(0.5, 0.06, 0.35, '#9aa3ad', 11.0, 0.98, -0.4); // parts tray
  box(0.18, 0.02, 0.35, '#111827', 13, 0.96, -0.3); // cracked phone
  box(0.4, 0.05, 0.08, C.metal, 13.1, 0.97, -1.6); // tools
  box(0.3, 0.05, 0.08, '#d14343', 12.8, 0.97, -1.75);
  box(3, 0.08, 0.7, '#d8b994', 12.5, 0.8, -5.3); // pickup shelf
  box(3, 0.08, 0.7, '#d8b994', 12.5, 1.45, -5.3);
  box(0.08, 1.5, 0.7, C.wood, 11, 0.75, -5.3);
  box(0.08, 1.5, 0.7, C.wood, 14, 0.75, -5.3);
  box(1.6, 0.3, 0.04, mat(accents.academy, { emissive: accents.academy, emissiveIntensity: 0.5 }), 12.5, 2.1, -5.65);
  box(3, 0.6, 1, '#cfd5dc', 9.4, 0.3, 2.6); // tool chest

  // ---------- IT Academy: classroom ----------
  const course = canvasTex(1024, 576, (ctx, w, h, i = 0) => {
    ctx.fillStyle = '#0f1b3d';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = accents.academy;
    ctx.fillRect(0, 0, w, 16);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '600 34px system-ui, sans-serif';
    ctx.fillText(`IT ACADEMY · COURSE ${i + 1}`, 60, 110);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 64px system-ui, sans-serif';
    wrap(ctx, courses[i]?.title ?? '', 60, 210, w - 120, 76);
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.8), new THREE.MeshBasicMaterial({ map: course.tex }));
  screenMesh.position.set(-7.75, 2.45, -14.3);
  scene.add(screenMesh);
  const studentMats = ['#e76f51', '#2a9d8f', '#e9c46a', '#264653', '#8d5a97', '#f4a261'].map((c) => mat(c));
  const skin = ['#8d5524', '#c68642', '#e0ac69', '#6b3e26'].map((c) => mat(c));
  const person = (x, z, i, facing = 1) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    box(0.5, 0.45, 0.45, C.dark, 0, 0.45, 0.1 * facing, g); // chair
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.8, 8), studentMats[i % studentMats.length]);
    body.position.y = 1.05;
    g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), skin[i % skin.length]);
    head.position.y = 1.62;
    g.add(head);
    scene.add(g);
    return g;
  };
  const rows = [-7.4, -9.6, -11.8];
  const students = [];
  rows.forEach((z, r) => {
    [-11, -9, -7, -5].forEach((x, c) => {
      box(1.5, 0.08, 0.75, C.wood, x, 0.78, z);
      box(0.08, 0.78, 0.6, C.dark, x - 0.65, 0.39, z);
      box(0.08, 0.78, 0.6, C.dark, x + 0.65, 0.39, z);
      if (r === 0 && x === -7) return; // the hero laptop's seat stays empty
      const s = person(x, z + 0.7, r * 4 + c);
      students.push({ g: s, row: r });
    });
  });

  // ---------- IT Academy: coworking hall ----------
  const pendantMat = new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd27a', emissiveIntensity: 0.3 });
  const hallPeople = [];
  [-12.2, -8.8].forEach((tz, ti) => {
    box(8.4, 0.08, 1.3, C.wood, 4, 0.78, tz);
    [0.4, 7.6].forEach((lx) => box(0.1, 0.78, 1.1, C.dark, lx, 0.39, tz));
    [0.8, 2.4, 4.0, 5.6, 7.2].forEach((x, i) => {
      [-1, 1].forEach((side) => {
        const z = tz + side * 0.9;
        if (ti === 1 && side === 1 && i === 4) return; // the reserved seat
        const p = person(x, z, i * 2 + ti + (side > 0 ? 1 : 0), side);
        p.rotation.y = side > 0 ? 0 : Math.PI;
        hallPeople.push(p);
        const lap = box(0.45, 0.03, 0.32, '#2b2f36', x, 0.83, tz + side * 0.28);
        const lid = box(0.45, 0.3, 0.02, '#2b2f36', x, 0.98, tz + side * 0.12);
        lid.rotation.x = side * 0.25;
        void lap;
      });
    });
    [1.5, 4, 6.5].forEach((x) => {
      box(0.02, 0.8, 0.02, C.dark, x, 4.1, tz);
      box(0.5, 0.25, 0.5, pendantMat, x, 3.6, tz);
    });
  });
  const reserved = canvasTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = accents.academy;
    ctx.fillRect(0, 0, w, 14);
    ctx.fillStyle = '#0f1b3d';
    ctx.font = '800 40px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RESERVED', w / 2, 84);
  });
  const reservedCard = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshBasicMaterial({ map: reserved.tex }));
  reservedCard.position.set(7.2, 0.95, -8.45);
  reservedCard.rotation.x = -0.4;
  scene.add(reservedCard);
  box(1.4, 1, 0.7, C.wood, -1.5, 0.5, -13.8); // coffee corner
  box(0.3, 0.4, 0.3, '#3a3f47', -1.5, 1.2, -13.8);
  box(0.9, 1.8, 0.6, '#cfd5dc', 8.3, 0.9, -13.9); // battery cabinet
  const batteryLed = box(0.5, 0.12, 0.02, mat(accents.academy, { emissive: accents.academy, emissiveIntensity: 1 }), 8.3, 1.5, -13.58);

  // ---------- roof: solar, Starlink ----------
  const panelMat = new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.3, metalness: 0.4, emissive: '#3b82f6', emissiveIntensity: 0 });
  for (let i = 0; i < 6; i++) {
    for (const pz of [-12.6, -9.6]) {
      const p = box(2.4, 0.08, 1.8, panelMat, -11 + i * 2.8, 5.35, pz);
      p.rotation.x = 0.35;
      box(0.08, 0.5, 0.08, C.metal, -11 + i * 2.8, 5.0, pz);
    }
  }
  box(0.12, 0.8, 0.12, C.metal, 7.2, 5.2, -8);
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 24), mat('#f5f5f5'));
  dish.position.set(7.2, 5.65, -8);
  dish.rotation.set(0.35, 0, -0.3);
  scene.add(dish);

  // Power line: panels → battery → every plug.
  const path = new THREE.CurvePath();
  const pts = [
    [-11, 5.1, -11], [8.6, 5.0, -11], [8.7, 4.0, -14.1], [8.3, 1.85, -13.9], [7.6, 0.25, -13.2],
    [0.2, 0.25, -13.2], [0.2, 0.25, -10.4], [7.8, 0.25, -10.4], [7.8, 0.25, -7.6], [0.2, 0.25, -7.6],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z));
  for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
  const tubeSegs = 400;
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(path, tubeSegs, 0.06, 6, false),
    new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.95 }),
  );
  const tubeIndexCount = tube.geometry.index.count;
  tube.geometry.setDrawRange(0, 0);
  scene.add(tube);

  // Satellite, beam and Wi-Fi rings.
  const sat = new THREE.Group();
  box(0.8, 0.5, 0.5, '#d6d9de', 0, 0, 0, sat);
  box(3, 0.05, 0.8, panelMat, 0, 0, 0, sat);
  sat.visible = false;
  scene.add(sat);
  const beamGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const beam = new THREE.Line(beamGeo, new THREE.LineBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0 }));
  scene.add(beam);
  const rings = [0, 1, 2].map(() => {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.05, 6, 48),
      new THREE.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0 }),
    );
    r.rotation.x = -Math.PI / 2;
    r.position.set(7.2, 5.3, -8);
    scene.add(r);
    return r;
  });

  // ---------- the hero laptop ----------
  const laptop = new THREE.Group();
  laptop.scale.setScalar(0.75);
  scene.add(laptop);
  const shell = mat('#3a3f47', { roughness: 0.5, metalness: 0.3 });
  box(1, 0.05, 0.7, shell, 0, 0.025, 0, laptop);
  box(0.9, 0.01, 0.4, '#23272e', 0, 0.055, -0.07, laptop);
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.05, -0.35);
  laptop.add(lidPivot);
  box(1, 0.7, 0.04, shell, 0, 0.35, 0, lidPivot);
  box(0.16, 0.16, 0.005, mat(accents.sales), 0, 0.35, -0.023, lidPivot); // sticker
  const screen = canvasTex(512, 340, drawScreen(accents, courses));
  const screenMeshLap = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.62), new THREE.MeshBasicMaterial({ map: screen.tex }));
  screenMeshLap.position.set(0, 0.35, 0.021);
  lidPivot.add(screenMeshLap);
  const boxMesh = box(1.25, 0.32, 0.95, '#c9a46a', 0, 0.15, 0, laptop);
  box(0.4, 0.01, 0.3, mat(accents.sales), 0, 0.165, 0, boxMesh);
  boxMesh.visible = false;

  // Parts that float out during "We diagnose it".
  const parts = [
    box(0.6, 0.06, 0.3, mat('#16a34a'), 0, 0, 0),
    box(0.8, 0.03, 0.5, mat('#14532d'), 0, 0, 0),
    box(0.3, 0.05, 0.2, mat(C.metal), 0, 0, 0),
  ];
  parts.forEach((p) => (p.userData.dynamic = true));
  const faultMat = new THREE.MeshBasicMaterial({ color: accents.engineering, transparent: true, opacity: 0 });
  const fault = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.68), faultMat);
  fault.position.set(0, 0.35, 0.025);
  lidPivot.add(fault);

  // Floating badges.
  const badge = (draw) => {
    const t = canvasTex(256, 256, draw);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t.tex, transparent: true, depthTest: false }));
    s.renderOrder = 10;
    scene.add(s);
    return { s, t };
  };
  const shield = badge((ctx, w) => {
    ctx.fillStyle = accents.sales;
    ctx.beginPath();
    ctx.moveTo(w / 2, 20);
    ctx.lineTo(w - 40, 60);
    ctx.quadraticCurveTo(w - 40, 190, w / 2, 236);
    ctx.quadraticCurveTo(40, 190, 40, 60);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(85, 130);
    ctx.lineTo(118, 165);
    ctx.lineTo(175, 95);
    ctx.stroke();
  });
  const ticket = badge((ctx, w, h, ready = false) => {
    ctx.fillStyle = ready ? accents.academy : accents.engineering;
    roundRect(ctx, 16, 64, w - 32, 128, 20);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = '800 34px system-ui, sans-serif';
    ctx.fillText(ready ? 'READY' : 'REPAIR', w / 2, 120);
    ctx.font = '600 26px system-ui, sans-serif';
    ctx.fillText('#0142', w / 2, 160);
  });

  // Merge every static box that shares a material into one mesh (hundreds of draw calls → a few dozen).
  scene.updateMatrixWorld(true);
  const byMat = new Map();
  const merged = [];
  scene.traverse((o) => {
    if (!o.isMesh || o.geometry !== boxGeo || o.userData.dynamic) return;
    if (o.parent !== scene && !o.parent.userData.static) return;
    if (!byMat.has(o.material)) byMat.set(o.material, []);
    byMat.get(o.material).push(boxGeo.clone().applyMatrix4(o.matrixWorld));
    merged.push(o);
  });
  merged.forEach((o) => o.parent.remove(o));
  byMat.forEach((geos, m) => {
    scene.add(new THREE.Mesh(mergeGeometries(geos), m));
    geos.forEach((g) => g.dispose());
  });

  // Shadows on everything solid.
  scene.traverse((o) => {
    if (o.isMesh && o !== ground && !(o.material?.isMeshBasicMaterial)) {
      o.castShadow = !lowPower;
      o.receiveShadow = !lowPower;
    }
  });

  // ---------- state ----------
  let t = 0;
  let night = 0;
  let nightTarget = 0;
  let themed = false;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const camPos = new THREE.Vector3(30, 24, 34);
  const camTarget = new THREE.Vector3(0, 1, -2);
  let first = true;
  let screenState = '';
  let courseIndex = -1;
  let ticketReady = null;
  let celebrateAt = -10;
  const start = performance.now();
  const bgLight = new THREE.Color('#e7edf4');
  const bgNight = new THREE.Color('#0a0f1f');
  const sunDay = new THREE.Color('#fff4e0');
  const sunNight = new THREE.Color('#9fb4ff');
  const tmp = new THREE.Vector3();
  let viewShift = { x: 0, y: 0 };

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Push the building away from the copy panel (left on desktop, bottom on mobile).
    const mobile = w < 820;
    viewShift = mobile ? { x: 0, y: h * 0.16 } : { x: -Math.min(260, w * 0.2), y: 0 };
    camera.fov = mobile ? 55 : 42;
    camera.setViewOffset(w, h, viewShift.x, viewShift.y, w, h);
    camera.updateProjectionMatrix();
  }

  const beatCenter = (tt) => {
    const sec = Math.min(beats.length - 1, Math.floor(tt));
    const n = beats[sec];
    const beat = Math.min(n - 1, Math.floor((tt - sec) * n));
    return sec + (beat + 0.5) / n;
  };

  let last = performance.now();
  let raf = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const time = (now - start) / 1000;

    // Camera
    const camT = reducedMotion ? beatCenter(t) : t;
    const k = sample(CAMERA, camT);
    tmp.set(k[0], k[1], k[2]);
    const target = new THREE.Vector3(k[3], k[4], k[5]);
    const orbit = reducedMotion ? 0 : (1 - ramp(t, 0.4, 0.85)) + pulse(t, 5.05, 5.2, 5.8, 5.95);
    if (orbit > 0) {
      const a = Math.sin(time * 0.12) * 0.45 * orbit;
      const dx = tmp.x - target.x;
      const dz = tmp.z - target.z;
      tmp.x = target.x + dx * Math.cos(a) - dz * Math.sin(a);
      tmp.z = target.z + dx * Math.sin(a) + dz * Math.cos(a);
    }
    if (!reducedMotion) {
      pointer.sx = lerp(pointer.sx, pointer.x, 1 - Math.exp(-dt * 3));
      pointer.sy = lerp(pointer.sy, pointer.y, 1 - Math.exp(-dt * 3));
      const dist = tmp.distanceTo(target);
      const par = Math.min(1, dist / 20) * 0.9;
      tmp.x += pointer.sx * par;
      tmp.y += -pointer.sy * par * 0.6;
    }
    const follow = first || reducedMotion ? 1 : 1 - Math.exp(-dt * 4);
    camPos.lerp(tmp, follow);
    camTarget.lerp(target, follow);
    first = false;
    camera.position.copy(camPos);
    camera.lookAt(camTarget);

    // Theme + power cut
    night = lerp(night, nightTarget, 1 - Math.exp(-dt * 3));
    const outage = pulse(t, 4.38, 4.46, 4.76, 4.85);
    const dark = Math.max(night, outage * 0.8);
    scene.background.copy(bgLight).lerp(bgNight, dark);
    fog.color.copy(scene.background);
    hemi.intensity = lerp(1.3, 0.2, dark);
    sun.intensity = lerp(2.4, 0.35, dark);
    sun.color.copy(sunDay).lerp(sunNight, dark);
    const gridPower = 1 - outage;
    lampMat.emissiveIntensity = dark * gridPower * 2.2;
    windowMat.emissiveIntensity = dark * gridPower * 1.1;
    pendantMat.emissiveIntensity = 0.3 + dark * 1.8;
    insideLights.forEach((l) => (l.intensity = dark * 6));
    panelMat.emissiveIntensity = pulse(t, 4.27, 4.32, 4.4, 4.5) * 0.5;

    // Wing accents
    const intro = (i) => ramp(time, 0.8 + i * 0.5, 1.2 + i * 0.5) * (1 - ramp(t, 0.5, 0.9));
    const finale = ramp(t, 6.0, 6.2);
    salesGlow.emissiveIntensity = 0.15 + 1.6 * Math.max(intro(0), pulse(t, 0.9, 1.0, 1.95, 2.05), finale);
    engGlow.emissiveIntensity = 0.15 + 1.6 * Math.max(intro(1), pulse(t, 1.95, 2.05, 2.95, 3.05), finale);
    academyGlow.emissiveIntensity = 0.15 + 1.6 * Math.max(intro(2), pulse(t, 2.95, 3.05, 4.95, 5.05), finale);
    const flash = Math.max(0, 1 - (time - celebrateAt) / 1.2);
    signMat.emissiveIntensity = 0.25 + 0.75 * Math.max(finale, dark) + flash * 2;

    // Laptop
    const L = sample(LAPTOP, t);
    const spin = reducedMotion ? 0 : (1 - ramp(t, 1.55, 1.66)) * Math.sin(time * 0.6) * 0.5;
    laptop.position.set(L[0], L[1], L[2]);
    laptop.rotation.y = L[3] + spin;
    lidPivot.rotation.x = L[4];
    const boxed = pulse(t, 1.76, 1.8, 2.1, 2.14);
    boxMesh.visible = boxed > 0.01;
    boxMesh.scale.set(1.25 * boxed, 0.32 * boxed, 0.95 * boxed);
    boxMesh.position.y = 0.16 * boxed;

    let state = 'new';
    let ci = 0;
    if (t >= 2.08) state = 'cracked';
    if (t >= 2.62) state = 'fixed';
    if (t >= 3.1) {
      state = 'course';
      ci = Math.max(0, Math.min(courses.length - 1, Math.floor((t - 3) * courses.length)));
    }
    if (state !== screenState || (state === 'course' && ci !== courseIndex)) {
      screen.redraw(state, ci);
      screenState = state;
    }
    const classCourse = Math.max(0, Math.min(courses.length - 1, Math.floor((t - 3) * courses.length)));
    if (classCourse !== courseIndex) {
      course.redraw(classCourse);
      courseIndex = classCourse;
    }

    // Diagnose: parts float out, the faulty screen glows.
    const explode = pulse(t, 2.25, 2.33, 2.5, 2.58);
    const base = new THREE.Vector3(12, 0.97, -1);
    parts.forEach((p, i) => {
      p.visible = explode > 0.01;
      p.position.set(base.x + (i - 1) * 0.25 * explode, base.y + 0.15 + explode * (0.35 + i * 0.25), base.z - 0.1 + i * 0.12);
      p.rotation.y = Math.PI / 2 + explode * (i - 1) * 0.4;
    });
    faultMat.opacity = pulse(t, 2.25, 2.3, 2.55, 2.62) * (0.35 + 0.25 * Math.sin(time * 6));

    // Badges
    const sh = pulse(t, 1.34, 1.4, 1.6, 1.66);
    shield.s.visible = sh > 0.01;
    shield.s.scale.setScalar(0.7 * backOut(sh));
    shield.s.position.set(L[0], L[1] + 1.15, L[2]);
    const tk = pulse(t, 2.14, 2.2, 2.92, 2.98);
    ticket.s.visible = tk > 0.01;
    ticket.s.scale.setScalar(0.75 * backOut(tk));
    ticket.s.position.set(L[0], L[1] + 1.0, L[2]);
    const ready = t >= 2.76;
    if (ready !== ticketReady) {
      ticket.t.redraw(ready);
      ticketReady = ready;
    }
    benchLamp.material.emissiveIntensity = 0.6 + 0.6 * pulse(t, 2.0, 2.1, 2.9, 3.0);

    // Students fill the classroom, back rows first.
    students.forEach(({ g, row }) => {
      const s = ramp(t, 3.2 + (2 - row) * 0.22, 3.28 + (2 - row) * 0.22);
      g.visible = s > 0.01;
      g.scale.setScalar(Math.max(0.001, backOut(s)));
    });
    hallPeople.forEach((p, i) => (p.position.y = reducedMotion ? 0 : Math.sin(time * 1.3 + i) * 0.015));
    spinners.forEach((s) => (s.rotation.y = time * 0.8));

    // Power line
    const draw = ramp(t, 4.27, 4.44);
    tube.geometry.setDrawRange(0, Math.floor((tubeIndexCount * draw) / 6) * 6);
    batteryLed.material.emissiveIntensity = 0.4 + 1.2 * draw;

    // Satellite + beam + rings
    const satP = ramp(t, 4.58, 4.78);
    sat.visible = satP > 0 && satP < 1;
    sat.position.set(lerp(30, -20, satP), 20, -32);
    sat.rotation.z = 0.3;
    const beamO = pulse(t, 4.63, 4.65, 4.72, 4.74);
    beam.material.opacity = beamO;
    beam.visible = beamO > 0.01;
    beamGeo.attributes.position.setXYZ(0, sat.position.x, sat.position.y, sat.position.z);
    beamGeo.attributes.position.setXYZ(1, 7.2, 5.7, -8);
    beamGeo.attributes.position.needsUpdate = true;
    const ringsOn = pulse(t, 4.63, 4.66, 4.76, 4.8);
    rings.forEach((r, i) => {
      const phase = (time * 0.5 + i / 3) % 1;
      r.scale.setScalar(0.5 + phase * 9);
      r.material.opacity = ringsOn * (1 - phase) * 0.8;
      r.visible = ringsOn > 0.01;
    });

    renderer.render(scene, camera);
  }

  resize();
  raf = requestAnimationFrame(frame);

  return {
    setProgress(v) {
      t = v;
    },
    setTheme(isDark) {
      if (!themed) night = isDark ? 1 : 0; // start in the right theme, crossfade after that
      themed = true;
      nightTarget = isDark ? 1 : 0;
    },
    setPointer(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    celebrate() {
      celebrateAt = (performance.now() - start) / 1000;
    },
    resize,
    destroy() {
      cancelAnimationFrame(raf);
      renderer.dispose();
      scene.traverse((o) => {
        o.geometry?.dispose();
        const m = o.material;
        (Array.isArray(m) ? m : m ? [m] : []).forEach((x) => {
          x.map?.dispose();
          x.dispose();
        });
      });
      disposables.forEach((d) => d.dispose());
    },
  };
}

function backOut(x, s = 1.6) {
  if (x <= 0) return 0;
  const c = s + 1;
  return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(ctx, text, x, y, maxW, lineH) {
  let line = '';
  for (const word of text.split(' ')) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineH;
    } else line = test;
  }
  ctx.fillText(line, x, y);
}

function drawScreen(accents, courses) {
  return (ctx, w, h, state = 'new', ci = 0) => {
    if (state === 'new') {
      ctx.fillStyle = '#0f1b3d';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fff';
      ctx.font = '800 64px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ABELOV', w / 2, h / 2 - 16);
      [accents.sales, accents.engineering, accents.academy].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(w / 2 - 90 + i * 62, h / 2 + 34, 54, 8);
      });
    } else if (state === 'cracked') {
      ctx.fillStyle = '#11151c';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2.5;
      const cx = w * 0.62;
      const cy = h * 0.4;
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2 + 0.3;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        let px = cx;
        let py = cy;
        for (let s = 0; s < 4; s++) {
          px += Math.cos(a + Math.sin(i * 7 + s) * 0.5) * (40 + s * 25);
          py += Math.sin(a + Math.cos(i * 3 + s) * 0.5) * (40 + s * 25);
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    } else if (state === 'fixed') {
      ctx.fillStyle = accents.academy;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w / 2 - 60, h / 2 - 10);
      ctx.lineTo(w / 2 - 15, h / 2 + 35);
      ctx.lineTo(w / 2 + 70, h / 2 - 55);
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = '700 34px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Repaired', w / 2, h - 50);
    } else {
      ctx.fillStyle = '#0d1220';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = accents.academy;
      ctx.fillRect(0, 0, w, 10);
      ctx.fillStyle = '#fff';
      ctx.font = '700 26px system-ui, sans-serif';
      ctx.fillText(courses[ci]?.title ?? '', 24, 52);
      const cols = ['#7dd3fc', '#fca5a5', '#fde68a', '#a7f3d0', '#c4b5fd'];
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = cols[(i + ci) % cols.length];
        const indent = ((i * 37 + ci * 11) % 3) * 26;
        ctx.fillRect(24 + indent, 88 + i * 30, 120 + ((i * 53 + ci * 29) % 240), 12);
      }
    }
  };
}
