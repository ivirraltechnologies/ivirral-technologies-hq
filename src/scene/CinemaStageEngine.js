import * as THREE from 'three';
import { ZONES, HOTSPOTS } from '../data/headquartersData.js';
import { CINEMA_VERTEX_SHADER, CINEMA_FRAGMENT_SHADER } from './cinemaShaders.js';

const IMG_ASPECT = 16 / 9;
const BASE_ZOOM = 1.07; // Safe overscan margin so depth-parallax & breathing never expose edges
const DWELL_END = 0.72; // 0..0.72 inside room with slow dolly push; 0.72..1.0 architectural dissolve
const PARALLAX_SHIFT = 0.018;

function clampPan(panX, panY, zoom) {
  const halfSpan = 0.5 / Math.max(1.0, zoom);
  const margin = 0.008;
  const minC = Math.min(0.5, halfSpan + margin);
  const maxC = Math.max(0.5, 1.0 - halfSpan - margin);
  return [
    THREE.MathUtils.clamp(panX, minC, maxC),
    THREE.MathUtils.clamp(panY, minC, maxC),
  ];
}

function createSoftParticleTex() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, 'rgba(255, 248, 232, 0.95)');
  g.addColorStop(0.35, 'rgba(255, 224, 178, 0.42)');
  g.addColorStop(1.0, 'rgba(255, 210, 150, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createFallbackDepthTex() {
  const data = new Uint8Array([128, 128, 128, 255]);
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  tex.needsUpdate = true;
  return tex;
}

export class CinemaStageEngine {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.disposed = false;
    this.rafId = null;
    this.clock = new THREE.Clock();
    this.elapsed = 0;

    this.numZones = ZONES.length;
    this.maxSeg = Math.max(1, this.numZones - 1);

    this.currentT = 0.0;
    this.targetT = 0.0;
    this.autoTour = false;
    this.autoSpeed = 0.0115;
    this._transitionDir = 1.0;

    this.mouseX = 0;
    this.mouseY = 0;
    this.smoothMouseX = 0;
    this.smoothMouseY = 0;

    this.activeHotspot = null;
    this.focusBlend = 0;
    this.focusUv = [0.5, 0.5];
    this.focusZoom = 1.32;

    this.lightingMode = 'daylight';
    this.lightModeIdx = 0; // 0=daylight, 1=golden, 2=midnight

    this._lastEmitTime = 0;
    this._isSoftwareGL = false;
    this._roomSlots = ZONES.map(() => ({ color: null, depth: null, loading: false }));
    this._fallbackDepth = createFallbackDepthTex();

    this._init();
  }

  _emitProgress(pct, label) {
    if (this.callbacks.onLoadProgress) {
      this.callbacks.onLoadProgress(pct, label);
    }
  }

  _init() {
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    this.renderer.autoClear = false;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;

    try {
      const gl = this.renderer.getContext();
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const unmasked = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
      const stdRenderer = String(gl.getParameter(gl.RENDERER) || '');
      if (/swiftshader|llvmpipe|software|warp|subzero|mesa/i.test(`${unmasked} ${stdRenderer}`)) {
        this._isSoftwareGL = true;
        document.documentElement.classList.add('is-software-gl');
      }
    } catch {
      // Ignore extension errors
    }

    const dpr = this._isSoftwareGL ? 1.0 : Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height);
    this.renderer.domElement.setAttribute(
      'aria-label',
      'Photorealistic architectural walkthrough of Ivirral Technologies'
    );
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    // Scene 1: Full-screen WebGL2 cinema walkthrough plate shader
    this.quadScene = new THREE.Scene();
    this.quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    this.uniforms = {
      uTexA: { value: null },
      uDepthA: { value: this._fallbackDepth },
      uTexB: { value: null },
      uDepthB: { value: this._fallbackDepth },
      uBlend: { value: 0.0 },
      uHasB: { value: 0.0 },
      uZoomA: { value: BASE_ZOOM },
      uZoomB: { value: BASE_ZOOM },
      uPanA: { value: new THREE.Vector2(0.5, 0.5) },
      uPanB: { value: new THREE.Vector2(0.5, 0.5) },
      uVpA: { value: new THREE.Vector2(0.5, 0.5) },
      uVpB: { value: new THREE.Vector2(0.5, 0.5) },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uBreath: { value: new THREE.Vector2(0, 0) },
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(width, height) },
      uImgAspect: { value: IMG_ASPECT },
      uLightMode: { value: 0.0 },
      uLightDirA: { value: new THREE.Vector2(0.76, 0.78) },
      uLightDirB: { value: new THREE.Vector2(0.15, 0.86) },
      uTransitionDir: { value: 1.0 },
    };

    const quadGeo = new THREE.PlaneGeometry(2, 2);
    this.quadMat = new THREE.ShaderMaterial({
      vertexShader: CINEMA_VERTEX_SHADER,
      fragmentShader: CINEMA_FRAGMENT_SHADER,
      uniforms: this.uniforms,
      depthTest: false,
      depthWrite: false,
    });
    this.quadScene.add(new THREE.Mesh(quadGeo, this.quadMat));

    // Scene 2: Subtle sunlit floating atmospheric dust motes overlay
    this.moteScene = new THREE.Scene();
    this.moteCamera = new THREE.PerspectiveCamera(45, width / height, 0.1, 40);
    this.moteCamera.position.z = 8;

    const moteCount = 96;
    const positions = new Float32Array(moteCount * 3);
    this._moteSeeds = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = Math.random() * 6 - 1;
      this._moteSeeds[i * 3] = Math.random() * Math.PI * 2;
      this._moteSeeds[i * 3 + 1] = 0.25 + Math.random() * 0.55;
      this._moteSeeds[i * 3 + 2] = positions[i * 3 + 1];
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this._moteTex = createSoftParticleTex();
    this.moteMat = new THREE.PointsMaterial({
      map: this._moteTex,
      color: '#fff6e4',
      size: 0.11,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.motes = new THREE.Points(moteGeo, this.moteMat);
    this.moteScene.add(this.motes);

    this.loader = new THREE.TextureLoader();
    this._onResize = this._handleResize.bind(this);
    window.addEventListener('resize', this._onResize);

    // Expose read-only / inspection helper
    window.__IVIRRAL_ENGINE__ = {
      getState: () => ({
        progress: this.currentT,
        targetProgress: this.targetT,
        activeZoneIndex: this.getActiveZoneIndex(),
        activeZoneId: ZONES[this.getActiveZoneIndex()]?.id,
        lightingMode: this.lightingMode,
        autoTour: this.autoTour,
        loadedZones: this._roomSlots.map((s) => Boolean(s.color)),
        softwareGL: this._isSoftwareGL,
      }),
      jumpToZone: (i) => {
        const z = ZONES[i];
        if (!z) return;
        this.activeHotspot = null;
        this.focusBlend = 0;
        this.currentT = z.stopT;
        this.targetT = z.stopT;
        this._ensureZoneLoaded(i);
        if (i + 1 < this.numZones) this._ensureZoneLoaded(i + 1);
      },
      setLightingMode: (m) => this.setLightingMode(m),
      focusHotspot: (id) => this.focusHotspot(id),
    };

    // Load opening hero exterior immediately, show crisp frame 1 fast, then preload remaining 7
    this._emitProgress(22, 'Loading architectural photography…');
    this._ensureZoneLoaded(0, () => {
      if (this.disposed) return;
      this._emitProgress(82, 'Preparing optical depth engine…');
      this._syncUniforms(0, 0);
      this._render();
      this._emitProgress(100, 'Entering Ivirral Technologies…');
      this._emitFrameState(this.currentT);
      if (this.callbacks.onReady) this.callbacks.onReady();
      // Stream remaining 7 spaces progressively in background
      this._preloadQueue(1);
    });

    this._animate();
  }

  _configureTex(tex, isColor) {
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  }

  _ensureZoneLoaded(idx, onDone) {
    if (idx < 0 || idx >= this.numZones) return;
    const slot = this._roomSlots[idx];
    if (slot.color) {
      if (onDone) onDone();
      return;
    }
    if (slot.loading) {
      if (onDone) {
        const wait = setInterval(() => {
          if (this.disposed || slot.color) {
            clearInterval(wait);
            if (!this.disposed) onDone();
          }
        }, 60);
      }
      return;
    }

    slot.loading = true;
    const zone = ZONES[idx];
    let pending = 2;
    const finishOne = () => {
      pending--;
      if (pending <= 0) {
        slot.loading = false;
        if (onDone && !this.disposed) onDone();
      }
    };

    this.loader.load(
      zone.image,
      (tex) => {
        if (this.disposed) {
          tex.dispose();
          return;
        }
        slot.color = this._configureTex(tex, true);
        finishOne();
      },
      undefined,
      () => {
        slot.loading = false;
        finishOne();
      }
    );

    this.loader.load(
      zone.depth,
      (tex) => {
        if (this.disposed) {
          tex.dispose();
          return;
        }
        slot.depth = this._configureTex(tex, false);
        finishOne();
      },
      undefined,
      () => {
        slot.depth = this._fallbackDepth;
        finishOne();
      }
    );
  }

  _preloadQueue(startIdx) {
    if (this.disposed || startIdx >= this.numZones) return;
    this._ensureZoneLoaded(startIdx, () => {
      if (!this.disposed) {
        window.setTimeout(() => this._preloadQueue(startIdx + 1), 80);
      }
    });
  }

  _computeSegmentState(t) {
    const clampedT = THREE.MathUtils.clamp(t, 0, 1);
    const rawSeg = clampedT * this.maxSeg;
    const idxA = Math.min(this.numZones - 1, Math.floor(rawSeg));
    const idxB = Math.min(this.numZones - 1, idxA + 1);
    const localT = idxA === idxB ? 0 : rawSeg - idxA;

    let blend = 0;
    let roomPush = 0;
    if (localT <= DWELL_END || idxA === idxB) {
      roomPush = (localT / DWELL_END) * 0.055;
      blend = 0;
    } else {
      roomPush = 0.055;
      blend = (localT - DWELL_END) / (1.0 - DWELL_END);
    }

    const activeIdx = blend >= 0.5 ? idxB : idxA;
    return { idxA, idxB, localT, blend, roomPush, activeIdx };
  }

  getActiveZoneIndex() {
    return this._computeSegmentState(this.currentT).activeIdx;
  }

  _syncUniforms(delta, elapsed) {
    const seg = this._computeSegmentState(this.currentT);
    let slotA = this._roomSlots[seg.idxA];
    let slotB = this._roomSlots[seg.idxB];

    // Kick off priority load if user scrubbed ahead to an unloaded room
    if (!slotA.color) this._ensureZoneLoaded(seg.idxA);
    if (seg.blend > 0 && !slotB.color) this._ensureZoneLoaded(seg.idxB);

    // Fallback gracefully to nearest loaded frame while streaming
    if (!slotA.color) {
      for (let d = 1; d < this.numZones; d++) {
        if (this._roomSlots[seg.idxA - d]?.color) {
          slotA = this._roomSlots[seg.idxA - d];
          break;
        }
        if (this._roomSlots[seg.idxA + d]?.color) {
          slotA = this._roomSlots[seg.idxA + d];
          break;
        }
      }
    }

    const zoneA = ZONES[seg.idxA];
    const zoneB = ZONES[seg.idxB];

    const vpA = zoneA.vanishingPoint || [0.5, 0.5];
    const vpB = zoneB.vanishingPoint || [0.5, 0.5];
    const ldA = zoneA.lightDir || [0.5, 0.25];
    const ldB = zoneB.lightDir || [0.5, 0.25];

    // Gentle Steadicam breathing
    const breathX = Math.sin(elapsed * 0.36) * 0.0022;
    const breathY = Math.cos(elapsed * 0.44) * 0.0016;

    // Focus zoom & pan override when a hotspot dossier is open
    const targetZoomA = BASE_ZOOM + seg.roomPush;
    const zoomA = THREE.MathUtils.lerp(targetZoomA, this.focusZoom, this.focusBlend);
    const focusPanX = this.focusUv[0];
    const focusPanY = 1.0 - this.focusUv[1];
    const [pAX, pAY] = clampPan(
      THREE.MathUtils.lerp(0.5, focusPanX, this.focusBlend),
      THREE.MathUtils.lerp(0.5, focusPanY, this.focusBlend),
      zoomA
    );

    const zoomB = BASE_ZOOM;
    const [pBX, pBY] = [0.5, 0.5];

    this.uniforms.uTexA.value = slotA.color;
    this.uniforms.uDepthA.value = slotA.depth || this._fallbackDepth;
    this.uniforms.uTexB.value = slotB.color || slotA.color;
    this.uniforms.uDepthB.value = slotB.depth || slotA.depth || this._fallbackDepth;
    this.uniforms.uHasB.value = slotB.color && seg.idxB !== seg.idxA ? 1.0 : 0.0;
    this.uniforms.uBlend.value = seg.blend;
    this.uniforms.uZoomA.value = zoomA;
    this.uniforms.uZoomB.value = zoomB;
    this.uniforms.uPanA.value.set(pAX, pAY);
    this.uniforms.uPanB.value.set(pBX, pBY);
    this.uniforms.uVpA.value.set(vpA[0], 1.0 - vpA[1]);
    this.uniforms.uVpB.value.set(vpB[0], 1.0 - vpB[1]);
    this.uniforms.uMouse.value.set(this.smoothMouseX, this.smoothMouseY);
    this.uniforms.uBreath.value.set(breathX, breathY);
    this.uniforms.uTime.value = elapsed;
    this.uniforms.uLightMode.value = this.lightModeIdx;
    this.uniforms.uLightDirA.value.set(ldA[0], 1.0 - ldA[1]);
    this.uniforms.uLightDirB.value.set(ldB[0], 1.0 - ldB[1]);
    this.uniforms.uTransitionDir.value = this._transitionDir;

    // Save camera projection state for exact synchronized HTML reticle & screen beacons
    this._projState = {
      activeIdx: seg.activeIdx,
      blend: seg.blend,
      zoomA,
      panAX: pAX,
      panAY: pAY,
      vpAX: vpA[0],
      vpAY: 1.0 - vpA[1],
      shiftX: this.smoothMouseX * PARALLAX_SHIFT + breathX,
      shiftY: -this.smoothMouseY * PARALLAX_SHIFT + breathY,
    };

    // Animate sunlit atmospheric motes gently
    const posAttr = this.motes.geometry.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const ph = this._moteSeeds[i * 3];
      const sp = this._moteSeeds[i * 3 + 1];
      const baseY = this._moteSeeds[i * 3 + 2];
      posAttr.setY(i, baseY + Math.sin(elapsed * sp + ph) * 0.35);
      posAttr.setX(i, posAttr.getX(i) + Math.cos(elapsed * sp * 0.5 + ph) * 0.002 * delta * 60);
    }
    posAttr.needsUpdate = true;
    this.motes.position.x = -this.smoothMouseX * 0.35;
    this.motes.position.y = this.smoothMouseY * 0.22;
    this.moteMat.opacity = this.lightModeIdx === 1 ? 0.32 : this.lightModeIdx === 2 ? 0.14 : 0.2;
  }

  _projectUvToViewport(u, vTopDown, depthVal, width, height) {
    const ps = this._projState;
    if (!ps) return null;
    const viewAspect = width / Math.max(1, height);
    const sx = viewAspect > IMG_ASPECT ? 1.0 : viewAspect / IMG_ASPECT;
    const sy = viewAspect > IMG_ASPECT ? IMG_ASPECT / viewAspect : 1.0;

    const imgX = u;
    const imgY = 1.0 - vTopDown; // GLSL bottom-up
    const dOff = (depthVal ?? 0.55) - 0.35;
    const baseUvX = imgX + ps.shiftX * dOff;
    const baseUvY = imgY + ps.shiftY * dOff;

    const coverX = (baseUvX - ps.panAX) * ps.zoomA + 0.5;
    const coverY = (baseUvY - ps.panAY) * ps.zoomA + 0.5;

    const screenX = (coverX - 0.5) / sx + 0.5;
    const screenY = (coverY - 0.5) / sy + 0.5;

    const x = screenX * width;
    const y = (1.0 - screenY) * height;
    if (x < 40 || x > width - 40 || y < 68 || y > height - 92) return null;
    return { x, y };
  }

  _emitFrameState(progress) {
    if (!this.callbacks.onFrameState) return;
    const ps = this._projState;
    if (!ps) return;
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    const activeZone = ZONES[ps.activeIdx] || ZONES[0];
    const inTransition = ps.blend > 0.18 && ps.blend < 0.82;

    const visibleHotspots = [];
    const visibleScreens = [];

    if (!inTransition) {
      for (const h of HOTSPOTS) {
        if (h.zoneId !== activeZone.id && this.activeHotspot?.id !== h.id) continue;
        const pt = this._projectUvToViewport(h.uv[0], h.uv[1], h.depth, width, height);
        if (!pt) continue;
        visibleHotspots.push({
          id: h.id,
          label: h.label,
          category: h.category,
          x: pt.x,
          y: pt.y,
          isFocused: this.activeHotspot?.id === h.id,
        });
      }

      if (!this.activeHotspot && Array.isArray(activeZone.interactiveScreens)) {
        for (const scr of activeZone.interactiveScreens) {
          const pt = this._projectUvToViewport(scr.uv[0], scr.uv[1], scr.depth, width, height);
          if (!pt) continue;
          visibleScreens.push({
            id: scr.id,
            label: scr.label,
            demoId: scr.demoId,
            x: pt.x,
            y: pt.y,
          });
        }
      }
    }

    this.callbacks.onFrameState({
      progress,
      activeZoneIndex: ps.activeIdx,
      autoTour: this.autoTour,
      visibleHotspots,
      visibleScreens,
    });
  }

  _render() {
    if (!this.uniforms.uTexA.value) return;
    this.renderer.clear();
    this.renderer.render(this.quadScene, this.quadCamera);
    this.renderer.render(this.moteScene, this.moteCamera);
  }

  _animate() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(() => this._animate());

    const delta = Math.min(this.clock.getDelta(), 0.1);
    this.elapsed += delta;

    if (this.autoTour && !this.activeHotspot) {
      this.targetT += this.autoSpeed * delta;
      if (this.targetT >= 1.0) {
        this.targetT = 1.0;
        this.autoTour = false;
      }
    }

    const diffT = this.targetT - this.currentT;
    if (Math.abs(diffT) > 0.0005) {
      this._transitionDir = diffT >= 0 ? 1.0 : -1.0;
    }
    const damp = 1 - Math.exp(-delta * 4.5);
    this.currentT += diffT * damp;

    const mDamp = 1 - Math.exp(-delta * 5.2);
    this.smoothMouseX += (this.mouseX - this.smoothMouseX) * mDamp;
    this.smoothMouseY += (this.mouseY - this.smoothMouseY) * mDamp;

    const targetFocus = this.activeHotspot ? 1 : 0;
    this.focusBlend += (targetFocus - this.focusBlend) * (1 - Math.exp(-delta * 4.6));

    this._syncUniforms(delta, this.elapsed);
    this._render();

    if (this.elapsed - this._lastEmitTime > 0.04) {
      this._lastEmitTime = this.elapsed;
      this._emitFrameState(this.currentT);
    }
  }

  _handleResize() {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.renderer.setSize(width, height);
    this.uniforms.uResolution.value.set(width, height);
    this.moteCamera.aspect = width / height;
    this.moteCamera.updateProjectionMatrix();
  }

  // --- Public UI Controls ---
  goToZone(index) {
    const z = ZONES[index];
    if (!z) return;
    this.activeHotspot = null;
    this.targetT = z.stopT;
    this._ensureZoneLoaded(index);
    if (index + 1 < this.numZones) this._ensureZoneLoaded(index + 1);
  }

  setProgress(t) {
    this.autoTour = false;
    this.activeHotspot = null;
    this.targetT = THREE.MathUtils.clamp(t, 0, 1);
  }

  nudgeProgress(deltaT) {
    this.autoTour = false;
    this.targetT = THREE.MathUtils.clamp(this.targetT + deltaT, 0, 1);
  }

  setMouse(nx, ny) {
    this.mouseX = THREE.MathUtils.clamp(nx, -1, 1);
    this.mouseY = THREE.MathUtils.clamp(ny, -1, 1);
  }

  setAutoTour(enabled) {
    this.autoTour = Boolean(enabled);
    if (this.autoTour && this.targetT >= 0.995) {
      this.targetT = 0;
    }
  }

  focusHotspot(hotspotId) {
    if (!hotspotId) {
      this.activeHotspot = null;
      return;
    }
    const h = HOTSPOTS.find((item) => item.id === hotspotId);
    if (!h) return;
    this.autoTour = false;
    const zIdx = ZONES.findIndex((z) => z.id === h.zoneId);
    if (zIdx >= 0) {
      this.targetT = ZONES[zIdx].stopT;
      this._ensureZoneLoaded(zIdx);
    }
    this.activeHotspot = h;
    this.focusUv = h.focusUv || h.uv;
    this.focusZoom = h.focusZoom || 1.32;
  }

  setLightingMode(modeId) {
    this.lightingMode = modeId;
    this.lightModeIdx = modeId === 'golden' ? 1.0 : modeId === 'midnight' ? 2.0 : 0.0;
  }

  dispose() {
    this.disposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this._onResize);
    document.documentElement.classList.remove('is-software-gl');
    if (window.__IVIRRAL_ENGINE__) delete window.__IVIRRAL_ENGINE__;

    this._roomSlots.forEach((s) => {
      if (s.color) s.color.dispose();
      if (s.depth && s.depth !== this._fallbackDepth) s.depth.dispose();
    });
    this._fallbackDepth.dispose();
    this._moteTex.dispose();
    this.moteMat.dispose();
    this.motes.geometry.dispose();
    this.quadMat.dispose();
    this.quadScene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
