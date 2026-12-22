import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

// ---------- Content ----------
const chips = (a) => `<div class="chips">${a.map((x) => `<span class="chip">${x}</span>`).join('')}</div>`;
const PROJECTS = [
  ['Vulnerability management', 'CVEHawk', 'Upload an Nmap XML scan and get the known CVEs for every detected service, matched through the NVD API by CPE. Filter by CVSS score and export to Markdown.', ['Python', 'FastAPI', 'PostgreSQL', 'NVD API'], 'https://github.com/nicolinastefan/cvehawk'],
  ['Detection', 'LogSentry', 'Command-line tool that parses SSH auth logs and web access logs to spot brute-force attempts and scanning activity. Pure Python, no dependencies.', ['Python', 'CLI'], 'https://github.com/nicolinastefan/logsentry'],
  ['Pentest reporting', 'ScanScribe', 'Parses Nmap XML, stores the findings in PostgreSQL and turns them into a draft penetration test report.', ['Python', 'FastAPI', 'PostgreSQL', 'LLM']],
  ['Blue team', 'Wazuh SIEM lab', 'Single-node Wazuh SIEM for a fictional company network, with agents on Windows 11, Debian and AlmaLinux, plus Sysmon, PowerShell logging and auditd. Tested against a written test plan.', ['Wazuh', 'Sysmon', 'auditd', 'VMware']],
  ['Forensics', 'FSEvents timeline parser', 'Builds a timeline of file system activity from macOS FSEvents logs.', ['Python', 'macOS forensics']],
  ['Forensics', 'EVTX triage tool', 'Pulls the interesting events out of Windows event logs for a quick first look during an investigation.', ['Python', 'Windows forensics']],
];
const SKILLS = [
  ['Systems & networks', ['Linux', 'Windows', 'Active Directory', 'TCP/IP', 'DNS']],
  ['Offensive', ['Nmap', 'Burp Suite', 'Metasploit']],
  ['Defensive & forensics', ['Wireshark', 'Wazuh', 'Elastic/Kibana', 'Sysmon', 'Honeypots']],
  ['Reverse engineering & dev', ['Ghidra', 'x64dbg', 'PE-bear', 'Python', 'FastAPI', 'PostgreSQL']],
];
const SECTIONS = {
  projects: { kicker: 'Porsche 911 GT3 RS', title: 'Projects', html: PROJECTS.map(([k, n, d, s, l]) => `<div class="card"><p class="k">${k}</p><h3>${n}</h3><p>${d}</p>${chips(s)}${l ? `<a class="more" href="${l}">View on GitHub &rarr;</a>` : ''}</div>`).join('') },
  skills: { kicker: 'Brabus G900 Rocket Edition', title: 'Skills & certifications', html: SKILLS.map(([t, c]) => `<div class="card"><h3>${t}</h3>${chips(c)}</div>`).join('') + `<h4>Certifications</h4><div class="card"><p class="k">Cisco</p><h3>CyberOps Associate</h3><p>Security monitoring, host and network analysis, and incident response basics.</p></div><h4>Languages</h4><p>Romanian (native), English (fluent), Italian (intermediate), Russian and Spanish (basic). Currently learning Dutch.</p>` },
  events: { kicker: 'Bentley Mulliner Batur', title: 'Events, hackathon & podcast', html: `<div class="card"><p class="k">8 December 2026 &middot; Tech &amp; Meet</p><h3>Securing the Media: Cybersecurity at a National Broadcaster</h3><p>If a device processes network traffic and has a web interface, it's a computer. Notes on exposed broadcast gear, hardcoded vendor passwords and embargoed footage.</p><a class="more" href="/events/securing-the-media-vrt/">Read reflection &rarr;</a></div><div class="card"><p class="k">Hackathon</p><h3>Coming soon</h3><p>Write-up and photos from the hackathon I take part in this academic year.</p></div><div class="card"><p class="k">Podcast</p><h3>Coming soon</h3><p>A conversation with someone working in cybersecurity.</p></div>` },
  about: { kicker: 'Lexus LX700h · The finale', title: 'About me', html: `<p>I'm Nicolina, a cybersecurity student at Howest University of Applied Sciences in Bruges, graduating in June 2027. I'm most interested in digital forensics and defensive security.</p><p>At Howest I work on penetration testing, web security, network security, security governance and datacenter virtualization. Outside of class I build small tools for problems I run into during labs, like parsing scans and logs.</p>` },
  built: { kicker: 'Behind the scenes', title: 'How I built this', html: `<p>This site is a static website hosted on GitHub Pages. The garage is a 3D scene drawn in the browser with three.js and WebGL.</p><ul><li>The cars are glTF models from Sketchfab, compressed with gltf-transform (meshopt geometry, WebP textures) from about 100 MB to about 8 MB.</li><li>The floor is a real-time mirror with a dark tint on top, which gives the polished showroom look.</li><li>Clicking a car uses raycasting: the click becomes a ray from the camera, and the first car it hits opens its section.</li><li>The camera moves are simple eased animations, and the scene stops drawing while a panel covers it, to save battery.</li></ul>` },
  credits: { kicker: '3D models', title: 'Credits', html: `<p><a href="https://sketchfab.com/3d-models/porsche-gt3-rs-e738eae819c34d19a31dd066c45e0f3d">Porsche GT3 RS</a> and <a href="https://sketchfab.com/3d-models/brabus-g900-rocket-edition-d760bc7f075345f3acf49c13c8fb3f1e">Brabus G900 Rocket Edition</a> by Black Snow, licensed <a href="http://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p><p><a href="https://sketchfab.com/3d-models/2023-bentley-mulliner-batur-fe97c93398a648cb96ef3acacea22a21">2023 Bentley Mulliner Batur</a> and <a href="https://sketchfab.com/3d-models/2025-lexus-lx700h-1dd2df7c68e74ca3a3ea83fb6c4bd1a2">2025 Lexus LX700h</a> by Ddiaz Design, licensed <a href="http://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>.</p><p>All four models were compressed for the web. The compressed Bentley and Lexus files are shared under the same CC BY-NC-SA 4.0 license.</p>` },
};
// side: -1 left, 1 right, 0 the centerpiece at the end of the aisle
const CARS = [
  { file: 'porsche.glb', name: 'Porsche 911 GT3 RS', section: 'projects', side: -1, z: -1.5 },
  { file: 'brabus.glb', name: 'Brabus G900', section: 'skills', side: -1, z: -11 },
  { file: 'bentley.glb', name: 'Bentley Batur', section: 'events', side: 1, z: -1.5 },
  { file: 'lexus.glb', name: 'Lexus LX700h', section: 'about', side: 0, z: -19.5, length: 5.9 },
];
const EMPTY_BAYS = [{ side: 1, z: -11 }];
const MODEL_DIR = new URL('models/', import.meta.url).href;
const ENV_URL = new URL('env/lobby.exr', import.meta.url).href;

// ---------- Setup ----------
const $ = (id) => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = () => innerWidth < 760;
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, small() ? 1.4 : 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.82;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090807);
scene.fog = new THREE.Fog(0x090807, 34, 80);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
new EXRLoader().load(ENV_URL, (t) => { t.mapping = THREE.EquirectangularReflectionMapping; scene.environment = pmrem.fromEquirectangular(t).texture; t.dispose(); }, undefined, () => {});
scene.environmentIntensity = 0.12; // rises as the lights come on

const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 140);
const GOLD = 0xcdb48c, WARM = 0xfff0d8;
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);

// Garage: aisle along z, door at z = FRONT, bays on both sides, centerpiece at the end
const FRONT = 10, BACK = -26, GW = 26, GH = 6.6, BAY_X = 7.4;
const OUT_POS = () => new THREE.Vector3(0, 2.3, small() ? 34 : 27);
const OUT_LOOK = new THREE.Vector3(0, 2.2, FRONT);
const EYE = 1.75;
const IN_POS = () => new THREE.Vector3(0, EYE, 8.6);
const IN_LOOK = new THREE.Vector3(0, 1.4, -14);

// ---------- Procedural textures ----------
function canvasTex(w, h, draw, repeat = [1, 1], color = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function noise(g, w, h, amt) {
  const d = g.getImageData(0, 0, w, h);
  for (let i = 0; i < d.data.length; i += 4) { const n = (Math.random() - 0.5) * amt; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; }
  g.putImageData(d, 0, 0);
}
function blotches(g, w, h, count, light, dark) {
  for (let i = 0; i < count; i++) {
    const x = Math.random() * w, y = Math.random() * h, r = 20 + Math.random() * w * 0.18;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, Math.random() < 0.5 ? light : dark); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
}
// polished concrete: colour, and a mask that breaks up the mirror like real wear
const concreteMap = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#8a8682'; g.fillRect(0, 0, w, h); blotches(g, w, h, 160, 'rgba(255,255,255,.07)', 'rgba(0,0,0,.09)'); noise(g, w, h, 18); }, [9, 9]);
const concreteMask = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e2e2e2'; g.fillRect(0, 0, w, h); blotches(g, w, h, 90, 'rgba(255,255,255,.25)', 'rgba(0,0,0,.22)'); noise(g, w, h, 30); }, [14, 14], false);
// fluted dark walnut for the walls
const fluteTex = (color) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = color ? '#3b2a1f' : '#808080'; g.fillRect(0, 0, w, h);
  const fw = 32;
  for (let x = 0; x < w; x += fw) {
    const gr = g.createLinearGradient(x, 0, x + fw, 0);
    gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(0.5, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(0,0,0,.55)');
    g.fillStyle = gr; g.fillRect(x, 0, fw, h);
  }
  if (color) {
    g.globalAlpha = 0.08; g.strokeStyle = '#000';
    for (let i = 0; i < 260; i++) { const x = Math.random() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 6, h * 0.3, x - 6, h * 0.6, x + 3, h); g.stroke(); }
    g.globalAlpha = 1; noise(g, w, h, 10);
  }
}, [1, 1], color);
const woodMap = fluteTex(true), woodBump = fluteTex(false);
const stoneMap = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#6f6a64'; g.fillRect(0, 0, w, h); blotches(g, w, h, 120, 'rgba(255,255,255,.06)', 'rgba(0,0,0,.1)'); noise(g, w, h, 26);
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3;
  for (let y = 0; y <= h; y += 256) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (let y = 0; y < h; y += 256) for (let x = (y / 256) % 2 ? 256 : 0; x <= w; x += 512) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 256); g.stroke(); }
}, [6, 2]);
// soft contact shadow under each car
const shadowTex = canvasTex(256, 256, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(0,0,0,.9)'); gr.addColorStop(0.55, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, [1, 1], false);

// ---------- Materials ----------
const mStone = new THREE.MeshStandardMaterial({ color: 0x55504a, map: stoneMap, roughness: 0.8 });
const mWall = new THREE.MeshStandardMaterial({ color: 0x1a1815, roughness: 0.85, side: THREE.DoubleSide });
const mCeil = new THREE.MeshStandardMaterial({ color: 0x24211d, roughness: 0.9, side: THREE.DoubleSide });
const woodMat = (rx, ry) => { const m = woodMap.clone(), b = woodBump.clone(); m.repeat.set(rx, ry); b.repeat.set(rx, ry); m.needsUpdate = b.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: m, bumpMap: b, bumpScale: 3, roughness: 0.55, color: 0xb59a82 }); };
const mPanel = woodMat(5, 1);
const mGold = new THREE.MeshBasicMaterial({ color: GOLD });
const mMetal = new THREE.MeshStandardMaterial({ color: 0x1d1b18, roughness: 0.3, metalness: 0.9 });
// interior light materials start dark and switch on one by one
const lights = []; // { mats:[], spots:[], at: 0..1 along the walk-in, on: 0 }
function lightGroup(at) { const g = { mats: [], spots: [], at, on: 0 }; lights.push(g); return g; }
function glow(g) { const m = new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: true }); g.mats.push(m); return m; }

// ---------- Floor: mirror with a dark polished tint ----------
const reflector = new Reflector(new THREE.PlaneGeometry(140, 140), {
  textureWidth: Math.floor(innerWidth * (small() ? 0.5 : 0.75)),
  textureHeight: Math.floor(innerHeight * (small() ? 0.5 : 0.75)),
  color: 0x5a5856,
});
reflector.rotation.x = -Math.PI / 2;
scene.add(reflector);
const tint = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshStandardMaterial({ color: 0x1e1a17, map: concreteMap, alphaMap: concreteMask, roughness: 0.32, metalness: 0.0, transparent: true, opacity: 0.93 }));
tint.rotation.x = -Math.PI / 2; tint.position.y = 0.003; tint.receiveShadow = true;
scene.add(tint);
// driveway outside: matte, so the outside reads as street and the inside as showroom
const drive = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ color: 0x121110, roughness: 0.75 }));
drive.rotation.x = -Math.PI / 2; drive.position.set(0, 0.005, FRONT + 20.3); drive.receiveShadow = true;
scene.add(drive);

// ---------- Facade and door ----------
const W = 40, H = 9, DW = 14, DH = 4.8, T = 0.5;
const side = (W - DW) / 2;
const fl = box(side, H, T, mStone); fl.position.set(-(DW / 2 + side / 2), H / 2, FRONT);
const fr = fl.clone(); fr.position.x *= -1;
const lintel = box(DW, H - DH, T, mStone); lintel.position.set(0, DH + (H - DH) / 2, FRONT);
scene.add(fl, fr, lintel);
[[DW + 0.3, 0.06, 0, DH + 0.03], [0.06, DH, -(DW / 2 + 0.12), DH / 2], [0.06, DH, DW / 2 + 0.12, DH / 2]].forEach(([w, h, x, y]) => {
  const f = box(w, h, 0.08, mGold); f.position.set(x, y, FRONT + T / 2 + 0.02); scene.add(f);
});
function signTexture() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#e8d6b6'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '500 150px "Cormorant Garamond", Georgia, serif';
  g.fillText('N I C O L I N A   S T E F A N', 1024, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const sign = new THREE.Mesh(new THREE.PlaneGeometry(11, 1.375), new THREE.MeshBasicMaterial({ map: signTexture(), transparent: true }));
sign.position.set(0, DH + 1.8, FRONT + T / 2 + 0.03);
scene.add(sign);
document.fonts?.ready.then(() => { sign.material.map = signTexture(); sign.material.needsUpdate = true; });
const lampM = new THREE.MeshBasicMaterial({ color: WARM });
[-1, 1].forEach((s) => {
  const x = s * (DW / 2 + 1.8);
  const lamp = box(0.5, 0.12, 0.25, lampM); lamp.position.set(x, DH + 0.6, FRONT + T / 2 + 0.13); scene.add(lamp);
  const sp = new THREE.SpotLight(WARM, 70, 13, Math.PI / 5, 0.7, 1.5);
  sp.position.set(x, DH + 0.5, FRONT + 0.8); sp.target.position.set(x, 0, FRONT + 1.4);
  scene.add(sp, sp.target);
});
const door = new THREE.Group();
const slatM = new THREE.MeshStandardMaterial({ color: 0x24211d, roughness: 0.4, metalness: 0.85 });
for (let i = 0; i < 12; i++) {
  const s = box(DW, DH / 12 - 0.02, 0.12, slatM); s.position.set(0, DH / 24 + i * (DH / 12), FRONT); door.add(s);
  const l = box(DW, 0.01, 0.01, mGold); l.position.set(0, (i + 1) * (DH / 12) - 0.01, FRONT + 0.07); door.add(l);
}
scene.add(door);
const leakM = new THREE.MeshBasicMaterial({ color: 0x4a4035 });
const leak = box(DW, 0.03, 0.05, leakM); leak.position.set(0, 0.02, FRONT + 0.1); scene.add(leak);

// ---------- Interior shell ----------
const depth = FRONT - BACK;
const wl = box(T, GH, depth, mWall); wl.position.set(-GW / 2, GH / 2, (FRONT + BACK) / 2);
const wr = wl.clone(); wr.position.x *= -1;
const ceil = box(GW, T, depth, mCeil); ceil.position.set(0, GH + T / 2, (FRONT + BACK) / 2);
const wb = box(GW, GH, T, woodMat(8, 1)); wb.position.set(0, GH / 2, BACK);
scene.add(wl, wr, ceil, wb);
// wall panels with vertical light slats between them
const slatsL = lightGroup(0.35);
for (let z = FRONT - 2; z > BACK + 1; z -= 3.2) {
  [-1, 1].forEach((s) => {
    const p = box(0.1, GH - 0.6, 3.05, mPanel); p.position.set(s * (GW / 2 - 0.3), GH / 2, z - 1.6); scene.add(p);
    const rv = box(0.12, GH - 0.6, 0.14, mMetal); rv.position.set(s * (GW / 2 - 0.3), GH / 2, z); scene.add(rv);
    const sl = box(0.03, GH - 0.9, 0.04, glow(slatsL)); sl.position.set(s * (GW / 2 - 0.37), GH / 2, z); scene.add(sl);
  });
}
// back wall behind the centerpiece: tall slats
const backG = lightGroup(0.75);
for (let i = -4; i <= 4; i++) {
  const s = box(0.04, GH - 1.4, 0.05, glow(backG)); s.position.set(i * 1.1, GH / 2, BACK + 0.3); scene.add(s);
}
[0.35, GH - 0.35].forEach((y) => { const s = box(10, 0.03, 0.05, glow(backG)); s.position.set(0, y, BACK + 0.3); scene.add(s); });
// ceiling: two light lines down the aisle, switching on front to back
const ceilGroups = [];
for (let k = 0; k < 7; k++) {
  const g = lightGroup(0.2 + k * 0.1); ceilGroups.push(g);
  const z = FRONT - 2 - k * ((depth - 4) / 7);
  [-1.4, 1.4].forEach((x) => {
    const L = (depth - 4) / 7 - 0.3, zz = z - (depth - 4) / 14;
    const hsg = box(0.22, 0.09, L + 0.06, mMetal); hsg.position.set(x, GH - 0.045, zz); scene.add(hsg);
    const s = box(0.14, 0.012, L, glow(g)); s.position.set(x, GH - 0.096, zz); scene.add(s);
  });
}
// floor LED lines along the aisle
const floorG = lightGroup(0.15);
[-2.8, 2.8].forEach((x) => {
  const s = box(0.04, 0.01, depth - 6, glow(floorG)); s.position.set(x, 0.012, (FRONT + BACK) / 2 + 2); scene.add(s);
});
scene.add(new THREE.HemisphereLight(0xfff3e4, 0x090807, 0.25));
const fill = new THREE.DirectionalLight(WARM, 0.5); fill.position.set(0, 6, 14); scene.add(fill);
const ambG = lightGroup(0.3);
const rimA = new THREE.DirectionalLight(GOLD, 0); rimA.position.set(-10, 5, -12); scene.add(rimA);
const rimB = new THREE.DirectionalLight(0xdfe6ef, 0); rimB.position.set(10, 5, -12); scene.add(rimB);
ambG.spots.push([rimA, 0.8], [rimB, 0.55]);

// ---------- Bays ----------
function bayMarks(x, z, w, d) {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.4 });
  [[w, 0.02, 0, d / 2], [w, 0.02, 0, -d / 2], [0.02, d, -w / 2, 0], [0.02, d, w / 2, 0]].forEach(([a, b, px, pz]) => {
    const l = box(a, 0.006, b, m); l.position.set(px, 0.01, pz); g.add(l);
  });
  g.position.set(x, 0, z); scene.add(g);
  return m;
}
function bay(car, i) {
  const center = car.side === 0;
  const pos = new THREE.Vector3(car.side * BAY_X, 0, car.z);
  const g = lightGroup(center ? 0.85 : 0.45 + (FRONT - car.z) / depth * 0.3);
  let ringM;
  const turn = new THREE.Group(); turn.position.copy(pos); scene.add(turn);
  if (center) {
    const plat = new THREE.Mesh(new THREE.CylinderGeometry(4, 4.1, 0.22, 96), mMetal); plat.position.set(pos.x, 0.11, pos.z); plat.receiveShadow = true; scene.add(plat);
    ringM = new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.6 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.06, 0.02, 8, 160), ringM); ring.rotation.x = Math.PI / 2; ring.position.set(pos.x, 0.22, pos.z); scene.add(ring);
    turn.position.y = 0.22;
  } else {
    ringM = bayMarks(pos.x, pos.z, 5.6, 3.2);
  }
  const spot = new THREE.SpotLight(WARM, 0, 18, Math.PI / (center ? 5.2 : 6), 0.55, 1.6);
  spot.position.set(pos.x, GH - 0.1, pos.z + 1); spot.target.position.copy(pos);
  spot.castShadow = !small() || center;
  spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0004; spot.shadow.radius = 5;
  scene.add(spot, spot.target);
  const base = center ? 170 : 105;
  g.spots.push([spot, base]);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(center ? 6 : 5.4, 2.6, center ? 6 : 3.4), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(pos.x, 1.3, pos.z); hit.userData.bay = i; scene.add(hit);
  return { pos, center, side: car.side, turn, ringM, spot, base, hit, height: 1.6, g };
}
const bays = CARS.map(bay);
EMPTY_BAYS.forEach((e) => {
  bayMarks(e.side * BAY_X, e.z, 5.6, 3.2);
  const g = lightGroup(0.6);
  const sp = new THREE.SpotLight(WARM, 0, 16, Math.PI / 6, 0.6, 1.6); sp.position.set(e.side * BAY_X, GH - 0.1, e.z + 1); sp.target.position.set(e.side * BAY_X, 0, e.z);
  scene.add(sp, sp.target); g.spots.push([sp, 70]);
});

// ---------- Cars ----------
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const got = new Array(CARS.length).fill(0), tot = new Array(CARS.length).fill(0);
function onProg(i, e) {
  got[i] = e.loaded; tot[i] = e.total || tot[i];
  const t = tot.reduce((a, b) => a + b, 0);
  if (t) $('load').textContent = `Loading the cars ${Math.min(99, Math.round((got.reduce((a, b) => a + b, 0) / t) * 100))}%`;
}
function place(gltf, car, b) {
  const root = gltf.scene;
  root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true; o.receiveShadow = true;
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (m && 'envMapIntensity' in m) m.envMapIntensity = 1.35; });
    }
  });
  const bx = new THREE.Box3().setFromObject(root), size = bx.getSize(new THREE.Vector3());
  root.scale.setScalar((car.length || 4.6) / Math.max(size.x, size.z));
  bx.setFromObject(root);
  const c = bx.getCenter(new THREE.Vector3());
  root.position.sub(new THREE.Vector3(c.x, bx.min.y, c.z));
  // every model's nose points along +z after this
  const holder = new THREE.Group(); holder.add(root);
  if (size.x > size.z) holder.rotation.y = Math.PI / 2;
  // parked nose-in toward the aisle, turned a little toward the door; the centerpiece faces the door
  b.turn.rotation.y = b.center ? 0.5 : (b.side < 0 ? Math.PI / 2 : -Math.PI / 2) + (b.side < 0 ? 0.35 : -0.35);
  const fp = new THREE.Box3().setFromObject(holder).getSize(new THREE.Vector3());
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(fp.x * 1.25, fp.z * 1.15), new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: shadowTex, transparent: true, depthWrite: false, opacity: 0.85 }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.012; holder.add(sh);
  b.turn.add(holder);
  b.height = new THREE.Box3().setFromObject(b.turn).max.y;
}
const ready = Promise.all(CARS.map((car, i) => new Promise((res, rej) => {
  loader.load(MODEL_DIR + car.file, (g) => { place(g, car, bays[i]); res(); }, (e) => onProg(i, e), rej);
})));

// ---------- Labels ----------
let state = 'outside', hover = -1, active = -1;
// walking: position on the floor, heading (yaw 0 looks down the aisle) and tilt
const me = { pos: new THREE.Vector3(), yaw: 0, pitch: -0.04, vel: new THREE.Vector3(), goal: null, saved: null };
const dirOf = (yaw, pitch) => new THREE.Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
const tags = CARS.map((car, i) => {
  const b = document.createElement('button');
  b.className = 'tag3d hide';
  b.innerHTML = `<b>${car.name}</b><span>${SECTIONS[car.section].title.split(/[ ,]/)[0]}</span>`;
  b.setAttribute('aria-label', `Open ${SECTIONS[car.section].title}`);
  b.onclick = () => openBay(i);
  b.onmouseenter = () => (hover = i); b.onmouseleave = () => (hover = -1);
  $('tags').appendChild(b);
  return b;
});
const v = new THREE.Vector3();
function placeTags() {
  const show = state === 'inside';
  bays.forEach((b, i) => {
    const t = tags[i];
    t.classList.toggle('hide', !show);
    if (!show) return;
    v.set(b.pos.x, b.height + 0.5, b.pos.z).project(camera);
    t.style.left = `${((v.x + 1) / 2) * innerWidth}px`;
    t.style.top = `${((1 - v.y) / 2) * innerHeight}px`;
    t.style.visibility = v.z < 1 ? 'visible' : 'hidden';
    t.classList.toggle('on', hover === i);
  });
}

// ---------- Camera ----------
const look = new THREE.Vector3();
let path = null; // { from, to, lookFrom, lookTo, t, ms, done }
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function fly(pos, target, ms) {
  return new Promise((res) => {
    if (reduce || ms === 0) { camera.position.copy(pos); look.copy(target); path = null; return res(); }
    path = { from: camera.position.clone(), to: pos.clone(), lookFrom: look.clone(), lookTo: target.clone(), t: 0, ms, done: res };
  });
}
camera.position.copy(OUT_POS()); look.copy(OUT_LOOK);

// ---------- Walk-in: door opens by itself, lights switch on, camera walks in ----------
let doorT = 0, doorTarget = 0, walk = 0, walkOn = false;
const WALK_MS = 5200;
function finishInside() {
  walkOn = false; walk = 1; doorTarget = 1; doorT = 1;
  lights.forEach((l) => (l.on = 1));
  camera.position.copy(IN_POS()); look.copy(IN_LOOK); path = null;
  me.pos.copy(IN_POS()); me.yaw = 0; me.pitch = Math.atan2(IN_LOOK.y - EYE, IN_POS().z - IN_LOOK.z); me.vel.set(0, 0, 0);
  state = 'inside';
  $('intro').classList.add('hide');
  ['top', 'hint', 'creditsBtn'].forEach((id) => $(id).classList.remove('hide'));
  canvas.classList.add('grab');
}
function skip() { if (state === 'outside' || state === 'entering') { if (state === 'outside' && !loadedAll) return; finishInside(); } }
let loadedAll = false;
ready.then(() => {
  loadedAll = true;
  $('load').textContent = 'Click or scroll to skip';
  if (reduce) return finishInside();
  state = 'entering';
  doorTarget = 1;
  setTimeout(() => { if (state === 'entering') walkOn = true; }, 900);
}).catch((e) => { console.error(e); $('load').textContent = 'A car did not load. Refresh the page to try again.'; });
const keys = new Set();
addEventListener('wheel', (e) => {
  if (state === 'entering') return skip();
  if (state !== 'inside' || e.target.closest('.panel')) return;
  // pinch on a trackpad arrives as a wheel event with ctrlKey: zoom the view instead of walking
  if (e.ctrlKey) { e.preventDefault(); zoom = THREE.MathUtils.clamp(zoom + e.deltaY * 0.01, -1, 1); return; }
  // scroll walks a small step per notch; trackpad momentum can't build up speed
  const px = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
  const step = THREE.MathUtils.clamp(-px * 0.006, -0.5, 0.5);
  const base = me.goal || me.pos.clone();
  const next = base.clone().addScaledVector(dirOf(me.yaw, 0), step);
  // never let queued steps run more than 2.5 m ahead
  if (next.distanceTo(me.pos) > 2.5) next.copy(me.pos).addScaledVector(next.clone().sub(me.pos).normalize(), 2.5);
  collide(next);
  me.goal = next.setY(EYE); me.vel.multiplyScalar(0.5);
}, { passive: false });
addEventListener('keydown', (e) => {
  if (state === 'entering' && ['Enter', ' ', 'Escape', 'ArrowDown'].includes(e.key)) skip();
  else if (e.key === 'Escape') closePanel();
  else if (state === 'inside' && !e.target.closest?.('input,textarea')) { keys.add(e.key.toLowerCase()); if (e.key.startsWith('Arrow')) e.preventDefault(); }
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());
const walkFrom = new THREE.Vector3(), walkLookFrom = new THREE.Vector3();

// ---------- Panels ----------
const panel = $('panel');
function showPanel(key) {
  const s = SECTIONS[key];
  $('pKicker').textContent = s.kicker; $('pTitle').textContent = s.title; $('pBody').innerHTML = s.html;
  $('pBody').scrollTop = 0;
  panel.classList.add('open'); panel.setAttribute('aria-hidden', 'false');
  $('close').focus({ preventScroll: true });
}
async function openBay(i) {
  if (state !== 'inside' && state !== 'focus') return;
  if (state === 'inside') { me.saved = { pos: me.pos.clone(), yaw: me.yaw, pitch: me.pitch }; look.copy(me.pos).add(dirOf(me.yaw, me.pitch).multiplyScalar(10)); }
  state = 'focus'; active = i; hover = -1; me.vel.set(0, 0, 0); me.goal = null;
  $('hint').classList.add('hide');
  const b = bays[i];
  let pos, target;
  if (b.center) {
    pos = new THREE.Vector3(0, 2.3, b.pos.z + (small() ? 11 : 9));
    target = b.pos.clone().setY(1.0);
  } else {
    pos = new THREE.Vector3(b.pos.x - b.side * (small() ? 7 : 5.6), 1.9, b.pos.z + (small() ? 4.5 : 3.6));
    target = b.pos.clone().setY(0.8);
  }
  showPanel(CARS[i].section);
  await fly(pos, target, 1300);
}
function openSection(key) {
  const i = CARS.findIndex((c) => c.section === key);
  if (i >= 0) return openBay(i);
  if (state === 'inside' || state === 'focus') showPanel(key);
}
async function closePanel() {
  if (!panel.classList.contains('open')) return;
  panel.classList.remove('open'); panel.setAttribute('aria-hidden', 'true');
  if (state === 'focus') {
    active = -1;
    const back = me.saved || { pos: IN_POS(), yaw: 0, pitch: -0.04 };
    await fly(back.pos, back.pos.clone().add(dirOf(back.yaw, back.pitch).multiplyScalar(10)), 1200);
    me.pos.copy(back.pos); me.yaw = back.yaw; me.pitch = back.pitch;
    state = 'inside';
    $('hint').classList.remove('hide');
  }
}
$('close').onclick = closePanel;
$('creditsBtn').onclick = () => { if (state === 'focus') closePanel().then(() => showPanel('credits')); else showPanel('credits'); };
$('home').onclick = closePanel;
$('links').innerHTML = [['projects', 'Projects'], ['skills', 'Skills'], ['events', 'Events'], ['about', 'About'], ['built', 'How I built this']].map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('');
$('links').onclick = (e) => { const k = e.target.dataset?.k; if (k) openSection(k); };

// ---------- Pointer ----------
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let down = null;
function pick(e) {
  ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const h = ray.intersectObjects(bays.map((b) => b.hit), false)[0];
  return h ? h.object.userData.bay : -1;
}
canvas.addEventListener('pointerdown', (e) => {
  if (state === 'entering') { skip(); return; }
  down = { x: e.clientX, y: e.clientY, yaw: me.yaw, pitch: me.pitch, moved: false }; canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (down) {
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) down.moved = true;
    if (state === 'inside' && down.moved) {
      me.yaw = down.yaw + dx * 0.0042;
      me.pitch = THREE.MathUtils.clamp(down.pitch + dy * 0.003, -0.55, 0.4);
    }
    return;
  }
  if (state === 'inside' && e.pointerType === 'mouse') { hover = pick(e); canvas.classList.toggle('point', hover >= 0); }
});
canvas.addEventListener('pointerup', (e) => {
  const click = down && !down.moved; down = null;
  if (!click) return;
  if (state === 'inside') {
    const i = pick(e);
    if (i >= 0) return openBay(i);
    // walk to the spot on the floor that was clicked
    const hit = new THREE.Vector3();
    if (ray.ray.intersectPlane(floorPlane, hit) && hit.distanceTo(me.pos) < 30) { me.goal = hit.setY(EYE); me.vel.set(0, 0, 0); }
  }
  else if (state === 'focus') closePanel();
});
canvas.addEventListener('pointerleave', () => { if (!down) hover = -1; });

// ---------- Post-processing: ambient occlusion, bloom, vignette and grain ----------
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: small() ? 0 : 4 }));
composer.addPass(new RenderPass(scene, camera));
let gtao = null;
if (!small()) {
  gtao = new GTAOPass(scene, camera, innerWidth, innerHeight);
  gtao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.5, thickness: 1.2, scale: 1.1 });
  gtao.blendIntensity = 0.85;
  composer.addPass(gtao);
}
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), small() ? 0.28 : 0.35, 0.35, 2.2);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = vUv - 0.5;
      c.rgb *= mix(1.0, 0.62, smoothstep(0.25, 0.85, dot(d, d) * 2.2));
      c.rgb += (h(vUv * 900.0 + time) - 0.5) * 0.025;
      gl_FragColor = c; }`,
});
composer.addPass(grade);

// ---------- Loop ----------
let baseFov = 52;
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  if (typeof composer !== 'undefined') { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(innerWidth, innerHeight); }
  camera.aspect = innerWidth / innerHeight;
  baseFov = innerWidth / innerHeight < 0.8 ? 66 : 52; camera.fov = baseFov;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
const clock = new THREE.Clock();
const aim = new THREE.Vector3();
let stepT = 0, zoom = 0;
// keep the visitor inside the walls and out of the cars
function collide(p) {
  p.x = THREE.MathUtils.clamp(p.x, -GW / 2 + 1, GW / 2 - 1);
  p.z = THREE.MathUtils.clamp(p.z, BACK + 1.2, FRONT - 0.8);
  bays.forEach((b) => {
    if (b.center) {
      const d = new THREE.Vector3(p.x - b.pos.x, 0, p.z - b.pos.z), L = d.length(), min = 4.8;
      if (L < min) { if (L < 1e-3) d.set(0, 0, 1); p.x = b.pos.x + (d.x / (L || 1)) * min; p.z = b.pos.z + (d.z / (L || 1)) * min; }
    } else {
      const hx = 3.4, hz = 2.4, dx = p.x - b.pos.x, dz = p.z - b.pos.z;
      if (Math.abs(dx) < hx && Math.abs(dz) < hz) {
        if (hx - Math.abs(dx) < hz - Math.abs(dz)) p.x = b.pos.x + Math.sign(dx || 1) * hx; else p.z = b.pos.z + Math.sign(dz || 1) * hz;
      }
    }
  });
}
let shift = 0;
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  // door
  doorT += (doorTarget - doorT) * Math.min(1, dt * 1.6);
  door.position.y = doorT * (DH + 0.1);
  leakM.color.setRGB(0.29 + doorT * 0.6, 0.25 + doorT * 0.55, 0.21 + doorT * 0.5);
  // walk in along a gentle path; lights switch on as you pass them
  if (walkOn && walk < 1) {
    if (walk === 0) { walkFrom.copy(camera.position); walkLookFrom.copy(look); }
    walk = Math.min(1, walk + (dt * 1000) / WALK_MS);
    const k = ease(walk);
    camera.position.lerpVectors(walkFrom, IN_POS(), k);
    camera.position.y += Math.sin(walk * Math.PI) * 0.25;
    look.lerpVectors(walkLookFrom, IN_LOOK, Math.min(1, k * 1.2));
    if (walk === 1) finishInside();
  }
  const progress = state === 'entering' ? Math.max(doorT * 0.25, walk) : state === 'outside' ? 0 : 1;
  lights.forEach((l) => {
    const target = progress >= l.at ? 1 : 0;
    l.on += (target - l.on) * Math.min(1, dt * (target ? 5 : 2));
    // a quick flicker as each light strikes
    const f = l.on > 0.05 && l.on < 0.7 ? (Math.sin(performance.now() * 0.06 + l.at * 40) > 0.2 ? 1 : 0.45) : 1;
    const c = l.on * f;
    l.mats.forEach((m) => m.color.setRGB(c * 3, c * 2.8, c * 2.45));
    l.spots.forEach(([s, base]) => { s.intensity = base * c; });
  });
  scene.environmentIntensity = 0.06 + 0.22 * (state === 'outside' ? 0 : progress);
  // camera fly
  if (path) {
    path.t = Math.min(1, path.t + (dt * 1000) / path.ms);
    const k = ease(path.t);
    camera.position.lerpVectors(path.from, path.to, k);
    look.lerpVectors(path.lookFrom, path.lookTo, k);
    if (path.t === 1) { const d = path.done; path = null; d(); }
  }
  const fov = baseFov * (1 + zoom * 0.45);
  if (Math.abs(camera.fov - fov) > 0.01) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 8); camera.updateProjectionMatrix(); }
  if (state === 'inside' && !path) {
    // keys: W/S or up/down walk, A/D or left/right strafe
    const f = dirOf(me.yaw, 0), r = new THREE.Vector3(-f.z, 0, f.x), acc = new THREE.Vector3();
    if (keys.has('w') || keys.has('arrowup')) acc.add(f);
    if (keys.has('s') || keys.has('arrowdown')) acc.sub(f);
    if (keys.has('d') || keys.has('arrowright')) acc.add(r);
    if (keys.has('a') || keys.has('arrowleft')) acc.sub(r);
    if (acc.lengthSq()) { me.goal = null; me.vel.addScaledVector(acc.normalize(), dt * 26); }
    if (me.goal) {
      const to = me.goal.clone().sub(me.pos).setY(0), d = to.length();
      if (d < 0.03) { me.goal = null; me.vel.set(0, 0, 0); }
      else { me.vel.copy(to.normalize().multiplyScalar(Math.min(4.5, d * 3.2))); }
    }
    const sp = me.vel.length(); if (sp > 5.5) me.vel.multiplyScalar(5.5 / sp);
    me.pos.addScaledVector(me.vel, dt);
    me.vel.multiplyScalar(Math.pow(0.02, dt));
    collide(me.pos);
    const moving = me.vel.length();
    stepT += dt * moving * 1.6;
    camera.position.copy(me.pos); camera.position.y = EYE + Math.sin(stepT * 2) * 0.025 * Math.min(1, moving);
    camera.lookAt(aim.copy(camera.position).add(dirOf(me.yaw, me.pitch)));
  } else {
    camera.lookAt(look);
  }
  // bays
  bays.forEach((b, i) => {
    const on = i === hover || i === active;
    b.ringM.opacity += ((on ? 1 : b.center ? 0.6 : 0.4) - b.ringM.opacity) * Math.min(1, dt * 6);
    b.spot.intensity *= on ? 1.35 : 1;
    if (b.center && !reduce) b.turn.rotation.y += dt * 0.12;
  });
  // keep the focused car beside the panel
  shift += ((panel.classList.contains('open') ? 1 : 0) - shift) * Math.min(1, dt * 4);
  if (shift > 0.001) {
    const r = panel.getBoundingClientRect();
    camera.setViewOffset(innerWidth, innerHeight, small() ? 0 : (r.width / 2) * shift, small() ? (r.height / 2) * shift : 0, innerWidth, innerHeight);
  } else if (camera.view && camera.view.enabled) camera.clearViewOffset();
  placeTags();
  grade.uniforms.time.value = (grade.uniforms.time.value + 1) % 1000;
  composer.render(dt);
});
