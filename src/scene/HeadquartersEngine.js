import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { ZONES, HOTSPOTS } from '../data/headquartersData.js';
import { MaterialForge } from './materials/MaterialForge.js';
import { ScreenForge } from './materials/ScreenForge.js';
import { LightingRig } from './lighting/LightingRig.js';
import { VolumetricEffects } from './lighting/VolumetricEffects.js';
import { HumanSystem } from './humans/HumanSystem.js';
import { CameraChoreographer } from './camera/CameraChoreographer.js';
import { buildAtrium } from './rooms/buildAtrium.js';
import { buildWorkspace } from './rooms/buildWorkspace.js';
import { buildStudio } from './rooms/buildStudio.js';
import { buildAILab } from './rooms/buildAILab.js';
import { buildInfrastructure } from './rooms/buildInfrastructure.js';
import { buildPavilion } from './rooms/buildPavilion.js';

const CinemaGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGrain: { value: 0.022 },
    uVignette: { value: 0.28 },
    uChromatic: { value: 0.00055 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGrain;
    uniform float uVignette;
    uniform float uChromatic;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 centered = vUv - 0.5;
      float dist = length(centered);
      vec2 shift = centered * dist * uChromatic;
      float r = texture2D(tDiffuse, vUv + shift).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - shift).b;
      vec3 col = vec3(r, g, b);

      // Subtle optical lens vignette
      float vig = smoothstep(0.92, 0.34, dist);
      col *= mix(1.0 - uVignette, 1.0, vig);

      // Delicate 35mm organic grain
      float n = (rand(vUv + fract(uTime * 0.13)) - 0.5) * uGrain;
      col += n;

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

export class HeadquartersEngine {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.disposed = false;
    this.rafId = null;
    this.clock = new THREE.Clock();
    this.elapsed = 0;

    // Interactive state mirrored from React UI
    this.state = {
      lightingMode: 'golden',
      aiCoreMode: 'inference',
      designWallMode: 0,
      blueprintLayer: 'architecture',
      edgeSurge: false,
      quality: 'ultra',
      cameraZ: 16.5,
    };

    // FPS tracking
    this._fpsFrames = 0;
    this._fpsAccum = 0;
    this._fps = 60;
    this._lastEmitTime = 0;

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

    this._emitProgress(12, 'Initializing WebGL architectural pipeline…');
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#08101c');

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.25, 620);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
      preserveDrawingBuffer: false,
    });

    // Detect software WebGL renderers (e.g., SwiftShader / llvmpipe / Mesa) to auto-enable safe mode
    this._isSoftwareGL = false;
    this._softwareSafeApplied = false;
    this._slowWallFrames = 0;
    this._lastWallTime = performance.now();
    this._lastActiveZone = -1;
    try {
      const gl = this.renderer.getContext();
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const unmasked = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
      const stdRenderer = String(gl.getParameter(gl.RENDERER) || '');
      if (/swiftshader|llvmpipe|software|warp|subzero|mesa/i.test(`${unmasked} ${stdRenderer}`)) {
        this._isSoftwareGL = true;
      }
    } catch {
      // Ignore extension errors
    }

    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this._isSoftwareGL ? 0.75 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = this._isSoftwareGL
      ? THREE.BasicShadowMap
      : THREE.PCFSoftShadowMap;
    this.renderer.domElement.setAttribute('aria-label', 'Interactive 3D Ivirral Technologies experience');
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    // Core procedural PBR material & live screen engines
    this._emitProgress(32, 'Synthesizing procedural PBR stone, oak & glass…');
    this.forge = new MaterialForge(this.renderer);
    this.screens = new ScreenForge();

    this._emitProgress(52, 'Baking HDRI sky dome & twilight skyline…');
    this.lighting = new LightingRig(this.scene, this.renderer, {
      shadowMapSize: this._isSoftwareGL ? 1024 : 2048,
    });
    this.volumetrics = new VolumetricEffects(this.scene);

    // Build all 6 physically connected environments
    this._emitProgress(72, 'Assembling six connected architectural spaces…');
    this.rooms = [
      buildAtrium(this.forge, this.screens),
      buildWorkspace(this.forge, this.screens),
      buildStudio(this.forge, this.screens),
      buildAILab(this.forge, this.screens),
      buildInfrastructure(this.forge, this.screens),
      buildPavilion(this.forge, this.screens),
    ];
    this.rooms.forEach((r, idx) => {
      r.group.visible = idx <= 1;
      this.scene.add(r.group);
    });

    // Populate natural articulated humans across all zones
    this._emitProgress(86, 'Animating studio engineers & spatial choreography…');
    this.humans = new HumanSystem(this.forge);
    this.scene.add(this.humans.group);

    // Camera spline choreographer
    this.choreographer = new CameraChoreographer(this.camera);

    // Collect interactive 3D display boards for click-to-open live demos
    this.interactiveScreens = [];
    this.scene.traverse((obj) => {
      if (obj.isMesh && obj.userData?.demoId) {
        this.interactiveScreens.push(obj);
      }
    });
    this._raycaster = new THREE.Raycaster();
    this._pointerNdc = new THREE.Vector2();
    this._pointerDown = null;

    const getHitDemo = (e) => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this._pointerNdc.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      this._pointerNdc.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      this._raycaster.setFromCamera(this._pointerNdc, this.camera);
      const visibleTargets = this.interactiveScreens.filter((m) => {
        let cur = m;
        while (cur) {
          if (!cur.visible) return false;
          cur = cur.parent;
        }
        return true;
      });
      const hits = this._raycaster.intersectObjects(visibleTargets, false);
      return hits.length > 0 ? hits[0].object.userData.demoId : null;
    };

    this._onCanvasPointerDown = (e) => {
      this._pointerDown = { x: e.clientX, y: e.clientY };
    };
    this._onCanvasPointerMove = (e) => {
      if (!this.callbacks.onOpenDemo) return;
      const demoId = getHitDemo(e);
      this.renderer.domElement.style.cursor = demoId ? 'pointer' : '';
    };
    this._onCanvasPointerUp = (e) => {
      if (!this._pointerDown || !this.callbacks.onOpenDemo) return;
      const dx = e.clientX - this._pointerDown.x;
      const dy = e.clientY - this._pointerDown.y;
      this._pointerDown = null;
      if (Math.hypot(dx, dy) >= 6) return;
      const demoId = getHitDemo(e);
      if (demoId) this.callbacks.onOpenDemo(demoId);
    };

    this.renderer.domElement.addEventListener('pointerdown', this._onCanvasPointerDown);
    this.renderer.domElement.addEventListener('pointermove', this._onCanvasPointerMove);
    this.renderer.domElement.addEventListener('pointerup', this._onCanvasPointerUp);

    // Post-processing pipeline (ultra hardware tier only; auto-bypassed on software WebGL)
    if (!this._isSoftwareGL) {
      this._setupPostProcessing(width, height);
    } else {
      this.composer = null;
      this.bloomPass = null;
      this.gradePass = null;
      this._renderTarget = null;
      this._enableSoftwareSafeMode();
    }

    // Resize listener
    this._onResize = this._handleResize.bind(this);
    window.addEventListener('resize', this._onResize);

    // Expose read-only verification helper
    window.__IVIRRAL_ENGINE__ = {
      getState: () => ({
        progress: this.choreographer.currentT,
        activeZoneIndex: this.choreographer.getActiveZoneIndex(),
        activeZoneId: ZONES[this.choreographer.getActiveZoneIndex()]?.id,
        lightingMode: this.state.lightingMode,
        aiCoreMode: this.state.aiCoreMode,
        blueprintLayer: this.state.blueprintLayer,
        fps: Math.round(this._fps),
        quality: this.state.quality,
        softwareGL: this._isSoftwareGL,
        cameraPos: this.camera.position.toArray(),
      }),
      jumpToZone: (i) => {
        const z = ZONES[i];
        if (!z) return;
        this.choreographer.activeHotspot = null;
        this.choreographer.currentT = z.stopT;
        this.choreographer.targetT = z.stopT;
        if (this._isSoftwareGL) this.renderer.shadowMap.needsUpdate = true;
      },
      setLightingMode: (m) => this.setLightingMode(m),
      setAiCoreMode: (m) => this.setAiCoreMode(m),
      focusHotspot: (id) => this.focusHotspot(id),
    };

    // Render first frame before signalling ready so preloader dissolves into crisp art
    this.lighting.update(0.05, ZONES[0], ZONES[1], this.camera.position);
    this._renderFrame();
    this._emitProgress(100, 'Opening the Ivirral experience…');
    if (this.callbacks.onReady) this.callbacks.onReady();

    this._timeoutId = null;
    this._lastFrameCost = 0;
    this._lastActiveZone = this.choreographer.getActiveZoneIndex();
    this._scheduleNextFrame();
  }

  _enableSoftwareSafeMode() {
    if (this._softwareSafeApplied) return;
    this._softwareSafeApplied = true;
    this._isSoftwareGL = true;
    this.state.quality = 'balanced';
    document.documentElement.classList.add('is-software-gl');
    this.renderer.setPixelRatio(0.75);
    this.renderer.shadowMap.type = THREE.BasicShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
  }

  _setupPostProcessing(width, height) {
    this.composer = null;
    this.bloomPass = null;
    this.gradePass = null;
    try {
      const pr = Math.min(window.devicePixelRatio || 1, 2);
      const rt = new THREE.WebGLRenderTarget(
        Math.max(1, Math.floor(width * pr)),
        Math.max(1, Math.floor(height * pr)),
        {
          type: THREE.HalfFloatType,
          samples: this.renderer.capabilities.isWebGL2 ? 4 : 0,
        }
      );
      const composer = new EffectComposer(this.renderer, rt);
      composer.setPixelRatio(pr);
      composer.setSize(width, height);
      composer.addPass(new RenderPass(this.scene, this.camera));

      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.24,
        0.52,
        0.86
      );
      composer.addPass(bloomPass);

      const gradePass = new ShaderPass(CinemaGradeShader);
      composer.addPass(gradePass);
      composer.addPass(new OutputPass());

      this.composer = composer;
      this.bloomPass = bloomPass;
      this.gradePass = gradePass;
      this._renderTarget = rt;
    } catch (err) {
      console.warn('Post-processing unavailable, falling back to direct WebGL render:', err);
      this.state.quality = 'balanced';
      this.composer = null;
    }
  }

  _handleResize() {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    if (this.composer) {
      this.composer.setSize(width, height);
      this.bloomPass.setSize(width, height);
    }
  }

  _renderFrame() {
    if (this.state.quality === 'ultra' && this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  _scheduleNextFrame() {
    if (this.disposed) return;
    if (this._isSoftwareGL || this._lastFrameCost > 55) {
      const pauseMs = this._isSoftwareGL ? 125 : 50;
      this._timeoutId = window.setTimeout(() => {
        this._timeoutId = null;
        if (!this.disposed) {
          this.rafId = requestAnimationFrame(() => this._animate());
        }
      }, pauseMs);
    } else {
      this.rafId = requestAnimationFrame(() => this._animate());
    }
  }

  _animate() {
    if (this.disposed) return;
    const frameStart = performance.now();
    const wallDt = frameStart - this._lastWallTime;
    this._lastWallTime = frameStart;

    if (!this._softwareSafeApplied && this.elapsed > 0.6) {
      if (wallDt > 150) {
        this._slowWallFrames++;
        if (this._slowWallFrames >= 3) {
          this._enableSoftwareSafeMode();
        }
      } else {
        this._slowWallFrames = 0;
      }
    }

    const delta = Math.min(this.clock.getDelta(), 0.18);
    this.elapsed += delta;

    // Update FPS tracker and auto-downgrade to balanced if hardware WebGL drops below 12 FPS
    this._fpsFrames++;
    this._fpsAccum += delta;
    if (this._fpsAccum >= 0.85) {
      this._fps = this._fpsFrames / this._fpsAccum;
      this._fpsFrames = 0;
      this._fpsAccum = 0;
      if (this._fps < 12 && this.state.quality === 'ultra' && this.elapsed > 2.5) {
        this.state.quality = 'balanced';
      }
    }

    // Update camera spline & active room
    const progress = this.choreographer.update(delta, this.elapsed);
    this.state.cameraZ = this.camera.position.z;
    const zoneIndex = this.choreographer.getActiveZoneIndex();
    const activeZone = ZONES[zoneIndex];
    const nextZone = ZONES[Math.min(ZONES.length - 1, zoneIndex + 1)];

    // Refresh static shadow map in software safe mode whenever entering a new zone
    if (this._isSoftwareGL && zoneIndex !== this._lastActiveZone) {
      this._lastActiveZone = zoneIndex;
      this.renderer.shadowMap.needsUpdate = true;
    }

    // Active + adjacent room visibility culling cuts draw calls and shadow casters ~65%
    this.forge.update(this.elapsed);
    if (!this._isSoftwareGL || this._fpsFrames % 2 === 0) {
      this.screens.update(this.elapsed, this.state);
    }
    this.rooms.forEach((r, idx) => {
      const visible = Math.abs(idx - zoneIndex) <= 1;
      r.group.visible = visible;
      if (visible) {
        r.update(this.elapsed, delta, this.state);
      }
    });
    this.humans.update(this.elapsed);
    this.lighting.update(delta, activeZone, nextZone, this.camera.position);
    this.volumetrics.update(this.elapsed, this.lighting.getModeConfig());

    // Adapt subtle bloom intensity per room
    if (this.bloomPass) {
      this.bloomPass.strength +=
        (activeZone.lightingProfile.bloomStrength - this.bloomPass.strength) *
        Math.min(1, delta * 2.4);
    }
    if (this.gradePass) {
      this.gradePass.uniforms.uTime.value = this.elapsed;
    }

    this._renderFrame();
    this._lastFrameCost = performance.now() - frameStart;

    // Throttled HUD state emission (~20 fps max keeps React crisp and featherlight)
    if (this.elapsed - this._lastEmitTime > 0.045 || this._isSoftwareGL) {
      this._lastEmitTime = this.elapsed;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      const visibleHotspots = this.choreographer.projectHotspots(HOTSPOTS, activeZone.id, w, h);
      if (this.callbacks.onFrameState) {
        this.callbacks.onFrameState({
          progress,
          activeZoneIndex: zoneIndex,
          autoTour: this.choreographer.autoTour,
          visibleHotspots,
          fps: Math.round(this._fps),
        });
      }
    }

    this._scheduleNextFrame();
  }

  // --- Public UI Control Methods ---
  goToZone(index) {
    this.choreographer.goToZone(index);
  }

  setProgress(t) {
    this.choreographer.autoTour = false;
    this.choreographer.activeHotspot = null;
    this.choreographer.setTargetProgress(t);
  }

  nudgeProgress(deltaT) {
    this.choreographer.nudgeProgress(deltaT);
  }

  setMouse(nx, ny) {
    this.choreographer.setMouseNormalized(nx, ny);
  }

  setAutoTour(enabled) {
    this.choreographer.setAutoTour(enabled);
  }

  focusHotspot(hotspotId) {
    if (!hotspotId) {
      this.choreographer.focusHotspot(null);
      return;
    }
    const h = HOTSPOTS.find((item) => item.id === hotspotId);
    if (h) {
      const zIdx = ZONES.findIndex((z) => z.id === h.zoneId);
      if (zIdx >= 0) this.choreographer.targetT = ZONES[zIdx].stopT;
      this.choreographer.focusHotspot(h);
    }
  }

  setLightingMode(modeId) {
    this.state.lightingMode = modeId;
    this.lighting.setMode(modeId);
    if (this._isSoftwareGL) {
      this.renderer.shadowMap.needsUpdate = true;
    }
  }

  setAiCoreMode(mode) {
    this.state.aiCoreMode = mode;
  }

  setDesignWallMode(idx) {
    this.state.designWallMode = idx;
  }

  setBlueprintLayer(layer) {
    this.state.blueprintLayer = layer;
  }

  setEdgeSurge(enabled) {
    this.state.edgeSurge = Boolean(enabled);
  }

  setQuality(tier) {
    this.state.quality = tier === 'balanced' ? 'balanced' : 'ultra';
  }

  dispose() {
    this.disposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this._timeoutId !== null) clearTimeout(this._timeoutId);
    window.removeEventListener('resize', this._onResize);
    if (this.renderer?.domElement) {
      this.renderer.domElement.removeEventListener('pointerdown', this._onCanvasPointerDown);
      this.renderer.domElement.removeEventListener('pointermove', this._onCanvasPointerMove);
      this.renderer.domElement.removeEventListener('pointerup', this._onCanvasPointerUp);
    }
    document.documentElement.classList.remove('is-software-gl');
    if (window.__IVIRRAL_ENGINE__) delete window.__IVIRRAL_ENGINE__;

    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
    this.forge.dispose();
    this.screens.dispose();
    this.lighting.dispose();
    this.volumetrics.dispose();
    this.humans.dispose();
    if (this._renderTarget) this._renderTarget.dispose();
    if (this.composer) this.composer.dispose?.();
    this.renderer.dispose();

    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
