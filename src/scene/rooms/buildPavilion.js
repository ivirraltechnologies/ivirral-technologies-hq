import * as THREE from 'three';
import {
  addBox,
  addRoundedBox,
  buildCurtainWallZ,
  buildArchitecturalTree,
  buildChair,
  addCeilingLightStrip,
} from './roomHelpers.js';

export function buildPavilion(forge, screens) {
  const group = new THREE.Group();
  group.name = 'zone-06-pavilion';

  const terrazzo = forge.get('terrazzoFloor');
  const walnut = forge.get('smokedWalnut');
  const travertine = forge.get('travertine');
  const bronze = forge.get('brushedBronze');
  const titanium = forge.get('anodizedTitanium');
  const glass = forge.get('architecturalGlass');
  const warmCove = forge.get('warmCoveLight');
  const amber = forge.get('amberAccent');
  const cobalt = forge.get('cobaltAccent');
  const concrete = forge.get('concreteWall');

  // --- ASCENDING GALLERY RAMP (z: -130 -> -138, y: 0 -> +1.8m) ---
  const rampLen = 8.4;
  const rampSlope = Math.atan2(1.8, 8.0);
  const rampMesh = addBox(group, 7.6, 0.36, rampLen, terrazzo, 0, 0.72, -134.0, true);
  rampMesh.rotation.x = rampSlope;
  // Side enclosure walls along ascending gallery
  [-4.2, 4.2].forEach((rx) => {
    const rWall = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 4.2), glass);
    rWall.rotation.y = Math.PI / 2;
    rWall.position.set(rx, 2.7, -134.0);
    group.add(rWall);
    const rail = addBox(group, 0.14, 0.1, 8.4, bronze, rx, 1.98, -134.0, false);
    rail.rotation.x = rampSlope;
    const strip = addBox(group, 0.06, 0.04, 8.2, warmCove, rx * 0.88, 1.02, -134.0, false);
    strip.rotation.x = rampSlope;
  });

  // Solid architectural skirt under ramp & side fill slabs closing the z:-130..-138 gap
  addBox(group, 8.4, 1.8, 8.2, concrete, -8.2, 0.9, -134.0, true);
  addBox(group, 8.4, 1.8, 8.2, concrete, 8.2, 0.9, -134.0, true);
  addBox(group, 25.0, 0.45, 8.4, forge.get('warmPlasterCeiling'), 0, 9.2, -134.0, false);

  // --- CANTILEVERED EXECUTIVE SKY PAVILION (z: -138 -> -158, x: -13 -> +13, y: +1.8m) ---
  const floorY = 1.8;
  addBox(group, 26.4, 0.65, 20.6, terrazzo, 0, floorY - 0.325, -148.0, true);
  // Subtle perimeter structural fascia bronze edge
  addBox(group, 26.6, 0.16, 0.24, bronze, 0, floorY - 0.06, -158.1, false);
  // Floor inlay carpet medallion around executive table
  const inlay = addBox(group, 10.6, 0.018, 6.2, walnut, 0, floorY + 0.009, -148.5, false);
  inlay.receiveShadow = true;

  // Dramatic cantilevered roof canopy slab (interior height 9.2m -> y: +11.0m)
  addBox(group, 27.6, 0.52, 21.8, forge.get('warmPlasterCeiling'), 0, 11.26, -148.0, false);
  // Warm smoked-walnut architectural ceiling soffit planks
  for (let i = 0; i < 12; i++) {
    const z = -139.0 - i * 1.65;
    addBox(group, 24.8, 0.16, 0.42, walnut, 0, 10.9, z, false);
  }
  addCeilingLightStrip(group, forge, -8.5, 10.82, -148.0, 16, 0.14, 'warmCoveLight');
  addCeilingLightStrip(group, forge, 8.5, 10.82, -148.0, 16, 0.14, 'warmCoveLight');

  // --- 270-DEGREE PANORAMIC FLOOR-TO-CEILING CURTAIN WALL ---
  buildCurtainWallZ(group, {
    x: -13,
    zStart: -138,
    zEnd: -158,
    yBase: floorY,
    height: 9.2,
    bays: 6,
    glassMat: glass,
    mullionMat: bronze,
    includeTransom: false,
  });
  buildCurtainWallZ(group, {
    x: 13,
    zStart: -138,
    zEnd: -158,
    yBase: floorY,
    height: 9.2,
    bays: 6,
    glassMat: glass,
    mullionMat: bronze,
    includeTransom: false,
  });

  // Monumental Rear Panorama Glass Wall overlooking 3D Metropolis Skyline (z = -158)
  const rearGlass = new THREE.Mesh(new THREE.PlaneGeometry(26.0, 9.2), glass);
  rearGlass.position.set(0, floorY + 4.6, -158.0);
  group.add(rearGlass);
  [-13, -8.6, -4.3, 0, 4.3, 8.6, 13].forEach((mx) => {
    addBox(group, 0.16, 9.2, 0.18, bronze, mx, floorY + 4.6, -158.0, true);
  });
  addBox(group, 26.2, 0.2, 0.24, bronze, 0, floorY + 0.1, -158.0, false);
  addBox(group, 26.2, 0.24, 0.28, bronze, 0, floorY + 9.08, -158.0, false);

  // Subtle recessed perimeter floor-wash light framing the panorama
  addBox(group, 24.8, 0.03, 0.08, warmCove, 0, floorY + 0.015, -157.5, false);

  // --- HERO: 7-METER SMOKED-WALNUT & TRAVERTINE EXECUTIVE TABLE ---
  const tableGroup = new THREE.Group();
  tableGroup.position.set(0, floorY, -148.5);
  addRoundedBox(tableGroup, 7.2, 0.1, 2.25, walnut, 0, 0.78, 0, 0.04);
  // Recessed bronze edge inlay ring on tabletop
  addBox(tableGroup, 6.8, 0.016, 1.86, bronze, 0, 0.832, 0, false);
  addBox(tableGroup, 6.66, 0.018, 1.72, walnut, 0, 0.834, 0, false);
  // Twin sculpted travertine pedestal legs
  addRoundedBox(tableGroup, 0.65, 0.74, 1.35, travertine, -2.1, 0.37, 0, 0.06);
  addRoundedBox(tableGroup, 0.65, 0.74, 1.35, travertine, 2.1, 0.37, 0, 0.06);
  group.add(tableGroup);
  group.add(forge.createContactShadow(4.1, 1.6, 0, floorY, -148.5, 0.62));

  // 8 Architectural Cognac-Leather Executive Chairs
  [-2.2, -0.75, 0.75, 2.2].forEach((cx) => {
    buildChair(group, forge, cx, floorY, -146.9, Math.PI, 'leatherCognac', 1.04);
    buildChair(group, forge, cx, floorY, -150.1, 0, 'leatherCognac', 1.04);
  });

  // Dramatic Brushed-Bronze Architectural Linear Chandelier
  const chandY = floorY + 4.35;
  addBox(group, 6.4, 0.12, 0.36, bronze, 0, chandY, -148.5, false);
  addBox(group, 6.1, 0.04, 0.18, warmCove, 0, chandY - 0.07, -148.5, false);
  [-2.5, 2.5].forEach((cx) => {
    addBox(group, 0.025, 4.75, 0.025, titanium, cx, chandY + 2.4, -148.5, false);
  });

  // --- INTERACTIVE HOLOGRAPHIC ARCHITECTURAL BLUEPRINT CENTERPIECE ---
  const blueprintGroup = new THREE.Group();
  blueprintGroup.position.set(0, floorY + 1.02, -148.5);
  group.add(blueprintGroup);

  // Subtle glowing projector plinth pad on table
  const projPad = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.24, 0.04, 48),
    new THREE.MeshBasicMaterial({ color: '#438be8', transparent: true, opacity: 0.25 })
  );
  blueprintGroup.add(projPad);
  const projRing = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.018, 8, 48), amber);
  projRing.rotation.x = Math.PI / 2;
  projRing.position.y = 0.025;
  blueprintGroup.add(projRing);

  // Multi-tier holographic building / digital stack model
  const layerArch = new THREE.Group();
  const layerSys = new THREE.Group();
  const layerGrowth = new THREE.Group();
  blueprintGroup.add(layerArch, layerSys, layerGrowth);

  const wireCobalt = new THREE.MeshBasicMaterial({
    color: '#73b9ff',
    wireframe: true,
    transparent: true,
    opacity: 0.72,
  });
  const wireAmber = new THREE.MeshBasicMaterial({
    color: '#f58220',
    wireframe: true,
    transparent: true,
    opacity: 0.85,
  });
  const glassCore = new THREE.MeshBasicMaterial({
    color: '#438be8',
    transparent: true,
    opacity: 0.2,
  });

  // Tier 1: HQ architectural campus block wireframe
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.34, 0.72), wireCobalt);
  b1.position.y = 0.22;
  const b1Fill = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.3, 0.68), glassCore);
  b1Fill.position.y = 0.22;
  layerArch.add(b1, b1Fill);

  // Tier 2: Systems microservice mesh cubes
  [-0.5, 0, 0.5].forEach((sx, idx) => {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), idx === 1 ? wireAmber : wireCobalt);
    cube.position.set(sx, 0.62, idx === 1 ? 0.14 : -0.1);
    layerSys.add(cube);
  });

  // Tier 3: Scale orbital beacon spire
  const spire = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), wireAmber);
  spire.position.y = 1.04;
  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.012, 8, 40), amber);
  orbitRing.rotation.x = Math.PI / 2;
  orbitRing.position.y = 1.04;
  layerGrowth.add(spire, orbitRing);

  // Warm travertine credenza & architectural ficus trees framing lounge corners
  addRoundedBox(group, 3.4, 0.78, 0.68, travertine, -9.2, floorY + 0.39, -145.5, 0.04);
  addBox(group, 3.3, 0.04, 0.62, walnut, -9.2, floorY + 0.8, -145.5, false);
  group.add(forge.createContactShadow(2.0, 0.6, -9.2, floorY, -145.5, 0.56));

  // Freestanding Partnership & Direct Contact Display Board (driven by screens.pavilionBoard)
  if (screens) {
    const pBoard = new THREE.Group();
    pBoard.position.set(-7.6, floorY, -151.2);
    pBoard.rotation.y = 0.62;
    addBox(pBoard, 4.4, 2.52, 0.16, titanium, 0, 2.15, 0, true);
    addBox(pBoard, 4.46, 0.06, 0.2, bronze, 0, 0.88, 0, false);
    addBox(pBoard, 4.46, 0.06, 0.2, bronze, 0, 3.42, 0, false);
    addBox(pBoard, 0.24, 0.88, 0.24, titanium, -1.5, 0.44, 0, true);
    addBox(pBoard, 0.24, 0.88, 0.24, titanium, 1.5, 0.44, 0, true);
    const pScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(4.16, 2.34),
      new THREE.MeshBasicMaterial({ map: screens.getTexture('pavilionBoard') })
    );
    pScreen.position.set(0, 2.15, 0.095);
    pScreen.userData.demoId = 'form';
    pBoard.add(pScreen);
    group.add(pBoard);
    group.add(forge.createContactShadow(2.5, 0.7, -7.6, floorY, -151.2, 0.56));
  }

  // Warm sculptural lounge floor lamp on right foreground
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.9, 10), bronze);
  lampStem.position.set(9.4, floorY + 0.95, -145.2);
  group.add(lampStem);
  const lampGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), warmCove);
  lampGlobe.position.set(9.4, floorY + 1.95, -145.2);
  group.add(lampGlobe);

  buildArchitecturalTree(group, forge, -10.5, floorY, -155.2, 1.25, 8);
  buildArchitecturalTree(group, forge, 10.5, floorY, -155.2, 1.22, 9);
  buildArchitecturalTree(group, forge, -10.5, floorY, -140.8, 1.05, 10);

  return {
    group,
    update(elapsed, _delta, state) {
      const layer = state.blueprintLayer || 'architecture';
      layerArch.rotation.y = elapsed * 0.24;
      layerSys.rotation.y = -elapsed * 0.34;
      layerGrowth.rotation.y = elapsed * 0.48;

      const archTargetY = layer === 'architecture' ? 0.08 : 0.0;
      const sysTargetY = layer === 'systems' ? 0.14 : 0.0;
      const growthTargetY = layer === 'growth' ? 0.18 : 0.0;

      layerArch.position.y += (archTargetY + Math.sin(elapsed * 1.1) * 0.02 - layerArch.position.y) * 0.1;
      layerSys.position.y += (sysTargetY + Math.cos(elapsed * 1.25) * 0.025 - layerSys.position.y) * 0.1;
      layerGrowth.position.y += (growthTargetY + Math.sin(elapsed * 1.5) * 0.03 - layerGrowth.position.y) * 0.1;

      layerArch.scale.setScalar(layer === 'architecture' ? 1.12 : 0.96);
      layerSys.scale.setScalar(layer === 'systems' ? 1.24 : 0.94);
      layerGrowth.scale.setScalar(layer === 'growth' ? 1.28 : 0.92);
    },
  };
}
