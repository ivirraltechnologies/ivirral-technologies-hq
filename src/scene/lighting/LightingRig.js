import * as THREE from 'three';
import { LIGHTING_MODES } from '../../data/headquartersData.js';

export class LightingRig {
  constructor(scene, renderer, options = {}) {
    this.scene = scene;
    this.renderer = renderer;
    const shadowMapSize = options.shadowMapSize || 2048;
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.pmrem.compileEquirectangularShader();

    this.envMaps = {};
    this.skyTextures = {};
    this.modeId = 'golden';
    this._currentSunZ = 0;

    // Bake only the initial golden sky/PMREM map at startup; lazily bake others on switch
    const initialMode = LIGHTING_MODES[0];
    const { skyTex, envRT } = this._bakeSkyDome(initialMode);
    this.skyTextures[initialMode.id] = skyTex;
    this.envMaps[initialMode.id] = envRT;

    // Sky dome mesh
    const skyGeo = new THREE.SphereGeometry(420, 32, 20);
    this.skyMat = new THREE.MeshBasicMaterial({
      map: this.skyTextures.golden,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    this.skyDome = new THREE.Mesh(skyGeo, this.skyMat);
    this.skyDome.renderOrder = -10;
    this.scene.add(this.skyDome);

    this.scene.environment = this.envMaps.golden.texture;
    this.scene.fog = new THREE.FogExp2('#131d2c', 0.0072);

    // Hemisphere sky/ground architectural bounce
    this.hemiLight = new THREE.HemisphereLight('#c7d9f0', '#3d2c20', 0.78);
    this.scene.add(this.hemiLight);

    // Primary architectural sun with tight camera-tracking shadow frustum
    this.sunLight = new THREE.DirectionalLight('#ffbe82', 2.75);
    this.sunLight.position.set(32, 18, 22);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(shadowMapSize, shadowMapSize);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 120;
    this.sunLight.shadow.camera.left = -26;
    this.sunLight.shadow.camera.right = 26;
    this.sunLight.shadow.camera.top = 26;
    this.sunLight.shadow.camera.bottom = -26;
    this.sunLight.shadow.bias = -0.00045;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Subtle cool rim fill for architectural relief
    this.rimLight = new THREE.DirectionalLight('#8cb8f0', 0.45);
    this.rimLight.position.set(-24, 16, -90);
    this.scene.add(this.rimLight);

    // Dynamic 4-light architectural accent pool (no shadow overhead, smooth physical decay)
    this.pool = [
      new THREE.PointLight('#ffba73', 30, 38, 1.5),
      new THREE.PointLight('#7ab2f5', 22, 38, 1.5),
      new THREE.PointLight('#ffbe7d', 28, 38, 1.5),
      new THREE.PointLight('#4a98f5', 22, 38, 1.5),
    ];
    this.pool[0].position.set(-4, 6.2, -5.5);
    this.pool[1].position.set(4, 5.2, -10);
    this.pool[2].position.set(0, 5.4, -30);
    this.pool[3].position.set(0, 5.2, -45);
    this.pool.forEach((l) => this.scene.add(l));

    // Scratch colors for smooth zero-allocation lerp
    this._targetFog = new THREE.Color();
    this._targetSunColor = new THREE.Color();
    this._targetHemiSky = new THREE.Color();
    this._targetHemiGround = new THREE.Color();
    this._targetAccentA = new THREE.Color();
    this._targetAccentB = new THREE.Color();
    this._targetPos = new THREE.Vector3();
  }

  _bakeSkyDome(mode) {
    const w = 1024;
    const h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, mode.skyTop);
    grad.addColorStop(0.32, mode.skyMid);
    grad.addColorStop(0.5, mode.skyHorizon);
    grad.addColorStop(0.56, mode.skyGround);
    grad.addColorStop(1.0, '#070a10');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Architectural studio solar lobe so glass and brushed bronze pick up crisp speculars
    const sunX = mode.id === 'golden' ? w * 0.72 : mode.id === 'daylight' ? w * 0.62 : w * 0.3;
    const sunY = mode.id === 'golden' ? h * 0.44 : mode.id === 'daylight' ? h * 0.24 : h * 0.36;
    const sunR = mode.id === 'midnight' ? 140 : 190;
    const lobe = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, sunR);
    lobe.addColorStop(
      0,
      mode.id === 'midnight' ? 'rgba(130, 185, 255, 0.55)' : 'rgba(255, 236, 200, 0.96)'
    );
    lobe.addColorStop(
      0.32,
      mode.id === 'golden' ? 'rgba(245, 148, 72, 0.52)' : mode.id === 'daylight' ? 'rgba(255, 248, 232, 0.42)' : 'rgba(67, 139, 232, 0.22)'
    );
    lobe.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lobe;
    ctx.fillRect(0, 0, w, h);

    // Soft interior ceiling-strip reflections in upper dome for polished PBR realism
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle =
        mode.id === 'midnight'
          ? 'rgba(105, 165, 245, 0.14)'
          : 'rgba(255, 240, 214, 0.16)';
      ctx.fillRect(140 + i * 210, h * 0.14, 120, 10);
    }

    // Subtle twilight stars in midnight mode
    if (mode.id === 'midnight') {
      let s = 42;
      const rand = () => {
        s = (s * 16807) % 2147483647;
        return s / 2147483647;
      };
      ctx.fillStyle = 'rgba(220,236,255,0.65)';
      for (let i = 0; i < 160; i++) {
        ctx.fillRect(rand() * w, rand() * (h * 0.46), 1.5, 1.5);
      }
    }

    const skyTex = new THREE.CanvasTexture(canvas);
    skyTex.mapping = THREE.EquirectangularReflectionMapping;
    skyTex.colorSpace = THREE.SRGBColorSpace;
    skyTex.needsUpdate = true;

    const envRT = this.pmrem.fromEquirectangular(skyTex);
    return { skyTex, envRT };
  }

  getModeConfig() {
    return LIGHTING_MODES.find((m) => m.id === this.modeId) || LIGHTING_MODES[0];
  }

  setMode(modeId) {
    const mode = LIGHTING_MODES.find((m) => m.id === modeId);
    if (!mode) return;
    if (!this.envMaps[modeId]) {
      const { skyTex, envRT } = this._bakeSkyDome(mode);
      this.skyTextures[modeId] = skyTex;
      this.envMaps[modeId] = envRT;
    }
    this.modeId = modeId;
    this.skyMat.map = this.skyTextures[modeId];
    this.skyMat.needsUpdate = true;
    this.scene.environment = this.envMaps[modeId].texture;
  }

  update(delta, activeZone, nextZone, cameraPos) {
    const mode = this.getModeConfig();
    const lp = activeZone.lightingProfile;
    const damp = 1 - Math.exp(-delta * 2.6);

    // Keep sky dome centered around camera so horizon stays infinite
    this.skyDome.position.set(cameraPos.x, 0, cameraPos.z);

    // Smooth sun color & intensity
    this._targetSunColor.set(mode.sunColor);
    this.sunLight.color.lerp(this._targetSunColor, damp);
    const targetSunInt = mode.sunIntensity * lp.sunMult;
    this.sunLight.intensity += (targetSunInt - this.sunLight.intensity) * damp;

    // Quantized tight shadow frustum tracking along Z eliminates shimmer while keeping crisp shadows across exterior & rooms
    const snappedZ = Math.min(18, Math.round((cameraPos.z - 10) * 2) / 2);
    this._currentSunZ += (snappedZ - this._currentSunZ) * Math.min(1, delta * 8);
    this.sunLight.target.position.set(0, activeZone.floorY, this._currentSunZ);
    this.sunLight.position.set(
      mode.sunPos[0],
      mode.sunPos[1] + activeZone.floorY,
      this._currentSunZ + mode.sunPos[2]
    );
    this.sunLight.target.updateMatrixWorld();

    // Hemisphere bounce
    this._targetHemiSky.set(mode.hemiSky);
    this._targetHemiGround.set(mode.hemiGround);
    this.hemiLight.color.lerp(this._targetHemiSky, damp);
    this.hemiLight.groundColor.lerp(this._targetHemiGround, damp);
    const targetHemiInt = mode.hemiIntensity * lp.hemiMult;
    this.hemiLight.intensity += (targetHemiInt - this.hemiLight.intensity) * damp;

    // Fog color & density
    this._targetFog.set(lp.fogColor);
    if (this.modeId === 'daylight') {
      this._targetFog.lerp(new THREE.Color('#95a8bd'), 0.42);
    } else if (this.modeId === 'midnight') {
      this._targetFog.lerp(new THREE.Color('#040811'), 0.45);
    }
    this.scene.fog.color.lerp(this._targetFog, damp);
    const targetDensity = lp.fogDensity * mode.fogScale;
    this.scene.fog.density += (targetDensity - this.scene.fog.density) * damp;

    // Tone mapping exposure
    this.renderer.toneMappingExposure += (mode.exposure - this.renderer.toneMappingExposure) * damp;

    // Dynamic 4-light pool covering active zone & neighboring zone seamlessly
    this._targetAccentA.set(lp.accentA);
    this._targetAccentB.set(lp.accentB);
    this._targetPos.set(-3.4, activeZone.floorY + 5.8, activeZone.zCenter + 2.5);
    this.pool[0].position.lerp(this._targetPos, damp);
    this.pool[0].color.lerp(this._targetAccentA, damp);
    this.pool[0].intensity += (lp.accentAInt - this.pool[0].intensity) * damp;

    this._targetPos.set(3.4, activeZone.floorY + 5.2, activeZone.zCenter - 3.5);
    this.pool[1].position.lerp(this._targetPos, damp);
    this.pool[1].color.lerp(this._targetAccentB, damp);
    this.pool[1].intensity += (lp.accentBInt - this.pool[1].intensity) * damp;

    const nz = nextZone || activeZone;
    this._targetAccentA.set(nz.lightingProfile.accentA);
    this._targetAccentB.set(nz.lightingProfile.accentB);
    this._targetPos.set(-2.5, nz.floorY + 5.5, nz.zCenter + 3.0);
    this.pool[2].position.lerp(this._targetPos, damp);
    this.pool[2].color.lerp(this._targetAccentA, damp);
    this.pool[2].intensity += (nz.lightingProfile.accentAInt * 0.72 - this.pool[2].intensity) * damp;

    this._targetPos.set(2.5, nz.floorY + 4.8, nz.zCenter - 4.0);
    this.pool[3].position.lerp(this._targetPos, damp);
    this.pool[3].color.lerp(this._targetAccentB, damp);
    this.pool[3].intensity += (nz.lightingProfile.accentBInt * 0.72 - this.pool[3].intensity) * damp;
  }

  dispose() {
    Object.values(this.skyTextures).forEach((t) => t.dispose());
    Object.values(this.envMaps).forEach((rt) => rt.dispose());
    this.skyDome.geometry.dispose();
    this.skyMat.dispose();
    this.pmrem.dispose();
  }
}
