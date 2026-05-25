import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  continents,
  cities,
  flightPaths,
  getCityByName,
  pulseCityNames,
  chennaiDistricts,
} from './worldData.js';

gsap.registerPlugin(ScrollTrigger);

// ───────────────────────────────────────────────────────
// SMOOTH SCROLL (lightweight Lenis-style implementation)
// ───────────────────────────────────────────────────────
class SmoothScroll {
  constructor({ lerp = 0.08 } = {}) {
    this.lerp = lerp;
    this.target = window.scrollY;
    this.current = window.scrollY;
    this.rafId = null;
    this.enabled = true;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.enabled = false;
      return;
    }

    document.body.style.minHeight = '100vh';
    window.addEventListener('wheel', this.onWheel.bind(this), { passive: false });
    window.addEventListener('touchmove', () => { this.target = window.scrollY; }, { passive: true });
    window.addEventListener('keydown', this.onKey.bind(this));
    window.addEventListener('resize', () => { this.target = window.scrollY; });

    this.update();
  }

  onWheel(e) {
    if (!this.enabled) return;
    e.preventDefault();
    const max = document.documentElement.scrollHeight - window.innerHeight;
    this.target = Math.max(0, Math.min(max, this.target + e.deltaY));
  }

  onKey(e) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const step = window.innerHeight * 0.85;
    const small = 60;
    if (e.key === 'PageDown' || e.key === ' ') {
      this.target = Math.min(max, this.target + step); e.preventDefault();
    } else if (e.key === 'PageUp') {
      this.target = Math.max(0, this.target - step); e.preventDefault();
    } else if (e.key === 'ArrowDown') {
      this.target = Math.min(max, this.target + small);
    } else if (e.key === 'ArrowUp') {
      this.target = Math.max(0, this.target - small);
    } else if (e.key === 'Home') {
      this.target = 0;
    } else if (e.key === 'End') {
      this.target = max;
    }
  }

  update() {
    this.current += (this.target - this.current) * this.lerp;
    if (Math.abs(this.target - this.current) < 0.5) this.current = this.target;
    window.scrollTo(0, this.current);
    ScrollTrigger.update();
    this.rafId = requestAnimationFrame(this.update.bind(this));
  }
}

// ───────────────────────────────────────────────────────
// HELPERS
// ───────────────────────────────────────────────────────
function latLonToVec3(lat, lon, radius = 1) {
  const phi = (90 - lat) * Math.PI / 180;
  const theta = (lon + 180) * Math.PI / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function pointInPolygon(pt, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [yi, xi] = polygon[i];
    const [yj, xj] = polygon[j];
    const intersect = ((yi > pt[0]) !== (yj > pt[0])) &&
      (pt[1] < (xj - xi) * (pt[0] - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function isLand(lat, lon) {
  for (const poly of Object.values(continents)) {
    if (pointInPolygon([lat, lon], poly)) return true;
  }
  return false;
}

// ───────────────────────────────────────────────────────
// WORLD MAP TEXTURE (dot-mapped continents, premium style)
// ───────────────────────────────────────────────────────
function createWorldDotTexture(width = 2048, height = 1024, opts = {}) {
  const {
    bg = '#060A14',
    dotColor = 'rgba(140, 170, 220, 0.7)',
    dotRadius = 2.2,
    spacing = 1.7,
  } = opts;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = dotColor;
  const stepLat = spacing;
  const stepLon = spacing;
  for (let lat = -56; lat <= 78; lat += stepLat) {
    const cosLat = Math.cos(lat * Math.PI / 180);
    const lonStep = stepLon / Math.max(0.2, cosLat);
    for (let lon = -180; lon <= 180; lon += lonStep) {
      if (isLand(lat, lon)) {
        const x = ((lon + 180) / 360) * width;
        const y = ((90 - lat) / 180) * height;
        ctx.beginPath();
        ctx.arc(x, y, dotRadius * (0.7 + cosLat * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  return canvas;
}

// ───────────────────────────────────────────────────────
// 2D GLOBE FALLBACK (when WebGL is unavailable)
// ───────────────────────────────────────────────────────
function initGlobeFallback(container) {
  const canvas = document.createElement('canvas');
  const dpr = Math.min(window.devicePixelRatio, 2);
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  function setSize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  setSize();
  window.addEventListener('resize', setSize);

  const dotMap = createWorldDotTexture(2048, 1024, {
    bg: 'rgba(0,0,0,0)',
    dotColor: 'rgba(165, 195, 235, 0.75)',
    dotRadius: 2,
    spacing: 1.8,
  });

  let rot = 0;
  function draw() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2, cy = h / 2;
    const r = Math.min(w, h) * 0.42;

    // Glow
    const glow = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, r * 1.4);
    glow.addColorStop(0, 'rgba(59,130,246,0.05)');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#0A1024';
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    const shift = (rot / (Math.PI * 2)) * dotMap.width;
    ctx.drawImage(dotMap, -shift + cx - r, cy - r, r * 2, r * 2);
    ctx.drawImage(dotMap, -shift + dotMap.width + cx - r, cy - r, r * 2, r * 2);
    ctx.restore();

    // Rim atmosphere
    const rim = ctx.createRadialGradient(cx, cy, r * 0.94, cx, cy, r * 1.08);
    rim.addColorStop(0, 'rgba(59,130,246,0)');
    rim.addColorStop(0.5, 'rgba(59,130,246,0.4)');
    rim.addColorStop(1, 'rgba(59,130,246,0)');
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.08, 0, Math.PI * 2);
    ctx.fill();

    rot += 0.002;
    requestAnimationFrame(draw);
  }
  draw();
}

// ───────────────────────────────────────────────────────
// THREE.JS GLOBE — real continents, real cities, real arcs
// ───────────────────────────────────────────────────────
function initGlobe() {
  const container = document.getElementById('hero-globe');
  if (!container) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  } catch (err) {
    console.warn('WebGL unavailable — falling back to 2D globe.', err);
    initGlobeFallback(container);
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 1000);
  camera.position.z = 3.1;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  // Globe group — easier to rotate all together
  const globeGroup = new THREE.Group();
  scene.add(globeGroup);

  // Dark globe sphere
  const sphereGeo = new THREE.SphereGeometry(1, 96, 96);
  const sphereMat = new THREE.MeshBasicMaterial({
    color: 0x0A1024,
    transparent: true,
    opacity: 0.96,
  });
  const sphere = new THREE.Mesh(sphereGeo, sphereMat);
  globeGroup.add(sphere);

  // World map dot texture
  const dotCanvas = createWorldDotTexture(2048, 1024, {
    bg: 'rgba(0,0,0,0)',
    dotColor: 'rgba(165, 195, 235, 0.85)',
    dotRadius: 2.5,
    spacing: 1.6,
  });
  const dotTexture = new THREE.CanvasTexture(dotCanvas);
  dotTexture.anisotropy = 4;
  const mapGeo = new THREE.SphereGeometry(1.001, 96, 96);
  const mapMat = new THREE.MeshBasicMaterial({
    map: dotTexture,
    transparent: true,
    depthWrite: false,
  });
  const mapMesh = new THREE.Mesh(mapGeo, mapMat);
  globeGroup.add(mapMesh);

  // Atmosphere — Fresnel rim glow
  const atmosGeo = new THREE.SphereGeometry(1.08, 64, 64);
  const atmosMat = new THREE.ShaderMaterial({
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 wp = modelViewMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      void main() {
        vec3 viewDir = normalize(-vWorldPos);
        float fres = pow(1.0 - dot(vNormal, viewDir), 2.6);
        vec3 atmoColor = mix(vec3(0.20, 0.55, 1.0), vec3(0.0, 0.78, 0.85), fres * 0.5);
        gl_FragColor = vec4(atmoColor, fres * 0.85);
      }
    `,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  const atmos = new THREE.Mesh(atmosGeo, atmosMat);
  globeGroup.add(atmos);

  // City dots — real coordinates
  const cityPositions = [];
  const cityColors = [];
  const featuredCity = new Set(pulseCityNames);
  cities.forEach(c => {
    const v = latLonToVec3(c.lat, c.lon, 1.012);
    cityPositions.push(v.x, v.y, v.z);
    const isFeatured = featuredCity.has(c.name);
    if (isFeatured) {
      cityColors.push(0.0, 0.78, 0.65);
    } else {
      cityColors.push(1.0, 0.55, 0.0);
    }
  });
  const cityGeo = new THREE.BufferGeometry();
  cityGeo.setAttribute('position', new THREE.Float32BufferAttribute(cityPositions, 3));
  cityGeo.setAttribute('color', new THREE.Float32BufferAttribute(cityColors, 3));
  const cityMat = new THREE.PointsMaterial({
    size: 0.022,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  });
  const cityPoints = new THREE.Points(cityGeo, cityMat);
  globeGroup.add(cityPoints);

  // Halo dots — soft glow around featured cities
  const haloMat = new THREE.PointsMaterial({
    size: 0.06,
    sizeAttenuation: true,
    color: 0x00C9A7,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const haloPositions = [];
  cities.forEach(c => {
    if (featuredCity.has(c.name)) {
      const v = latLonToVec3(c.lat, c.lon, 1.014);
      haloPositions.push(v.x, v.y, v.z);
    }
  });
  const haloGeo = new THREE.BufferGeometry();
  haloGeo.setAttribute('position', new THREE.Float32BufferAttribute(haloPositions, 3));
  const haloPoints = new THREE.Points(haloGeo, haloMat);
  globeGroup.add(haloPoints);

  // Great-circle flight arcs between real cities
  const arcs = [];
  flightPaths.forEach((pair, idx) => {
    const a = getCityByName(pair[0]);
    const b = getCityByName(pair[1]);
    if (!a || !b) return;

    const v1 = latLonToVec3(a.lat, a.lon, 1);
    const v2 = latLonToVec3(b.lat, b.lon, 1);

    const segments = 64;
    const points = [];
    const dist = v1.distanceTo(v2);
    const maxLift = 0.12 + Math.min(0.42, dist * 0.36);
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const p = new THREE.Vector3().lerpVectors(v1, v2, t).normalize();
      const lift = Math.sin(t * Math.PI) * maxLift;
      p.multiplyScalar(1 + lift);
      points.push(p);
    }
    const curve = new THREE.CatmullRomCurve3(points);
    const tubeGeo = new THREE.TubeGeometry(curve, 96, 0.0035, 6, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: idx % 3 === 0 ? 0x00C9A7 : 0xFF8C00,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    globeGroup.add(tube);

    // Animated traveling pulse along the arc
    const pulseGeo = new THREE.SphereGeometry(0.014, 12, 12);
    const pulseMat = new THREE.MeshBasicMaterial({
      color: 0xFFFFFF,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
    });
    const pulse = new THREE.Mesh(pulseGeo, pulseMat);
    globeGroup.add(pulse);

    arcs.push({ curve, pulse, speed: 0.0008 + Math.random() * 0.0012, t: Math.random() });
  });

  // Stars (deep background)
  const starCount = 6000;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const phi = Math.acos(2 * Math.random() - 1);
    const theta = Math.random() * Math.PI * 2;
    const r = 60 + Math.random() * 40;
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    starPositions[i * 3 + 2] = r * Math.cos(phi);
    const c = 0.5 + Math.random() * 0.5;
    starColors[i * 3] = c;
    starColors[i * 3 + 1] = c;
    starColors[i * 3 + 2] = c * (0.9 + Math.random() * 0.1);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starMat = new THREE.PointsMaterial({
    size: 0.12,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Lights — subtle key + rim
  const ambient = new THREE.AmbientLight(0x445577, 0.5);
  scene.add(ambient);
  const keyLight = new THREE.DirectionalLight(0xffffff, 0.6);
  keyLight.position.set(3, 2, 4);
  scene.add(keyLight);

  // Interaction
  let mouseX = 0, mouseY = 0;
  let scrollRotY = 0;
  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // Initial tilt — show Eurasia
  globeGroup.rotation.y = -0.9;
  globeGroup.rotation.x = 0.25;

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = clock.getDelta();
    const t = clock.getElapsedTime();

    // Idle slow spin + mouse parallax
    const targetRotX = mouseY * 0.14 + 0.25;
    const targetRotY = mouseX * 0.18 - 0.9 + scrollRotY;
    globeGroup.rotation.x += (targetRotX - globeGroup.rotation.x) * 0.04;
    globeGroup.rotation.y += (targetRotY - globeGroup.rotation.y) * 0.05;
    globeGroup.rotation.y += dt * 0.04; // continuous gentle spin

    stars.rotation.y += dt * 0.008;

    // Pulse halo dots
    const pulseScale = 1.0 + Math.sin(t * 1.8) * 0.3;
    haloPoints.material.size = 0.06 * pulseScale;
    haloPoints.material.opacity = 0.35 + Math.sin(t * 1.8) * 0.15;

    // Move pulses along arcs
    arcs.forEach(a => {
      a.t += a.speed * (1 + dt * 0);
      if (a.t > 1) a.t = 0;
      const p = a.curve.getPoint(a.t);
      a.pulse.position.copy(p);
      const fade = Math.sin(a.t * Math.PI);
      a.pulse.material.opacity = fade;
      a.pulse.scale.setScalar(0.7 + fade * 0.6);
    });

    renderer.render(scene, camera);
  }
  animate();

  ScrollTrigger.create({
    trigger: '#hero',
    start: 'top top',
    end: 'bottom top',
    scrub: 1.5,
    onUpdate: (self) => {
      scrollRotY = self.progress * 1.0;
    }
  });
}

// ───────────────────────────────────────────────────────
// HERO ENTRANCE
// ───────────────────────────────────────────────────────
function heroEntrance() {
  const words = document.querySelectorAll('.hero-headline .word');
  gsap.from(words, {
    y: 50, opacity: 0,
    duration: 0.9,
    stagger: 0.06,
    ease: 'power3.out',
    delay: 0.35,
  });

  gsap.from('.hero-badge', {
    opacity: 0, y: 10,
    duration: 0.6, delay: 0.1, ease: 'power2.out',
  });

  gsap.from('.hero-sub', {
    opacity: 0, y: 20, duration: 0.8,
    delay: 0.95, ease: 'power2.out',
  });

  gsap.from('.hero-actions', {
    opacity: 0, y: 20, duration: 0.8,
    delay: 1.2, ease: 'power2.out',
  });

  const pills = document.querySelectorAll('.stat-pill');
  gsap.from(pills, {
    y: 20, opacity: 0,
    duration: 0.7,
    stagger: 0.1,
    ease: 'power2.out',
    delay: 1.5,
  });

  pills.forEach((pill, i) => {
    gsap.to(pill, {
      y: -8, duration: 3 + i * 0.4,
      yoyo: true, repeat: -1,
      ease: 'sine.inOut',
      delay: 2 + i * 0.2,
    });
  });
}

// ───────────────────────────────────────────────────────
// REALISTIC CITY MAP (Problem section)
// Genuine urban grid: arteries, blocks, minor streets, river curve
// ───────────────────────────────────────────────────────
function initCityMap() {
  const svg = document.getElementById('city-map');
  if (!svg) return;

  const W = 1200, H = 600;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const SVGNS = 'http://www.w3.org/2000/svg';
  const roads = [];

  function addPath(d, isMajor) {
    const p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke-width', isMajor ? '2.4' : '1.2');
    p.classList.add('road');
    if (isMajor) p.classList.add('road-major');
    svg.appendChild(p);
    const len = p.getTotalLength ? p.getTotalLength() : 1200;
    p.style.strokeDasharray = len;
    p.style.strokeDashoffset = len;
    roads.push({ el: p, len, major: isMajor });
    return p;
  }

  // Cluster center jitter for organic neighborhoods
  const districts = [
    { cx: 280, cy: 280, w: 320, h: 240, angle: 0 },
    { cx: 700, cy: 220, w: 380, h: 260, angle: 0.18 },
    { cx: 880, cy: 440, w: 320, h: 220, angle: -0.12 },
    { cx: 320, cy: 480, w: 280, h: 160, angle: 0.06 },
  ];

  // Major arteries connecting districts (curved highways)
  const arteries = [
    `M 60 320 C 220 300, 360 360, 540 280 S 820 240, 1140 200`,
    `M 100 480 C 280 460, 460 520, 700 460 S 980 420, 1140 480`,
    `M 280 80 C 320 200, 240 380, 320 560 S 380 600, 360 600`,
    `M 740 60 C 720 200, 800 380, 760 560`,
    `M 60 200 C 250 180, 500 200, 750 160 S 1050 140, 1140 120`,
  ];
  arteries.forEach(d => addPath(d, true));

  // Diagonal boulevard
  addPath(`M 60 540 L 1140 80`, true);
  addPath(`M 1100 540 L 60 100`, true);

  // District grids
  districts.forEach(d => {
    const { cx, cy, w, h, angle } = d;
    const cols = 6 + Math.floor(Math.random() * 3);
    const rows = 5 + Math.floor(Math.random() * 3);
    const sw = w / cols;
    const sh = h / rows;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    function rot(px, py) {
      const dx = px - cx;
      const dy = py - cy;
      return [cx + dx * cos - dy * sin, cy + dx * sin + dy * cos];
    }

    // Vertical streets
    for (let i = 0; i <= cols; i++) {
      const x = cx - w / 2 + i * sw + (Math.random() - 0.5) * 6;
      const y1 = cy - h / 2;
      const y2 = cy + h / 2;
      const [x1r, y1r] = rot(x, y1);
      const [x2r, y2r] = rot(x, y2);
      addPath(`M ${x1r.toFixed(1)} ${y1r.toFixed(1)} L ${x2r.toFixed(1)} ${y2r.toFixed(1)}`, false);
    }
    // Horizontal streets
    for (let j = 0; j <= rows; j++) {
      const y = cy - h / 2 + j * sh + (Math.random() - 0.5) * 6;
      const x1 = cx - w / 2;
      const x2 = cx + w / 2;
      const [x1r, y1r] = rot(x1, y);
      const [x2r, y2r] = rot(x2, y);
      addPath(`M ${x1r.toFixed(1)} ${y1r.toFixed(1)} L ${x2r.toFixed(1)} ${y2r.toFixed(1)}`, false);
    }
  });

  // River — curved natural feature
  const river = document.createElementNS(SVGNS, 'path');
  river.setAttribute('d', `M -20 380 C 200 360, 320 460, 540 420 S 820 360, 1080 400 L 1220 380`);
  river.setAttribute('fill', 'none');
  river.setAttribute('stroke', 'rgba(59,130,246,0.18)');
  river.setAttribute('stroke-width', '14');
  river.setAttribute('stroke-linecap', 'round');
  river.setAttribute('filter', 'blur(2px)');
  svg.insertBefore(river, svg.firstChild);

  // Park polygons (unexplored green pockets)
  const parks = [
    `M 480 320 L 560 310 L 580 360 L 510 380 Z`,
    `M 820 320 L 900 310 L 920 380 L 830 390 Z`,
  ];
  parks.forEach(d => {
    const p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', 'rgba(34,197,94,0.06)');
    p.setAttribute('stroke', 'rgba(34,197,94,0.18)');
    p.setAttribute('stroke-width', '0.8');
    svg.insertBefore(p, svg.firstChild);
  });

  // Pre-shuffle reveal order so it doesn't go left-to-right
  for (let i = roads.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [roads[i], roads[j]] = [roads[j], roads[i]];
  }

  // Scroll-driven reveal — from center outward (psychology: "lighting up the map")
  ScrollTrigger.create({
    trigger: '.problem',
    start: 'top 75%',
    end: 'bottom 30%',
    scrub: 1.5,
    onUpdate: (self) => {
      const p = self.progress;
      roads.forEach((r, i) => {
        const threshold = i / roads.length * 0.85;
        if (p > threshold) {
          const local = Math.min(1, (p - threshold) / 0.15);
          r.el.style.strokeDashoffset = `${r.len * (1 - local)}`;
          if (local > 0.6) r.el.classList.add('revealed');
          else r.el.classList.remove('revealed');
        } else {
          r.el.style.strokeDashoffset = `${r.len}`;
          r.el.classList.remove('revealed');
        }
      });
    }
  });

  gsap.from('.problem-text', {
    opacity: 0, y: 30, duration: 0.9,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.problem',
      start: 'top 70%',
      toggleActions: 'play none none reverse',
    }
  });
}

// ───────────────────────────────────────────────────────
// PROGRESSION SECTION
// ───────────────────────────────────────────────────────
function initProgression() {
  const grid = document.getElementById('districts-grid');
  if (!grid) return;

  chennaiDistricts.forEach(d => {
    const el = document.createElement('div');
    el.className = 'district';
    el.innerHTML = `
      <div class="district-row">
        <div class="district-name">${d.name}</div>
        <div class="district-pct" data-pct="${d.pct}">0%</div>
      </div>
      <div class="district-bar">
        <div class="district-bar-fill" data-pct="${d.pct}"></div>
      </div>
    `;
    grid.appendChild(el);
  });

  ScrollTrigger.create({
    trigger: '.progression',
    start: 'top 75%',
    end: 'center 40%',
    scrub: 1.4,
    onUpdate: (self) => {
      const p = self.progress;
      document.querySelectorAll('.district').forEach((d, i) => {
        const threshold = i * 0.09;
        if (p > threshold + 0.12) d.classList.add('explored');
        else d.classList.remove('explored');
      });
      document.querySelectorAll('.district-bar-fill').forEach(bar => {
        const pct = parseInt(bar.dataset.pct);
        bar.style.width = `${pct * Math.min(1, p * 1.3)}%`;
      });
      document.querySelectorAll('.district-pct').forEach(label => {
        const pct = parseInt(label.dataset.pct);
        label.textContent = `${Math.round(pct * Math.min(1, p * 1.3))}%`;
      });
    }
  });

  // Counter animation — count up on enter
  const counters = document.querySelectorAll('.counter-num');
  counters.forEach(counter => {
    const target = parseInt(counter.dataset.target);
    ScrollTrigger.create({
      trigger: '.progression',
      start: 'top 55%',
      onEnter: () => {
        const obj = { v: 0 };
        gsap.to(obj, {
          v: target,
          duration: 1.8,
          ease: 'power2.out',
          onUpdate: () => {
            counter.textContent = Math.round(obj.v).toLocaleString();
          }
        });
      },
      once: true,
    });
  });
}

// ───────────────────────────────────────────────────────
// MICRO EXPLORATION — isometric city block
// ───────────────────────────────────────────────────────
function initMicro() {
  const grid = document.getElementById('iso-grid');
  if (!grid) return;

  // 8x6 grid; vary heights to look like real neighborhood
  const cols = 8, rows = 6;
  for (let i = 0; i < cols * rows; i++) {
    const b = document.createElement('div');
    b.className = 'iso-building';
    const tall = Math.random();
    const h = tall > 0.85 ? 90 + Math.random() * 40 : tall > 0.5 ? 50 + Math.random() * 30 : 18 + Math.random() * 25;
    b.style.setProperty('--h', `${h}px`);
    b.style.transform = `translateZ(${h * 0.35}px)`;
    if (Math.random() > 0.7) b.classList.add('glow');
    if (Math.random() > 0.92) b.classList.add('disco');
    grid.appendChild(b);
  }

  // Walking path SVG (real GPS-style trace through the grid)
  const svg = document.getElementById('micro-path');
  svg.setAttribute('viewBox', '0 0 400 300');

  // Generate a believable walking path that hugs the grid
  const pts = [];
  let x = 30, y = 240;
  const moves = [
    [60, 0], [0, -50], [50, 0], [0, -40], [40, 0],
    [0, -50], [60, 0], [0, 30], [40, 0], [0, -40],
    [50, 0], [0, -30]
  ];
  pts.push([x, y]);
  moves.forEach(([dx, dy]) => {
    x = Math.max(20, Math.min(380, x + dx));
    y = Math.max(20, Math.min(280, y + dy));
    pts.push([x, y]);
  });
  const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ');

  const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  pathEl.setAttribute('d', d);
  pathEl.setAttribute('fill', 'none');
  pathEl.setAttribute('stroke', '#00C9A7');
  pathEl.setAttribute('stroke-width', '2');
  pathEl.setAttribute('stroke-linecap', 'round');
  pathEl.setAttribute('stroke-linejoin', 'round');
  pathEl.setAttribute('stroke-dasharray', '6 8');
  pathEl.setAttribute('filter', 'drop-shadow(0 0 6px rgba(0,201,167,0.7))');
  svg.appendChild(pathEl);

  const totalLen = pathEl.getTotalLength();
  pathEl.style.strokeDasharray = `${totalLen}`;
  pathEl.style.strokeDashoffset = `${totalLen}`;

  // Position discovery markers along the path at specific %
  const markersData = [
    { t: 0.25, label: 'Coffee', icon: '☕' },
    { t: 0.55, label: 'Old Library', icon: '☆' },
    { t: 0.82, label: 'Street Art', icon: '◈' },
  ];
  const markerEls = [];
  markersData.forEach(m => {
    const p = pathEl.getPointAtLength(totalLen * m.t);
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('cx', p.x);
    dot.setAttribute('cy', p.y);
    dot.setAttribute('r', 6);
    dot.setAttribute('fill', '#FFD166');
    dot.setAttribute('opacity', 0);
    dot.setAttribute('filter', 'drop-shadow(0 0 6px rgba(255,209,102,0.8))');
    svg.appendChild(dot);
    markerEls.push({ el: dot, t: m.t });
  });

  ScrollTrigger.create({
    trigger: '.micro',
    start: 'top 70%',
    end: 'bottom 30%',
    scrub: 1.5,
    onUpdate: (self) => {
      const p = self.progress;
      pathEl.style.strokeDashoffset = `${totalLen * (1 - p)}`;
      grid.style.transform = `translate(-50%, -50%) rotateX(55deg) rotateZ(-30deg) scale(${1 + p * 0.25})`;
      markerEls.forEach(m => {
        m.el.setAttribute('opacity', p > m.t ? Math.min(1, (p - m.t) * 6) : 0);
      });
    }
  });

  // Discovery cards
  const cards = document.querySelectorAll('.disc-card');
  gsap.from(cards, {
    x: 70, opacity: 0,
    duration: 0.7,
    stagger: 0.18,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.micro',
      start: 'top 70%',
      toggleActions: 'play none none reverse',
    }
  });
  cards.forEach((c, i) => {
    gsap.to(c, {
      y: -5, duration: 2.5 + i * 0.3,
      yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2 + i * 0.2,
    });
  });

  gsap.from('.micro-content', {
    opacity: 0, y: 30, duration: 0.9,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.micro',
      start: 'top 70%',
      toggleActions: 'play none none reverse',
    }
  });
}

// ───────────────────────────────────────────────────────
// MEMORY REPLAY — aerial terrain w/ topo lines + drawn route
// ───────────────────────────────────────────────────────
function initMemory() {
  const svg = document.getElementById('memory-route');
  if (!svg) return;
  const SVGNS = 'http://www.w3.org/2000/svg';
  svg.setAttribute('viewBox', '0 0 800 500');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');

  // Topographic contour lines — concentric organic blobs (mountains)
  const peaks = [
    { cx: 200, cy: 180, layers: 7, base: 20 },
    { cx: 580, cy: 280, layers: 8, base: 30 },
    { cx: 380, cy: 380, layers: 5, base: 15 },
    { cx: 700, cy: 120, layers: 6, base: 22 },
  ];
  peaks.forEach(peak => {
    for (let i = peak.layers; i >= 1; i--) {
      const path = document.createElementNS(SVGNS, 'path');
      const r = peak.base * i;
      const pts = [];
      const segments = 24;
      for (let s = 0; s < segments; s++) {
        const a = (s / segments) * Math.PI * 2;
        const jitter = 1 + (Math.sin(a * 3 + i) * 0.18) + (Math.cos(a * 5 + i * 2) * 0.12);
        const px = peak.cx + Math.cos(a) * r * jitter;
        const py = peak.cy + Math.sin(a) * r * jitter * 0.7;
        pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
      }
      path.setAttribute('d', `M ${pts.join(' L ')} Z`);
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', `rgba(140, 170, 220, ${0.04 + i * 0.012})`);
      path.setAttribute('stroke-width', '0.8');
      svg.appendChild(path);
    }
  });

  // River — soft blue meandering line
  const river = document.createElementNS(SVGNS, 'path');
  river.setAttribute('d', `M -40 320 C 120 300, 220 380, 360 340 S 540 280, 680 320 S 820 340, 860 320`);
  river.setAttribute('fill', 'none');
  river.setAttribute('stroke', 'rgba(59, 130, 246, 0.14)');
  river.setAttribute('stroke-width', '8');
  river.setAttribute('stroke-linecap', 'round');
  svg.appendChild(river);

  // Route path — believable hiking/road trip
  const routePath = document.createElementNS(SVGNS, 'path');
  routePath.setAttribute('d',
    'M 60 420 C 140 380, 180 320, 220 280 S 320 220, 380 240 S 480 280, 540 250 S 620 200, 680 160 S 740 140, 760 130');
  routePath.setAttribute('fill', 'none');
  routePath.setAttribute('stroke', '#FF6B6B');
  routePath.setAttribute('stroke-width', '2.5');
  routePath.setAttribute('stroke-linecap', 'round');
  routePath.setAttribute('filter', 'drop-shadow(0 0 10px rgba(255,107,107,0.55))');
  svg.appendChild(routePath);

  const routeLen = routePath.getTotalLength();
  routePath.style.strokeDasharray = `${routeLen}`;
  routePath.style.strokeDashoffset = `${routeLen}`;

  // Position photo pins precisely along the route
  const pins = document.querySelectorAll('.photo-pin');
  const pinTimes = [0.18, 0.45, 0.78];
  pins.forEach((pin, i) => {
    const p = routePath.getPointAtLength(routeLen * pinTimes[i]);
    pin.style.left = `${(p.x / 800) * 100}%`;
    pin.style.top = `${(p.y / 500) * 100}%`;
  });

  // Timeline markers
  const markers = document.querySelectorAll('.tl-marker');
  const markerTimes = [0.22, 0.52, 0.82];
  markers.forEach((m, i) => {
    const p = routePath.getPointAtLength(routeLen * markerTimes[i]);
    m.style.left = `${(p.x / 800) * 100}%`;
    m.style.top = `${((p.y + 40) / 500) * 100}%`;
  });

  // Moving GPS pulse at the route's tip
  const headPulse = document.createElementNS(SVGNS, 'circle');
  headPulse.setAttribute('r', '7');
  headPulse.setAttribute('fill', '#FF6B6B');
  headPulse.setAttribute('filter', 'drop-shadow(0 0 10px rgba(255,107,107,0.95))');
  headPulse.setAttribute('opacity', '0');
  svg.appendChild(headPulse);

  ScrollTrigger.create({
    trigger: '.memory',
    start: 'top 75%',
    end: 'bottom 20%',
    scrub: 1.8,
    onUpdate: (self) => {
      const p = self.progress;
      routePath.style.strokeDashoffset = `${routeLen * (1 - p)}`;

      // Head pulse follows the tip
      if (p > 0.02 && p < 0.99) {
        const head = routePath.getPointAtLength(routeLen * p);
        headPulse.setAttribute('cx', head.x);
        headPulse.setAttribute('cy', head.y);
        headPulse.setAttribute('opacity', 1);
      } else {
        headPulse.setAttribute('opacity', 0);
      }

      pins.forEach((pin, i) => {
        const threshold = pinTimes[i];
        if (p > threshold) {
          const local = Math.min(1, (p - threshold) * 6);
          pin.style.opacity = local;
          pin.style.transform = `translate(-50%, -100%) rotate(var(--rot, 0deg)) scale(${0.7 + local * 0.3})`;
          if (local >= 1) pin.classList.add('appeared');
        } else {
          pin.style.opacity = 0;
          pin.classList.remove('appeared');
        }
      });

      markers.forEach((m, i) => {
        const threshold = markerTimes[i];
        if (p > threshold) {
          m.style.opacity = Math.min(1, (p - threshold) * 6);
        } else {
          m.style.opacity = 0;
        }
      });

      // Subtle camera follow
      const terrain = document.querySelector('.terrain-map');
      if (terrain) {
        const shiftX = (p - 0.5) * -3;
        const shiftY = Math.sin(p * Math.PI) * -1.5;
        terrain.style.transform = `translate(${shiftX}%, ${shiftY}%)`;
      }
    }
  });

  // Pulse appeared pins
  const style = document.createElement('style');
  style.textContent = `
    .photo-pin.appeared { animation: pin-pulse 2.4s ease-in-out infinite; }
    @keyframes pin-pulse {
      0%, 100% { filter: drop-shadow(0 6px 16px rgba(0,0,0,0.5)); }
      50% { filter: drop-shadow(0 6px 22px rgba(255,107,107,0.4)); }
    }
  `;
  document.head.appendChild(style);

  gsap.from('.memory-content', {
    opacity: 0, y: 30, duration: 0.9,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.memory',
      start: 'top 70%',
      toggleActions: 'play none none reverse',
    }
  });
}

// ───────────────────────────────────────────────────────
// MILEO WRAPPED — 3 floating cards
// ───────────────────────────────────────────────────────
function initWrapped() {
  const barsContainer = document.getElementById('wc-bars');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const barValues = [45, 62, 38, 78, 55, 90, 72, 85, 60, 95, 70, 88];

  months.forEach((m, i) => {
    const row = document.createElement('div');
    row.className = 'wc-bar-row';
    row.innerHTML = `
      <span class="wc-bar-label">${m}</span>
      <div class="wc-bar-track"><div class="wc-bar-fill" data-pct="${barValues[i]}"></div></div>
      <span class="wc-bar-val">${barValues[i]}</span>
    `;
    barsContainer.appendChild(row);
  });

  // Heatmap — 7x6 weekly grid (like GitHub contributions)
  const heatmap = document.getElementById('wc-heatmap');
  const totalCells = 7 * 6;
  for (let i = 0; i < totalCells; i++) {
    const cell = document.createElement('div');
    const r = Math.pow(Math.random(), 1.6);
    let level = '';
    if (r > 0.82) level = 'l4';
    else if (r > 0.62) level = 'l3';
    else if (r > 0.38) level = 'l2';
    else if (r > 0.16) level = 'l1';
    cell.className = `hm-cell ${level}`;
    heatmap.appendChild(cell);
  }

  const citiesContainer = document.getElementById('wc-cities');
  const topCities = [
    { name: 'Chennai', pct: 68, rank: 1 },
    { name: 'Mumbai', pct: 42, rank: 2 },
    { name: 'Bangalore', pct: 35, rank: 3 },
    { name: 'Delhi', pct: 28, rank: 4 },
    { name: 'Kochi', pct: 22, rank: 5 },
  ];

  topCities.forEach(c => {
    const rankClass = c.rank === 1 ? 'gold' : c.rank === 2 ? 'silver' : c.rank === 3 ? 'bronze' : '';
    const el = document.createElement('div');
    el.className = 'city-rank';
    el.innerHTML = `
      <span class="city-rank-num ${rankClass}">${String(c.rank).padStart(2, '0')}</span>
      <span class="city-rank-name">${c.name}</span>
      <span class="city-rank-pct">${c.pct}%</span>
    `;
    citiesContainer.appendChild(el);
  });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.wrapped',
      start: 'top 60%',
      toggleActions: 'play none none reverse',
    }
  });

  tl.to('.card-left', {
    opacity: 1, y: 0, rotateY: 25, x: -180, z: -60, scale: 0.9,
    duration: 0.9, ease: 'power3.out',
  })
  .to('.card-center', {
    opacity: 1, y: 0, rotateX: 0, scale: 1,
    duration: 0.9, ease: 'power3.out',
  }, '-=0.7')
  .to('.card-right', {
    opacity: 1, y: 0, rotateY: -25, x: 180, z: -60, scale: 0.9,
    duration: 0.9, ease: 'power3.out',
  }, '-=0.7');

  gsap.to('.card-left', { y: -10, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1.5 });
  gsap.to('.card-center', { y: -8, duration: 3.5, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1.7 });
  gsap.to('.card-right', { y: -10, duration: 4, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1.9 });

  ScrollTrigger.create({
    trigger: '.wrapped',
    start: 'top 50%',
    onEnter: () => {
      document.querySelectorAll('.wc-bar-fill').forEach((bar, i) => {
        gsap.to(bar, {
          width: `${bar.dataset.pct}%`,
          duration: 0.9,
          delay: i * 0.05,
          ease: 'power2.out',
        });
      });
    },
    once: true,
  });

  const cardsContainer = document.getElementById('wrapped-cards');
  const glow = document.createElement('div');
  glow.className = 'radial-glow';
  cardsContainer.style.position = 'relative';
  cardsContainer.appendChild(glow);
}

// ───────────────────────────────────────────────────────
// LIFE MAP — real world projection w/ dots + arcs
// ───────────────────────────────────────────────────────
function initLifeMap() {
  const canvas = document.getElementById('lifemap-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio, 2);

  function resize() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    return [rect.width, rect.height];
  }
  let [W, H] = resize();

  // Pre-generate dot map for life map (denser, lighter color)
  const dotCanvas = createWorldDotTexture(2400, 1100, {
    bg: 'rgba(0,0,0,0)',
    dotColor: 'rgba(140, 175, 220, 0.7)',
    dotRadius: 2.2,
    spacing: 1.4,
  });

  // Project lat/lon to canvas (equirectangular)
  function project(lat, lon, w, h) {
    return [
      ((lon + 180) / 360) * w,
      ((90 - lat) / 180) * h * 1.0,
    ];
  }

  // Featured exploration paths drawn between real cities
  const explorationPaths = [
    ['New York', 'London'],
    ['London', 'Tokyo'],
    ['London', 'Cape Town'],
    ['Sydney', 'Singapore'],
    ['Singapore', 'Mumbai'],
    ['Mumbai', 'Chennai'],
    ['Chennai', 'Bangkok'],
    ['Tokyo', 'San Francisco'],
    ['San Francisco', 'New York'],
    ['Sao Paulo', 'Buenos Aires'],
    ['Dubai', 'Mumbai'],
    ['Paris', 'Cairo'],
    ['Moscow', 'Beijing'],
    ['Hong Kong', 'Sydney'],
  ];

  let pulsePhase = 0;
  let revealProgress = 0;

  ScrollTrigger.create({
    trigger: '.lifemap',
    start: 'top 80%',
    end: 'bottom 40%',
    scrub: 1.6,
    onUpdate: (self) => { revealProgress = self.progress; }
  });

  function draw() {
    [W, H] = [canvas.width / dpr, canvas.height / dpr];

    // Background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#080E1A');
    bgGrad.addColorStop(0.5, '#060A14');
    bgGrad.addColorStop(1, '#040810');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle horizontal lines (equator + tropics)
    ctx.strokeStyle = 'rgba(255,255,255,0.025)';
    ctx.lineWidth = 1;
    [-66.5, -23.5, 0, 23.5, 66.5].forEach(lat => {
      const y = ((90 - lat) / 180) * H;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    });

    // Draw dot map (stretched to fit)
    ctx.drawImage(dotCanvas, 0, 0, W, H);

    // Highlight some continents with a green wash (explored)
    const exploredZones = [
      { name: 'europe', polys: [continents.europeWest, continents.europeSouth] },
      { name: 'india', polys: [] },
    ];

    // Wash for India + Europe + parts of NA
    ctx.fillStyle = 'rgba(34,197,94,0.05)';
    const indiaBox = [[8, 68], [8, 88], [30, 88], [30, 68]];
    [continents.europeWest, continents.europeSouth, indiaBox].forEach(poly => {
      ctx.beginPath();
      poly.forEach((pt, i) => {
        const [x, y] = project(pt[0], pt[1], W, H);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
    });

    // Flight arcs — animated drawing tied to scroll reveal
    explorationPaths.forEach((pair, idx) => {
      const a = getCityByName(pair[0]);
      const b = getCityByName(pair[1]);
      if (!a || !b) return;

      const [x1, y1] = project(a.lat, a.lon, W, H);
      const [x2, y2] = project(b.lat, b.lon, W, H);

      // Curved arc — control point above the midline
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const liftY = Math.min(120, dist * 0.32);
      const cpY = my - liftY;

      const localReveal = Math.max(0, Math.min(1, (revealProgress - idx * 0.04) * 2.5));

      // Sample the arc and draw partial
      const samples = 50;
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = idx % 3 === 0
        ? `rgba(0, 201, 167, ${0.55 + Math.sin(pulsePhase * 2 + idx) * 0.15})`
        : `rgba(255, 140, 0, ${0.55 + Math.sin(pulsePhase * 2 + idx) * 0.15})`;
      ctx.shadowColor = idx % 3 === 0 ? 'rgba(0,201,167,0.6)' : 'rgba(255,140,0,0.6)';
      ctx.shadowBlur = 6;

      ctx.beginPath();
      const last = Math.floor(samples * localReveal);
      for (let i = 0; i <= last; i++) {
        const t = i / samples;
        const xt = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
        const yt = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cpY + t * t * y2;
        if (i === 0) ctx.moveTo(xt, yt);
        else ctx.lineTo(xt, yt);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    });

    // City pulses
    pulsePhase += 0.025;
    cities.forEach((c, i) => {
      const [x, y] = project(c.lat, c.lon, W, H);
      const isFeatured = pulseCityNames.includes(c.name);
      const baseR = isFeatured ? 2.8 : 1.6;
      const color = isFeatured ? '0, 201, 167' : '255, 140, 0';

      // Outer pulse ring for featured
      if (isFeatured) {
        const phase = (pulsePhase + i * 0.3) % (Math.PI * 2);
        const ringR = 4 + (Math.sin(phase) * 0.5 + 0.5) * 14;
        const ringA = 0.4 * (1 - (Math.sin(phase) * 0.5 + 0.5));
        ctx.beginPath();
        ctx.arc(x, y, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${color}, ${ringA})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(x, y, baseR, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${color}, 0.95)`;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }
  draw();
  window.addEventListener('resize', () => { resize(); });

  gsap.from('.lifemap-content', {
    opacity: 0, y: 30, duration: 0.9,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.lifemap',
      start: 'top 70%',
      toggleActions: 'play none none reverse',
    }
  });
}

// ───────────────────────────────────────────────────────
// FINAL CTA
// ───────────────────────────────────────────────────────
function initCTA() {
  gsap.from('.cta-inner', {
    opacity: 0, scale: 0.9, duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.cta-section',
      start: 'top 75%',
      toggleActions: 'play none none reverse',
    }
  });
}

// ───────────────────────────────────────────────────────
// SECTION HEADLINE REVEALS
// ───────────────────────────────────────────────────────
function initSectionHeadlines() {
  document.querySelectorAll('.section-headline').forEach(el => {
    // Split into words for stagger reveal
    const text = el.innerHTML;
    if (!el.dataset.split) {
      el.dataset.split = '1';
      const wrapped = text.split(/(<br\s*\/?>)/i).map(seg => {
        if (/<br/i.test(seg)) return seg;
        return seg.split(/(\s+)/).map(w => {
          if (/^\s+$/.test(w)) return w;
          return `<span class="hl-word">${w}</span>`;
        }).join('');
      }).join('');
      el.innerHTML = wrapped;
    }

    gsap.from(el.querySelectorAll('.hl-word'), {
      y: 36, opacity: 0,
      duration: 0.9,
      stagger: 0.05,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
      }
    });
  });
}

// ───────────────────────────────────────────────────────
// PARALLAX (data-speed)
// ───────────────────────────────────────────────────────
function initParallax() {
  document.querySelectorAll('[data-speed]').forEach(el => {
    const speed = parseFloat(el.dataset.speed);
    gsap.to(el, {
      yPercent: (1 - speed) * 25,
      ease: 'none',
      scrollTrigger: {
        trigger: el.closest('section') || el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
      }
    });
  });
}

// ───────────────────────────────────────────────────────
// NAVBAR
// ───────────────────────────────────────────────────────
function initNavbar() {
  const navbar = document.getElementById('navbar');
  ScrollTrigger.create({
    start: 'top -100',
    end: 99999,
    onUpdate: self => {
      navbar.classList.toggle('scrolled', window.scrollY > 100);
    }
  });
}

// ───────────────────────────────────────────────────────
// BOOT
// ───────────────────────────────────────────────────────
function safeRun(fn, name) {
  try { fn(); }
  catch (err) { console.warn(`[Mileo] ${name} failed — continuing.`, err); }
}

function boot() {
  safeRun(() => new SmoothScroll({ lerp: 0.09 }), 'SmoothScroll');
  safeRun(initNavbar, 'navbar');
  safeRun(initGlobe, 'globe');
  safeRun(heroEntrance, 'heroEntrance');
  safeRun(initCityMap, 'cityMap');
  safeRun(initProgression, 'progression');
  safeRun(initMicro, 'micro');
  safeRun(initMemory, 'memory');
  safeRun(initWrapped, 'wrapped');
  safeRun(initLifeMap, 'lifeMap');
  safeRun(initCTA, 'CTA');
  safeRun(initSectionHeadlines, 'sectionHeadlines');
  safeRun(initParallax, 'parallax');
  ScrollTrigger.refresh();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
