import * as THREE from 'three';
import { addBox, addRoundedBox, buildPortalWall } from './roomHelpers.js';

export function buildAILab(forge, screens) {
  const group = new THREE.Group();
  group.name = 'zone-04-ailab';

  const darkSlate = forge.get('darkSlateFloor');
  const titanium = forge.get('anodizedTitanium');
  const bronze = forge.get('brushedBronze');
  const glass = forge.get('architecturalGlass');
  const frosted = forge.get('frostedGlass');
  const concrete = forge.get('concreteWall');
  const coolLight = forge.get('coolLabLight');
  const cobalt = forge.get('cobaltAccent');
  const amber = forge.get('amberAccent');

  // --- FLOOR (z: -72 -> -102, y: 0) ---
  addBox(group, 27.0, 0.4, 30.4, darkSlate, 0, -0.2, -87.0, true);

  // Optical Airlock Vestibule (z: -72 -> -76)
  [-3.8, 3.8].forEach((vx) => {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 4.8), frosted);
    wall.rotation.y = Math.PI / 2;
    wall.position.set(vx, 2.4, -74.0);
    group.add(wall);
    addBox(group, 0.16, 4.8, 0.16, titanium, vx, 2.4, -72.2, false);
    addBox(group, 0.16, 4.8, 0.16, titanium, vx, 2.4, -75.8, false);
    addBox(group, 0.05, 0.04, 3.6, cobalt, vx * 0.94, 0.03, -74.0, false);
  });
  addBox(group, 7.8, 0.35, 4.0, titanium, 0, 4.95, -74.0, false);
  addBox(group, 7.2, 0.04, 0.08, coolLight, 0, 4.74, -75.8, false);

  // --- OCTAGONAL RESEARCH DOME CHAMBER (centered at 0, 0, -88, radius 13m, height 10.5m) ---
  const domeCenterZ = -88;
  const domeRadius = 12.6;

  // Radial bronze/cobalt inlaid floor rings around Neural Core
  const ringMat1 = new THREE.MeshStandardMaterial({
    color: '#438be8',
    emissive: new THREE.Color('#438be8'),
    emissiveIntensity: 1.2,
    roughness: 0.25,
  });
  [2.4, 4.8, 7.8, 10.6].forEach((r, idx) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(r, r + (idx === 0 ? 0.09 : 0.045), 64),
      idx % 2 === 0 ? ringMat1 : bronze
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.012, domeCenterZ);
    group.add(ring);
  });

  // Outer octagonal architectural wall shell + curved dome ribs rising to glowing skylight oculus
  const sideAngles = 8;
  for (let i = 0; i < sideAngles; i++) {
    const angle = (i / sideAngles) * Math.PI * 2 + Math.PI / 8;
    const wx = Math.cos(angle) * domeRadius;
    const wz = domeCenterZ + Math.sin(angle) * domeRadius;

    // Skip front (z ~ -75) and back (z ~ -101) portal walls
    const isNorthSouth = Math.abs(Math.sin(angle)) > 0.85;
    if (!isNorthSouth) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.45, 7.6, 10.4), concrete);
      panel.position.set(wx, 3.8, wz);
      panel.rotation.y = -angle;
      panel.receiveShadow = true;
      group.add(panel);
    }

    // Precision curved titanium structural dome rib rising toward skylight oculus
    const ribCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(Math.cos(angle) * (domeRadius - 0.3), 7.2, domeCenterZ + Math.sin(angle) * (domeRadius - 0.3)),
      new THREE.Vector3(Math.cos(angle) * 7.8, 10.1, domeCenterZ + Math.sin(angle) * 7.8),
      new THREE.Vector3(Math.cos(angle) * 3.0, 10.5, domeCenterZ + Math.sin(angle) * 3.0)
    );
    const ribGeo = new THREE.TubeGeometry(ribCurve, 18, 0.22, 8, false);
    const rib = new THREE.Mesh(ribGeo, titanium);
    group.add(rib);

    // Subtle linear cobalt light accent tracing each rib
    const stripGeo = new THREE.TubeGeometry(ribCurve, 18, 0.035, 6, false);
    const strip = new THREE.Mesh(stripGeo, cobalt);
    strip.position.y = -0.18;
    group.add(strip);
  }

  // Upper dome canopy shell (encloses room visually with zero void sky leakage)
  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(domeRadius + 0.8, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.42),
    new THREE.MeshStandardMaterial({
      color: '#0e1522',
      roughness: 0.72,
      metalness: 0.35,
      side: THREE.BackSide,
    })
  );
  canopy.position.set(0, 3.6, domeCenterZ);
  canopy.scale.set(1.05, 0.62, 1.05);
  group.add(canopy);

  // Glowing overhead skylight oculus ring
  const oculusFrame = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.18, 14, 48), titanium);
  oculusFrame.rotation.x = Math.PI / 2;
  oculusFrame.position.set(0, 10.45, domeCenterZ);
  group.add(oculusFrame);
  const oculusLight = new THREE.Mesh(new THREE.TorusGeometry(2.92, 0.08, 12, 48), coolLight);
  oculusLight.rotation.x = Math.PI / 2;
  oculusLight.position.set(0, 10.36, domeCenterZ);
  group.add(oculusLight);

  // --- HERO: AUTONOMOUS NEURAL CORE AT (0, 3.2, -88) ---
  const corePedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.9, 0.72, 32), titanium);
  corePedestal.position.set(0, 0.36, domeCenterZ);
  corePedestal.castShadow = true;
  corePedestal.receiveShadow = true;
  group.add(corePedestal);
  const pedRing = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.04, 12, 48), cobalt);
  pedRing.rotation.x = Math.PI / 2;
  pedRing.position.set(0, 0.74, domeCenterZ);
  group.add(pedRing);
  group.add(forge.createContactShadow(2.4, 2.4, 0, 0, domeCenterZ, 0.7));

  const coreGroup = new THREE.Group();
  coreGroup.position.set(0, 3.15, domeCenterZ);
  group.add(coreGroup);

  // Precision gimbaled containment rings
  const gRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.048, 14, 72), titanium);
  const gRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.04, 14, 64), bronze);
  const gRing3 = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.028, 12, 56), cobalt);
  gRing2.rotation.x = Math.PI * 0.38;
  gRing3.rotation.y = Math.PI * 0.35;
  coreGroup.add(gRing1, gRing2, gRing3);

  // Custom GLSL Volumetric Neural Field Sphere
  const neuralMat = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vLocal;
      void main() {
        vLocal = position;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uPrimary;
      uniform vec3 uSecondary;
      uniform float uTurbulence;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vLocal;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        float fresnel = pow(1.0 - max(0.0, dot(vNormal, viewDir)), 2.2);
        float waveA = sin(vLocal.x * 5.2 + uTime * uTurbulence) * cos(vLocal.y * 4.8 - uTime * 1.1);
        float waveB = sin((vLocal.z + vLocal.y) * 6.4 - uTime * (uTurbulence * 0.85));
        float field = 0.5 + 0.5 * (waveA * 0.6 + waveB * 0.4);
        vec3 col = mix(uPrimary, uSecondary, smoothstep(0.25, 0.88, field));
        float intensity = 0.48 + fresnel * 1.35 + field * 0.45;
        gl_FragColor = vec4(col * intensity, 0.78 + fresnel * 0.22);
      }
    `,
    uniforms: {
      uTime: { value: 0 },
      uPrimary: { value: new THREE.Color('#2d74d6') },
      uSecondary: { value: new THREE.Color('#9cd1ff') },
      uTurbulence: { value: 1.5 },
    },
    transparent: true,
  });
  const neuralSphere = new THREE.Mesh(new THREE.SphereGeometry(0.95, 48, 36), neuralMat);
  coreGroup.add(neuralSphere);

  // Subtle glowing inner plasma nucleus
  const innerCoreMat = new THREE.MeshBasicMaterial({ color: '#c4e4ff' });
  const innerCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38, 2), innerCoreMat);
  coreGroup.add(innerCore);

  // 500 Instanced Synaptic Nodes orbiting the Neural Core
  const nodeCount = 500;
  const nodeGeo = new THREE.SphereGeometry(0.026, 6, 6);
  const nodeMat = new THREE.MeshBasicMaterial({ color: '#8ac5ff' });
  const synapses = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
  const nodeSeeds = [];
  const dummy = new THREE.Object3D();
  let s = 5150;
  const rng = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < nodeCount; i++) {
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    const radius = 1.2 + rng() * 1.45;
    nodeSeeds.push({ theta, phi, radius, speed: 0.14 + rng() * 0.34, phase: rng() * Math.PI * 2 });
    dummy.position.set(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.sin(theta)
    );
    dummy.updateMatrix();
    synapses.setMatrixAt(i, dummy.matrix);
  }
  synapses.instanceMatrix.needsUpdate = true;
  coreGroup.add(synapses);

  // Curved glowing filament arcs wrapping around the Neural Core
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const arcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 1.5, -1.0, Math.sin(a) * 1.5),
      new THREE.Vector3(Math.cos(a + 0.6) * 2.1, 0.2, Math.sin(a + 0.6) * 2.1),
      new THREE.Vector3(Math.cos(a + 1.2) * 1.45, 1.15, Math.sin(a + 1.2) * 1.45),
    ]);
    const arc = new THREE.Mesh(
      new THREE.TubeGeometry(arcCurve, 22, 0.012, 6, false),
      i % 3 === 0 ? amber : cobalt
    );
    coreGroup.add(arc);
  }

  // 4 Floating Holographic Telemetry Displays surrounding the Core
  const holoMat = new THREE.MeshBasicMaterial({
    map: screens.getTexture('aiTelemetry'),
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
  });
  [
    [-3.6, 2.25, -83.8, 0.68],
    [3.6, 2.25, -83.8, -0.68],
    [-3.6, 2.25, -92.2, 2.46],
    [3.6, 2.25, -92.2, -2.46],
  ].forEach(([hx, hy, hz, ry]) => {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.05), holoMat);
    panel.position.set(hx, hy, hz);
    panel.rotation.y = ry;
    panel.userData.demoId = 'ai-playground';
    group.add(panel);
    // Thin titanium suspension frame edge
    const bar = addBox(group, 1.88, 0.03, 0.03, titanium, hx, hy - 0.54, hz, false);
    bar.rotation.y = ry;
  });

  // --- PERIMETER: 6 LIQUID-COOLED AI COMPUTE MONOLITHS ---
  [
    [-8.6, -82.5, 0.52],
    [-9.6, -88.0, 0],
    [-8.6, -93.5, -0.52],
    [8.6, -82.5, -0.52],
    [9.6, -91.5, 0.15],
    [8.4, -94.2, 0.58],
  ].forEach(([mx, mz, ry], idx) => {
    const mon = new THREE.Group();
    mon.position.set(mx, 0, mz);
    mon.rotation.y = ry + Math.PI / 2;
    addRoundedBox(mon, 1.5, 3.8, 0.9, titanium, 0, 1.9, 0, 0.04);
    // Vertical optical coolant tubes
    [-0.4, 0, 0.4].forEach((tx, tIdx) => {
      const tube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 3.1, 10),
        (idx + tIdx) % 3 === 0 ? amber : cobalt
      );
      tube.position.set(tx, 1.95, 0.47);
      mon.add(tube);
    });
    group.add(mon);
    group.add(forge.createContactShadow(1.1, 0.9, mx, 0, mz, 0.62));
  });

  // --- ARTICULATED 4-AXIS PRECISION ROBOTIC CALIBRATION ARM (x: +6.4, z: -86.5) ---
  const bench = new THREE.Group();
  bench.position.set(6.4, 0, -86.5);
  addRoundedBox(bench, 2.2, 0.86, 1.5, titanium, 0, 0.43, 0, 0.03);
  const benchTop = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.06, 1.44), glass);
  benchTop.position.set(0, 0.89, 0);
  bench.add(benchTop);
  addBox(bench, 2.04, 0.02, 1.34, cobalt, 0, 0.86, 0, false);

  const armBase = new THREE.Group();
  armBase.position.set(-0.2, 0.92, 0);
  const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.22, 18), forge.get('brushedAluminum'));
  turret.position.y = 0.11;
  armBase.add(turret);

  const shoulder = new THREE.Group();
  shoulder.position.set(0, 0.22, 0);
  const upperArm = addRoundedBox(shoulder, 0.14, 0.92, 0.14, bronze, 0, 0.42, 0, 0.03);
  upperArm.castShadow = true;

  const elbow = new THREE.Group();
  elbow.position.set(0, 0.84, 0);
  const jointMesh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), titanium);
  elbow.add(jointMesh);
  addRoundedBox(elbow, 0.1, 0.72, 0.1, forge.get('brushedAluminum'), 0, 0.34, 0, 0.02);

  const wrist = new THREE.Group();
  wrist.position.set(0, 0.7, 0);
  addBox(wrist, 0.18, 0.09, 0.12, titanium, 0, 0.04, 0, false);
  const sensorTip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.14, 10), amber);
  sensorTip.position.y = 0.14;
  wrist.add(sensorTip);

  elbow.add(wrist);
  shoulder.add(elbow);
  armBase.add(shoulder);
  bench.add(armBase);
  group.add(bench);
  group.add(forge.createContactShadow(1.4, 1.0, 6.4, 0, -86.5, 0.62));

  // --- PORTAL WALL INTO ZONE 05 SYSTEMS VAULT (z = -102) ---
  buildPortalWall(group, {
    z: -102,
    yBase: 0,
    totalWidth: 26,
    totalHeight: 10.0,
    portalWidth: 6.8,
    portalHeight: 4.8,
    wallMat: concrete,
    frameMat: titanium,
    accentLightMat: cobalt,
  });

  // Color state targets for live Neural Core mode switching
  const targetPrimary = new THREE.Color('#2d74d6');
  const targetSecondary = new THREE.Color('#9cd1ff');
  const targetNode = new THREE.Color('#8ac5ff');
  let targetTurb = 1.5;

  return {
    group,
    update(elapsed, delta, state) {
      const mode = state.aiCoreMode || 'inference';
      if (mode === 'training') {
        targetPrimary.set('#e86c16');
        targetSecondary.set('#ffd28a');
        targetNode.set('#ffaa55');
        targetTurb = 3.2;
      } else if (mode === 'multi-agent') {
        targetPrimary.set('#2888e8');
        targetSecondary.set('#f58220');
        targetNode.set('#7ec4ff');
        targetTurb = 2.25;
      } else {
        targetPrimary.set('#2d74d6');
        targetSecondary.set('#9cd1ff');
        targetNode.set('#8ac5ff');
        targetTurb = 1.45;
      }

      const damp = Math.min(1, delta * 3.5);
      neuralMat.uniforms.uTime.value = elapsed;
      neuralMat.uniforms.uPrimary.value.lerp(targetPrimary, damp);
      neuralMat.uniforms.uSecondary.value.lerp(targetSecondary, damp);
      neuralMat.uniforms.uTurbulence.value += (targetTurb - neuralMat.uniforms.uTurbulence.value) * damp;
      nodeMat.color.lerp(targetNode, damp);
      innerCoreMat.color.lerp(targetSecondary, damp);

      // Precision multi-axis gimbal rotation
      const spinMult = mode === 'training' ? 1.8 : mode === 'multi-agent' ? 1.35 : 0.9;
      gRing1.rotation.y = elapsed * 0.25 * spinMult;
      gRing1.rotation.x = Math.sin(elapsed * 0.2) * 0.28;
      gRing2.rotation.z = -elapsed * 0.34 * spinMult;
      gRing2.rotation.y = elapsed * 0.2 * spinMult;
      gRing3.rotation.x = elapsed * 0.48 * spinMult;
      innerCore.rotation.y = -elapsed * 0.6 * spinMult;
      innerCore.scale.setScalar(0.96 + Math.sin(elapsed * 2.4 * spinMult) * 0.08);

      // Orbiting 500 synaptic instances
      const pulseSpeed = 0.7 * spinMult;
      for (let i = 0; i < nodeCount; i++) {
        const ns = nodeSeeds[i];
        const th = ns.theta + elapsed * ns.speed * spinMult;
        const r = ns.radius + Math.sin(elapsed * pulseSpeed + ns.phase) * 0.14;
        dummy.position.set(
          r * Math.sin(ns.phi) * Math.cos(th),
          r * Math.cos(ns.phi) + Math.sin(elapsed * 0.9 + ns.phase) * 0.06,
          r * Math.sin(ns.phi) * Math.sin(th)
        );
        const sc = 0.75 + 0.5 * Math.sin(elapsed * 2.2 + ns.phase);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        synapses.setMatrixAt(i, dummy.matrix);
      }
      synapses.instanceMatrix.needsUpdate = true;

      // Smooth 4-axis robotic arm calibration kinematics
      armBase.rotation.y = Math.sin(elapsed * 0.52) * 0.72;
      shoulder.rotation.z = 0.22 + Math.sin(elapsed * 0.85) * 0.28;
      elbow.rotation.z = -1.05 + Math.cos(elapsed * 0.85) * 0.35;
      wrist.rotation.z = 0.68 + Math.sin(elapsed * 1.1) * 0.24;
    },
  };
}
