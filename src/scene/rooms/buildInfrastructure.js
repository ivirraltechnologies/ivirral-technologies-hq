import * as THREE from 'three';
import { addBox, addRoundedBox, buildPortalWall, addCeilingLightStrip } from './roomHelpers.js';

export function buildInfrastructure(forge, screens) {
  const group = new THREE.Group();
  group.name = 'zone-05-infrastructure';

  const darkSlate = forge.get('darkSlateFloor');
  const titanium = forge.get('anodizedTitanium');
  const aluminum = forge.get('brushedAluminum');
  const bronze = forge.get('brushedBronze');
  const concrete = forge.get('concreteWall');
  const glass = forge.get('architecturalGlass');
  const skywalkGlass = forge.get('skywalkGlass');
  const cobalt = forge.get('cobaltAccent');
  const amber = forge.get('amberAccent');
  const coolLight = forge.get('coolLabLight');

  // --- RECESSED SUB-FLOOR TRENCH (y: -0.68) WITH ANIMATED FIBER-OPTIC CONDUITS ---
  addBox(group, 24.4, 0.4, 28.4, darkSlate, 0, -0.88, -116.0, false);
  // Left & right solid gallery floors flanking central recessed trench
  addBox(group, 8.6, 0.68, 28.4, darkSlate, -7.7, -0.34, -116.0, true);
  addBox(group, 8.6, 0.68, 28.4, darkSlate, 7.7, -0.34, -116.0, true);

  // Structural illuminated laminated glass skywalk (x: -3.2 -> +3.2, z: -102 -> -130)
  const walkDeck = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 28.0), skywalkGlass);
  walkDeck.rotation.x = -Math.PI / 2;
  walkDeck.position.set(0, 0.0, -116.0);
  group.add(walkDeck);

  // Skywalk structural crossbeams & side steel rails
  for (let i = 0; i <= 14; i++) {
    const z = -102.2 - i * 1.96;
    addBox(group, 6.4, 0.09, 0.14, titanium, 0, -0.055, z, false);
  }
  [-3.2, 3.2].forEach((sx) => {
    addBox(group, 0.24, 0.14, 28.2, titanium, sx, -0.02, -116.0, false);
    addBox(group, 0.06, 0.03, 27.6, cobalt, sx * 0.94, 0.02, -116.0, false);
    // Low-profile glass balustrade bordering glass gallery walls
    const bal = new THREE.Mesh(new THREE.PlaneGeometry(27.6, 0.96), glass);
    bal.rotation.y = Math.PI / 2;
    bal.position.set(sx, 0.48, -116.0);
    group.add(bal);
    addBox(group, 0.06, 0.05, 27.6, aluminum, sx, 0.98, -116.0, false);
  });

  // Animated fiber-optic light conduit tubes inside sub-floor trench
  const fiberMat = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying vec2 vUv;
      void main() {
        float p1 = smoothstep(0.08, 0.0, abs(fract(vUv.x * 2.2 - uTime * 0.42) - 0.5));
        float p2 = smoothstep(0.06, 0.0, abs(fract(vUv.x * 3.4 - uTime * 0.65 + 0.37) - 0.5));
        vec3 base = mix(uColorA, uColorB, sin(vUv.x * 12.0) * 0.5 + 0.5) * 0.26;
        vec3 col = base + uColorA * p1 * 1.45 + uColorB * p2 * 1.15;
        gl_FragColor = vec4(col, 0.95);
      }
    `,
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color('#438be8') },
      uColorB: { value: new THREE.Color('#f58220') },
    },
  });

  for (let i = 0; i < 8; i++) {
    const fx = -2.45 + i * 0.7;
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 27.4, 8), fiberMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(fx, -0.45 + (i % 2) * 0.08, -116.0);
    group.add(pipe);
  }

  // --- ENCLOSURE WALLS & CEILING (y: 8.2) ---
  addBox(group, 24.6, 0.45, 28.4, forge.get('warmPlasterCeiling'), 0, 8.42, -116.0, false);
  addBox(group, 0.45, 8.2, 28.4, concrete, -12.0, 4.1, -116.0, true);
  addBox(group, 0.45, 8.2, 28.4, concrete, 12.0, 4.1, -116.0, true);

  // Overhead brushed aluminum cable trays & ribs
  [-5.8, 5.8].forEach((tx) => {
    addBox(group, 0.9, 0.14, 27.0, aluminum, tx, 6.2, -116.0, false);
    addCeilingLightStrip(group, forge, tx, 7.9, -116.0, 24, 0.12, 'coolLabLight');
  });
  addCeilingLightStrip(group, forge, 0, 7.9, -116.0, 24, 0.16, 'cobaltAccent');

  // --- 12 GLASS-ENCLOSED DARK-TITANIUM SERVER MONOLITH RACKS (6 left, 6 right) ---
  const rackPositions = [];
  for (let i = 0; i < 6; i++) {
    const rz = -105.5 - i * 3.85;
    rackPositions.push({ x: -7.2, z: rz, side: -1 });
    rackPositions.push({ x: 7.2, z: rz, side: 1 });
  }

  // Instanced LED status matrix (600+ softly pulsing cobalt & solar-amber indicators!)
  const ledPerRack = 54;
  const totalLeds = rackPositions.length * ledPerRack;
  const ledGeo = new THREE.BoxGeometry(0.055, 0.025, 0.02);
  const ledMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const leds = new THREE.InstancedMesh(ledGeo, ledMat, totalLeds);
  const ledMeta = [];
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  let s = 7777;
  const rng = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };

  let ledIdx = 0;
  rackPositions.forEach((rp) => {
    // Rack monolith chassis
    addRoundedBox(group, 1.4, 3.6, 2.3, titanium, rp.x, 1.8, rp.z, 0.04, true);
    // Subtle brushed aluminum vertical bevels facing central skywalk
    const frontX = rp.x - rp.side * 0.72;
    addBox(group, 0.04, 3.3, 0.05, aluminum, frontX, 1.8, rp.z - 1.05, false);
    addBox(group, 0.04, 3.3, 0.05, aluminum, frontX, 1.8, rp.z + 1.05, false);

    // Populate rack front LED blade grid (9 rows x 6 cols)
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 6; c++) {
        const ly = 0.55 + r * 0.31;
        const lz = rp.z - 0.8 + c * 0.32;
        dummy.position.set(frontX, ly, lz);
        dummy.rotation.y = Math.PI / 2;
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        leds.setMatrixAt(ledIdx, dummy.matrix);

        const isAmber = rng() > 0.78;
        color.set(isAmber ? '#f58220' : '#4fa0ff');
        leds.setColorAt(ledIdx, color);
        ledMeta.push({ isAmber, phase: rng() * Math.PI * 2, rate: 1.5 + rng() * 4.5 });
        ledIdx++;
      }
    }
  });
  leds.instanceMatrix.needsUpdate = true;
  if (leds.instanceColor) leds.instanceColor.needsUpdate = true;
  group.add(leds);

  // Glass gallery dividers enclosing the server aisles
  [-4.6, 4.6].forEach((gx) => {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(25.0, 4.6), glass);
    wall.rotation.y = Math.PI / 2;
    wall.position.set(gx, 2.3, -115.2);
    group.add(wall);
    addBox(group, 0.14, 0.14, 25.0, titanium, gx, 4.62, -115.2, false);
    addBox(group, 0.04, 0.025, 24.4, cobalt, gx, 0.02, -115.2, false);
  });

  // --- HERO: GLOBAL EDGE NETWORK HOLOGRAM (offset cleanly at x: -0.8, y: 2.3, z: -119.5) ---
  const globeGroup = new THREE.Group();
  globeGroup.position.set(-0.8, 2.3, -119.5);
  group.add(globeGroup);

  const globeRadius = 1.18;
  // Geodesic translucent shell
  const geoSphere = new THREE.Mesh(
    new THREE.IcosahedronGeometry(globeRadius, 2),
    new THREE.MeshBasicMaterial({
      color: '#438be8',
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    })
  );
  globeGroup.add(geoSphere);

  // Core subtle dark glass sphere
  const innerGlass = new THREE.Mesh(
    new THREE.SphereGeometry(globeRadius * 0.94, 28, 20),
    new THREE.MeshStandardMaterial({
      color: '#0a182d',
      roughness: 0.18,
      metalness: 0.45,
      transparent: true,
      opacity: 0.72,
    })
  );
  globeGroup.add(innerGlass);

  // Instanced surface data-matrix dots
  const dotCount = 260;
  const dotGeo = new THREE.SphereGeometry(0.02, 5, 5);
  const dotMat = new THREE.MeshBasicMaterial({ color: '#9acbff' });
  const dots = new THREE.InstancedMesh(dotGeo, dotMat, dotCount);
  for (let i = 0; i < dotCount; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / dotCount);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    dummy.position.set(
      globeRadius * Math.sin(phi) * Math.cos(theta),
      globeRadius * Math.cos(phi),
      globeRadius * Math.sin(phi) * Math.sin(theta)
    );
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(0.85 + rng() * 0.55);
    dummy.updateMatrix();
    dots.setMatrixAt(i, dummy.matrix);
  }
  dots.instanceMatrix.needsUpdate = true;
  globeGroup.add(dots);

  // 7 Regional hub coordinates & 10 animated intercontinental Bézier data arcs
  const hubs = [
    [12.97, 77.59],  // Bengaluru
    [1.35, 103.82],  // Singapore
    [35.67, 139.65], // Tokyo
    [50.11, 8.68],   // Frankfurt
    [51.5, -0.12],   // London
    [40.71, -74.0],  // New York
    [37.77, -122.4], // San Francisco
  ].map(([lat, lon]) => {
    const phi = ((90 - lat) * Math.PI) / 180;
    const theta = ((lon + 180) * Math.PI) / 180;
    return new THREE.Vector3(
      -globeRadius * Math.sin(phi) * Math.cos(theta),
      globeRadius * Math.cos(phi),
      globeRadius * Math.sin(phi) * Math.sin(theta)
    );
  });

  const routePairs = [
    [0, 1], [0, 3], [0, 4], [1, 2], [2, 6], [3, 4], [4, 5], [5, 6], [1, 3], [0, 2],
  ];
  const packetMeshes = [];
  const routeCurves = [];

  hubs.forEach((pt, idx) => {
    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 8, 8),
      idx === 0 ? amber : cobalt
    );
    marker.position.copy(pt);
    globeGroup.add(marker);
  });

  routePairs.forEach(([a, b], i) => {
    const p1 = hubs[a];
    const p2 = hubs[b];
    const mid = p1.clone().add(p2).multiplyScalar(0.5).normalize().multiplyScalar(globeRadius * 1.44);
    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    routeCurves.push(curve);

    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.011, 5, false),
      new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? '#f58220' : '#63b4ff',
        transparent: true,
        opacity: 0.65,
      })
    );
    globeGroup.add(tube);

    const packet = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 8, 8),
      new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? '#ffd091' : '#c2e4ff' })
    );
    globeGroup.add(packet);
    packetMeshes.push({ mesh: packet, speed: 0.25 + (i % 4) * 0.08, offset: i * 0.17 });
  });

  // Ground pedestal emitter base below floating globe
  const emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 0.26, 24), titanium);
  emitter.position.set(-0.8, 0.13, -119.5);
  group.add(emitter);
  const emitterRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.03, 10, 32), bronze);
  emitterRing.rotation.x = Math.PI / 2;
  emitterRing.position.set(-0.8, 0.28, -119.5);
  group.add(emitterRing);

  // Floating cloudMetrics telemetry panels beside the globe
  const metricPanelMat = new THREE.MeshBasicMaterial({
    map: screens.getTexture('cloudMetrics'),
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
  });
  const mpLeft = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.08), metricPanelMat);
  mpLeft.position.set(-3.1, 2.3, -117.2);
  mpLeft.rotation.y = 0.55;
  mpLeft.userData.demoId = 'cloud-console';
  group.add(mpLeft);

  const mpRight = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.08), metricPanelMat);
  mpRight.position.set(2.9, 2.3, -121.8);
  mpRight.rotation.y = -0.58;
  mpRight.userData.demoId = 'cloud-console';
  group.add(mpRight);

  // --- PORTAL WALL INTO ZONE 06 EXECUTIVE SKY PAVILION (z = -130) ---
  buildPortalWall(group, {
    z: -130,
    yBase: 0,
    totalWidth: 24,
    totalHeight: 8.6,
    portalWidth: 7.8,
    portalHeight: 5.4,
    wallMat: concrete,
    frameMat: bronze,
    accentLightMat: amber,
  });

  return {
    group,
    update(elapsed, _delta, state) {
      fiberMat.uniforms.uTime.value = elapsed;

      const trafficMult = state.edgeSurge ? 2.1 : 1.0;
      globeGroup.rotation.y = elapsed * 0.16 * trafficMult;
      packetMeshes.forEach((p, idx) => {
        const t = (elapsed * p.speed * trafficMult + p.offset) % 1;
        p.mesh.position.copy(routeCurves[idx].getPointAt(t));
      });

      // Staggered LED shimmer across server monoliths (updates color brightness subtly)
      for (let i = 0; i < totalLeds; i++) {
        const meta = ledMeta[i];
        const blink = 0.4 + 0.6 * Math.sin(elapsed * meta.rate * trafficMult + meta.phase);
        if (meta.isAmber) {
          color.setRGB(0.96 * blink, 0.51 * blink, 0.13 * blink);
        } else {
          color.setRGB(0.28 * blink, 0.62 * blink, 0.96 * blink);
        }
        leds.setColorAt(i, color);
      }
      if (leds.instanceColor) leds.instanceColor.needsUpdate = true;
    },
  };
}
