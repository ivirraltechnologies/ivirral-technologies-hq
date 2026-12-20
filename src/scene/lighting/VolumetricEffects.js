import * as THREE from 'three';

function makeBuildingWindowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0c1320';
  ctx.fillRect(0, 0, 256, 512);

  let seed = 1337;
  const rng = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  for (let row = 0; row < 38; row++) {
    const floorLit = rng() > 0.3;
    for (let col = 0; col < 14; col++) {
      const lit = floorLit && rng() > 0.42;
      if (lit) {
        const warm = rng() > 0.36;
        ctx.fillStyle = warm
          ? `rgba(255, ${198 + Math.floor(rng() * 38)}, ${132 + Math.floor(rng() * 44)}, ${0.55 + rng() * 0.45})`
          : `rgba(${132 + Math.floor(rng() * 48)}, ${186 + Math.floor(rng() * 42)}, 255, ${0.42 + rng() * 0.4})`;
      } else {
        ctx.fillStyle = 'rgba(20, 32, 50, 0.72)';
      }
      ctx.fillRect(8 + col * 17.5, 8 + row * 13, 12, 7.5);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export class VolumetricEffects {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.name = 'volumetrics-and-skyline';
    this.scene = scene;
    this.beamMaterials = [];
    this.beacons = [];

    this._buildSunbeamShafts();
    this._buildDustMotes();
    this._buildExteriorCampusAndSkyline();

    this.scene.add(this.group);
  }

  _buildSunbeamShafts() {
    const vertexShader = /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `;

    const fragmentShader = /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        float fresnel = pow(abs(dot(vNormalView, vViewDir)), 1.65);
        float vertical = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.08, vUv.y);
        float shimmer = 0.88 + 0.12 * sin(vUv.x * 16.0 + uTime * 0.45 + vUv.y * 6.0);
        float alpha = fresnel * vertical * shimmer * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `;

    const beamConfigs = [
      // Atrium monumental shafts
      { pos: [6.2, 5.2, -3.5], rot: [0.18, 0, 0.56], rTop: 1.8, rBot: 4.8, h: 16 },
      { pos: [4.2, 5.5, -10.5], rot: [0.14, 0, 0.54], rTop: 1.5, rBot: 4.2, h: 15 },
      // Living Workspace clerestory shaft
      { pos: [6.0, 4.9, -29.0], rot: [0.12, 0, 0.58], rTop: 1.4, rBot: 4.2, h: 14 },
      // Executive Sky Pavilion panoramic twilight rays
      { pos: [6.5, 5.8, -148.5], rot: [0.12, 0, 0.62], rTop: 2.0, rBot: 5.5, h: 15 },
      { pos: [-5.2, 5.6, -150.0], rot: [0.14, 0, -0.45], rTop: 1.8, rBot: 4.8, h: 14 },
    ];

    beamConfigs.forEach((cfg) => {
      const geo = new THREE.CylinderGeometry(cfg.rTop, cfg.rBot, cfg.h, 24, 1, true);
      const mat = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          uColor: { value: new THREE.Color('#ffc98d') },
          uOpacity: { value: 0.15 },
          uTime: { value: 0 },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...cfg.pos);
      mesh.rotation.set(...cfg.rot);
      this.group.add(mesh);
      this.beamMaterials.push(mat);
    });
  }

  _buildDustMotes() {
    const count = 460;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);

    let seed = 9001;
    const rng = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rng() - 0.5) * 20;
      positions[i * 3 + 1] = 0.6 + rng() * 8.4;
      positions[i * 3 + 2] = 10 - rng() * 166;
      scales[i] = 0.6 + rng() * 1.4;
      phases[i] = rng() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    this.dustMat = new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `
        attribute float aScale;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.25 + aPhase) * 0.45;
          p.y += cos(uTime * 0.2 + aPhase * 1.3) * 0.3;
          p.z += sin(uTime * 0.18 + aPhase * 0.7) * 0.35;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float dist = max(1.0, -mv.z);
          gl_PointSize = clamp(aScale * 26.0 * uPixelRatio / dist, 1.0, 9.0);
          vAlpha = smoothstep(52.0, 8.0, dist) * (0.28 + 0.22 * sin(uTime * 1.1 + aPhase));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float glow = smoothstep(0.5, 0.05, d);
          gl_FragColor = vec4(uColor, glow * vAlpha);
        }
      `,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uColor: { value: new THREE.Color('#ffe0ba') },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const points = new THREE.Points(geo, this.dustMat);
    points.frustumCulled = false;
    this.group.add(points);
  }

  _buildExteriorCampusAndSkyline() {
    // Deep architectural campus terrain beneath and surrounding the HQ
    const groundGeo = new THREE.PlaneGeometry(760, 760);
    const groundMat = new THREE.MeshStandardMaterial({
      color: '#10151e',
      roughness: 0.9,
      metalness: 0.08,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -1.6, -70);
    ground.receiveShadow = false;
    this.group.add(ground);

    // Subtle elevated campus water/horizon plane flanking the cantilevered pavilion
    const cityLakeGeo = new THREE.PlaneGeometry(520, 260);
    const cityLakeMat = new THREE.MeshStandardMaterial({
      color: '#0b1728',
      roughness: 0.14,
      metalness: 0.72,
      envMapIntensity: 1.5,
    });
    const lake = new THREE.Mesh(cityLakeGeo, cityLakeMat);
    lake.rotation.x = -Math.PI / 2;
    lake.position.set(0, -1.45, -265);
    this.group.add(lake);

    // Instanced 3D Metropolis Skyline (172 architectural towers surrounding HQ & panoramic horizon)
    this.windowTex = makeBuildingWindowTexture();
    const towerGeo = new THREE.BoxGeometry(1, 1, 1);
    this.towerMat = new THREE.MeshStandardMaterial({
      color: '#1b2434',
      map: this.windowTex,
      emissive: new THREE.Color('#ffd3a0'),
      emissiveMap: this.windowTex,
      emissiveIntensity: 0.9,
      roughness: 0.35,
      metalness: 0.62,
      envMapIntensity: 1.15,
    });

    const towers = [];
    let seed = 4242;
    const rng = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };

    // Panoramic rear skyline framed through Executive Sky Pavilion (z: -185 -> -330)
    for (let i = 0; i < 88; i++) {
      const x = (rng() - 0.5) * 290;
      const z = -182 - rng() * 145;
      const w = 7 + rng() * 15;
      const d = 7 + rng() * 15;
      const h = 16 + Math.pow(rng(), 1.35) * 96 + (Math.abs(x) < 42 ? 12 : 0);
      towers.push({ x, z, w, d, h });
    }

    // Flanking left/right skyline visible through all curtain walls
    for (let i = 0; i < 84; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (36 + rng() * 115);
      const z = 55 - rng() * 240;
      const w = 7 + rng() * 16;
      const d = 7 + rng() * 16;
      const h = 12 + rng() * 64;
      towers.push({ x, z, w, d, h });
    }

    const inst = new THREE.InstancedMesh(towerGeo, this.towerMat, towers.length);
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();

    towers.forEach((tw, i) => {
      dummy.position.set(tw.x, -1.6 + tw.h / 2, tw.z);
      dummy.scale.set(tw.w, tw.h, tw.d);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);

      const shade = 0.65 + rng() * 0.45;
      tint.setRGB(shade * 0.9, shade * 0.95, shade * 1.05);
      inst.setColorAt(i, tint);

      if (tw.h > 58 && this.beacons.length < 18) {
        const bGeo = new THREE.SphereGeometry(0.42, 8, 8);
        const bMat = new THREE.MeshBasicMaterial({ color: '#ff4838' });
        const beacon = new THREE.Mesh(bGeo, bMat);
        beacon.position.set(tw.x, -1.6 + tw.h + 0.65, tw.z);
        this.group.add(beacon);
        this.beacons.push({ mesh: beacon, phase: rng() * Math.PI * 2 });
      }
    });
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    this.group.add(inst);

    // Sculptural exterior campus avenue trees flanking the outer corporate wings
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#3b332b', roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#2b4029', roughness: 0.78 });
    [-35, -40, 35, 40].forEach((tx, idx) => {
      const tz = idx % 2 === 0 ? 16 : 31;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 3.6, 8), trunkMat);
      trunk.position.set(tx, 0.2, tz);
      this.group.add(trunk);
      const canopy = new THREE.Mesh(new THREE.IcosahedronGeometry(2.1, 1), leafMat);
      canopy.scale.set(1.2, 0.78, 1.2);
      canopy.position.set(tx, 2.8, tz);
      this.group.add(canopy);
    });
  }

  update(elapsed, modeConfig) {
    this.dustMat.uniforms.uTime.value = elapsed;
    const beamTarget = new THREE.Color(modeConfig.beamColor);
    this.dustMat.uniforms.uColor.value.lerp(beamTarget, 0.08);

    this.beamMaterials.forEach((mat) => {
      mat.uniforms.uTime.value = elapsed;
      mat.uniforms.uColor.value.lerp(beamTarget, 0.08);
      mat.uniforms.uOpacity.value += (modeConfig.beamOpacity - mat.uniforms.uOpacity.value) * 0.08;
    });

    this.towerMat.emissiveIntensity +=
      (modeConfig.cityLitScale - this.towerMat.emissiveIntensity) * 0.08;

    this.beacons.forEach((b) => {
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.4 + b.phase);
      b.mesh.scale.setScalar(0.75 + pulse * 0.55);
    });
  }

  dispose() {
    this.windowTex.dispose();
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  }
}
