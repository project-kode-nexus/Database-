// ==========================================================================
// GEODE HERO SCENE
// A procedurally generated cracked-crystal cluster — amber/violet faceted
// shards with glowing edge cracks, floating in a soft particle field.
// Built on Three.js r160 (loaded via import map, see index.html).
// ==========================================================================

import * as THREE from 'three';

const AMBER = new THREE.Color(0xf5b942);
const VIOLET = new THREE.Color(0x8b7cf6);
const AMBER_LIGHT = new THREE.Color(0xffe9b8);

function rand(min, max) { return min + Math.random() * (max - min); }
function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

function buildShard(radius, detail) {
  // Slightly irregular icosahedron -> flat-shaded crystal facet look
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const jitter = 1 + (Math.random() - 0.5) * 0.18;
    pos.setXYZ(i, pos.getX(i) * jitter, pos.getY(i) * jitter * rand(1.1, 1.6), pos.getZ(i) * jitter);
  }
  geo.computeVertexNormals();
  return geo;
}

export class GeodeScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    this.running = false;
    this._raf = null;
    this._destroyed = false;
    try {
      this._init();
    } catch (err) {
      console.warn('[GeodeScene] WebGL init failed, falling back to static background.', err);
      canvas.style.display = 'none';
    }
  }

  _init() {
    const canvas = this.canvas;
    const small = window.innerWidth < 720;

    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    this.camera.position.set(0, 0.2, 8.2);

    // ---- Lighting (layered so the piece never goes dark/black) ----
    this.scene.add(new THREE.HemisphereLight(0x3b3f52, 0x0a0b0f, 1.5));
    this.scene.add(new THREE.AmbientLight(0x404040, 0.35));

    const key = new THREE.DirectionalLight(0xfff2d9, 2.4);
    key.position.set(4, 5, 6);
    this.scene.add(key);

    const amberLight = new THREE.PointLight(0xf5b942, 65, 14, 2);
    amberLight.position.set(-3.2, -1.4, 3);
    this.scene.add(amberLight);

    const violetLight = new THREE.PointLight(0x8b7cf6, 65, 14, 2);
    violetLight.position.set(3.4, 2, 3.4);
    this.scene.add(violetLight);
    this.violetLight = violetLight;
    this.amberLight = amberLight;

    // ---- Geode cluster ----
    this.cluster = new THREE.Group();
    const shardCount = small ? 9 : 13;
    this.edgeLines = [];
    for (let i = 0; i < shardCount; i++) {
      const isCore = i === 0;
      const radius = isCore ? rand(1.35, 1.6) : rand(0.35, 0.95);
      const detail = isCore ? 1 : 0;
      const geo = buildShard(radius, detail);
      const baseColor = isCore ? AMBER.clone().lerp(VIOLET, 0.15) : pick([AMBER, VIOLET, AMBER_LIGHT]).clone();

      const mat = new THREE.MeshPhysicalMaterial({
        color: baseColor,
        metalness: 0.18,
        roughness: 0.32,
        clearcoat: 1,
        clearcoatRoughness: 0.18,
        sheen: 0.7,
        sheenColor: baseColor.clone().lerp(new THREE.Color(0xffffff), 0.4),
        emissive: baseColor.clone().multiplyScalar(0.06),
        flatShading: true,
      });
      const mesh = new THREE.Mesh(geo, mat);

      if (isCore) {
        mesh.position.set(0, 0, 0);
      } else {
        const dir = new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize();
        const dist = rand(0.65, 1.55);
        mesh.position.copy(dir.multiplyScalar(dist));
      }
      mesh.rotation.set(rand(0, Math.PI * 2), rand(0, Math.PI * 2), rand(0, Math.PI * 2));
      this.cluster.add(mesh);

      // Glowing crack edges
      const edgesGeo = new THREE.EdgesGeometry(geo, 1);
      const edgeColor = pick([AMBER_LIGHT, VIOLET]);
      const edgeMat = new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending });
      const edges = new THREE.LineSegments(edgesGeo, edgeMat);
      edges.position.copy(mesh.position);
      edges.rotation.copy(mesh.rotation);
      edges.scale.setScalar(1.012);
      this.cluster.add(edges);
      this.edgeLines.push(edgeMat);
    }
    this.cluster.rotation.set(0.3, 0.6, 0);
    this.scene.add(this.cluster);

    // ---- Ambient particle field ----
    const particleCount = small ? 220 : 420;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const tmpColor = new THREE.Color();
    for (let i = 0; i < particleCount; i++) {
      const r = rand(3.2, 7.5);
      const theta = rand(0, Math.PI * 2);
      const phi = Math.acos(rand(-1, 1));
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
      tmpColor.copy(Math.random() > 0.5 ? AMBER : VIOLET).multiplyScalar(rand(0.6, 1));
      colors[i * 3] = tmpColor.r; colors[i * 3 + 1] = tmpColor.g; colors[i * 3 + 2] = tmpColor.b;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const particleMat = new THREE.PointsMaterial({ size: 0.045, vertexColors: true, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, sizeAttenuation: true });
    this.particles = new THREE.Points(particleGeo, particleMat);
    this.scene.add(this.particles);

    this.clock = new THREE.Clock();
    this._bindEvents();
    this._resize();
    this._observeVisibility();
    this.running = true;
    this._tick();
  }

  _bindEvents() {
    this._onResize = () => this._resize();
    window.addEventListener('resize', this._onResize);

    this._onPointerMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      this.pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('mousemove', this._onPointerMove, { passive: true });
  }

  _observeVisibility() {
    if (!('IntersectionObserver' in window)) return;
    this._io = new IntersectionObserver((entries) => {
      const visible = entries[0]?.isIntersecting;
      this.running = !!visible && !this._destroyed;
      if (this.running) this._tick();
    }, { threshold: 0.02 });
    this._io.observe(this.canvas);
  }

  _resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth, h = parent.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  _tick() {
    if (!this.running || this._destroyed) return;
    this._raf = requestAnimationFrame(() => this._tick());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;

    this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.04;
    this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.04;

    if (!this.reducedMotion) {
      this.cluster.rotation.y += dt * 0.16;
      this.cluster.rotation.x = 0.3 + this.pointer.y * 0.25;
      this.cluster.rotation.z = this.pointer.x * -0.08;
      this.particles.rotation.y -= dt * 0.03;
      this.particles.rotation.x += dt * 0.01;

      const pulse = 0.5 + Math.sin(t * 0.9) * 0.5;
      this.edgeLines.forEach((mat, i) => {
        mat.opacity = 0.35 + pulse * 0.35 * (i % 2 === 0 ? 1 : 0.6);
      });
      this.amberLight.intensity = 55 + Math.sin(t * 0.7) * 12;
      this.violetLight.intensity = 55 + Math.cos(t * 0.8) * 12;
    }
    this.camera.position.x = this.pointer.x * 0.35;
    this.camera.position.y = 0.2 - this.pointer.y * 0.2;
    this.camera.lookAt(0, 0, 0);

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this._destroyed = true;
    this.running = false;
    if (this._raf) cancelAnimationFrame(this._raf);
    if (this._io) this._io.disconnect();
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('mousemove', this._onPointerMove);
    this.renderer?.dispose();
    this.scene?.traverse((obj) => {
      obj.geometry?.dispose?.();
      if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
      else obj.material?.dispose?.();
    });
  }
}
