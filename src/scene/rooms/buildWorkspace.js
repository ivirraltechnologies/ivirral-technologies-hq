import * as THREE from 'three';
import {
  addBox,
  addRoundedBox,
  buildPortalWall,
  buildCurtainWallZ,
  buildArchitecturalTree,
  buildChair,
  addCeilingLightStrip,
} from './roomHelpers.js';

export function buildWorkspace(forge, screens) {
  const group = new THREE.Group();
  group.name = 'zone-02-workspace';

  const terrazzo = forge.get('terrazzoFloor');
  const whiteOak = forge.get('whiteOak');
  const walnut = forge.get('smokedWalnut');
  const travertine = forge.get('travertine');
  const bronze = forge.get('brushedBronze');
  const titanium = forge.get('anodizedTitanium');
  const glass = forge.get('architecturalGlass');
  const moss = forge.get('mossWall');
  const warmCove = forge.get('warmCoveLight');
  const fabric = forge.get('acousticFabric');
  const concrete = forge.get('concreteWall');

  // --- FLOOR (z: -16 -> -44, y: 0) & CEILING (y: 9.5) ---
  addBox(group, 24.4, 0.4, 28.2, terrazzo, 0, -0.2, -30.0, true);
  // Subtle bronze wayfinding strips along walkway
  [-2.6, 2.6].forEach((bx) => {
    addBox(group, 0.06, 0.014, 27.6, bronze, bx, 0.008, -30.0, false);
  });

  // Acoustic ceiling deck
  addBox(group, 24.6, 0.45, 28.4, forge.get('warmPlasterCeiling'), 0, 9.72, -30.0, false);
  // Instanced fluted European white oak ceiling slats (34 slats)
  const slatCount = 34;
  const slatGeo = new THREE.BoxGeometry(22.6, 0.34, 0.14);
  const slats = new THREE.InstancedMesh(slatGeo, whiteOak, slatCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < slatCount; i++) {
    const z = -17.2 - i * 0.78;
    dummy.position.set(0, 9.26, z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    slats.setMatrixAt(i, dummy.matrix);
  }
  slats.instanceMatrix.needsUpdate = true;
  group.add(slats);

  // Recessed warm linear light coves interleaved with oak slats
  [-6.8, -1.6, 4.4].forEach((lx) => {
    addCeilingLightStrip(group, forge, lx, 9.08, -30.0, 22, 0.14, 'warmCoveLight');
  });

  // --- LEFT SIDE: TWO-STORY BIOPHILIC LIVING MOSS WALL (x: -11.6) ---
  addBox(group, 0.45, 9.5, 28.2, concrete, -12.0, 4.75, -30.0, true);
  addBox(group, 0.28, 8.2, 18.6, moss, -11.62, 4.4, -29.5, true);
  // Vertical oak architectural fins framing moss bays
  for (let i = 0; i <= 8; i++) {
    const fz = -20.2 - i * 2.3;
    addBox(group, 0.44, 8.5, 0.16, whiteOak, -11.5, 4.4, fz, true);
  }
  // Base travertine trough planter beneath moss wall
  addBox(group, 1.35, 0.56, 19.2, travertine, -11.0, 0.28, -29.5, true);
  addBox(group, 1.1, 0.04, 18.6, warmCove, -11.2, 0.57, -29.5, false);

  // Right side full-height curtain wall overlooking campus skyline
  buildCurtainWallZ(group, {
    x: 12,
    zStart: -16,
    zEnd: -44,
    height: 9.5,
    bays: 8,
    glassMat: glass,
    mullionMat: titanium,
  });

  // --- INTERACTIVE GLASS DESIGN WALL (left-center, angled cleanly toward walkway) ---
  const wallMount = new THREE.Group();
  wallMount.position.set(-4.6, 0, -30.5);
  wallMount.rotation.y = 0.44;
  addBox(wallMount, 4.8, 2.75, 0.14, titanium, 0, 2.05, 0, true);
  addBox(wallMount, 4.88, 0.06, 0.18, bronze, 0, 0.68, 0, false);
  addBox(wallMount, 4.88, 0.06, 0.18, bronze, 0, 3.43, 0, false);
  addBox(wallMount, 0.22, 0.72, 0.22, titanium, -1.8, 0.36, 0, true);
  addBox(wallMount, 0.22, 0.72, 0.22, titanium, 1.8, 0.36, 0, true);

  const designWallScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(4.56, 2.56),
    new THREE.MeshBasicMaterial({ map: screens.getTexture('designSystem') })
  );
  designWallScreen.position.set(0, 2.05, 0.085);
  designWallScreen.userData.demoId = 'ecommerce';
  wallMount.add(designWallScreen);
  group.add(wallMount);
  group.add(forge.createContactShadow(2.8, 0.7, -4.6, 0, -30.5, 0.58));

  // Collaborative acoustic lounge pod (front-left)
  const podGroup = new THREE.Group();
  podGroup.position.set(-7.6, 0, -23.5);
  addRoundedBox(podGroup, 2.6, 0.4, 0.9, fabric, 0, 0.26, -1.1, 0.08);
  addRoundedBox(podGroup, 2.6, 0.58, 0.2, fabric, 0, 0.66, -1.46, 0.06);
  addRoundedBox(podGroup, 2.6, 0.4, 0.9, fabric, 0, 0.26, 1.1, 0.08);
  addRoundedBox(podGroup, 2.6, 0.58, 0.2, fabric, 0, 0.66, 1.46, 0.06);
  addRoundedBox(podGroup, 1.9, 0.08, 0.95, whiteOak, 0, 0.42, 0, 0.03);
  addBox(podGroup, 0.08, 0.4, 0.6, titanium, -0.65, 0.2, 0, false);
  addBox(podGroup, 0.08, 0.4, 0.6, titanium, 0.65, 0.2, 0, false);
  group.add(podGroup);
  group.add(forge.createContactShadow(2.1, 2.1, -7.6, 0, -23.5, 0.52));

  // Collaborative design table (rear-left, under moss wall)
  addRoundedBox(group, 4.2, 0.08, 1.45, whiteOak, -7.2, 0.76, -37.2, 0.03);
  addBox(group, 0.1, 0.74, 1.1, titanium, -8.8, 0.37, -37.2, true);
  addBox(group, 0.1, 0.74, 1.1, titanium, -5.6, 0.37, -37.2, true);
  group.add(forge.createContactShadow(2.3, 1.0, -7.2, 0, -37.2, 0.58));
  [-8.3, -7.2, -6.1].forEach((cx) => {
    buildChair(group, forge, cx, 0, -38.3, 0, 'acousticFabric');
    buildChair(group, forge, cx, 0, -36.1, Math.PI, 'acousticFabric');
  });
  // Warm low-slung pendant above rear design table
  addBox(group, 3.2, 0.08, 0.14, bronze, -7.2, 2.65, -37.2, false);
  addBox(group, 3.0, 0.03, 0.08, warmCove, -7.2, 2.6, -37.2, false);
  addBox(group, 0.02, 6.4, 0.02, titanium, -8.4, 5.85, -37.2, false);
  addBox(group, 0.02, 6.4, 0.02, titanium, -6.0, 5.85, -37.2, false);

  // --- RIGHT SIDE: CANTILEVERED SMOKED-WALNUT & GLASS MEZZANINE (y: +2.4m) ---
  // Mezzanine slab spanning x: +4.0 -> +11.9, z: -26 -> -42
  addBox(group, 7.9, 0.34, 16.0, walnut, 7.95, 2.23, -34.0, true);
  // Crisp bronze fascia trim
  addBox(group, 0.1, 0.38, 16.0, bronze, 4.0, 2.23, -34.0, false);
  addBox(group, 7.9, 0.1, 0.38, bronze, 7.95, 2.23, -26.0, false);
  // Indirect under-slab warm light cove
  addBox(group, 0.08, 0.04, 15.2, warmCove, 4.2, 2.04, -34.0, false);

  // Slender architectural steel support columns (far from walkway)
  [-28.5, -39.5].forEach((cz) => {
    addBox(group, 0.28, 2.2, 0.28, titanium, 5.2, 1.1, cz, true);
    addBox(group, 0.28, 2.2, 0.28, titanium, 10.6, 1.1, cz, true);
  });

  // Glass safety balustrade along mezzanine front & inner edges
  const balSide = new THREE.Mesh(new THREE.PlaneGeometry(16.0, 1.1), glass);
  balSide.rotation.y = Math.PI / 2;
  balSide.position.set(4.06, 2.95, -34.0);
  group.add(balSide);
  addBox(group, 0.07, 0.06, 16.0, bronze, 4.06, 3.52, -34.0, false);

  const balFront = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.1), glass);
  balFront.position.set(8.8, 2.95, -26.05);
  group.add(balFront);
  addBox(group, 5.6, 0.06, 0.07, bronze, 8.8, 3.52, -26.05, false);

  // Sculptural floating walnut staircase rising (z: -19.5 -> -26.0, x: 4.9 -> 6.3, y: 0 -> 2.4)
  const stepCount = 12;
  for (let i = 0; i < stepCount; i++) {
    const sy = 0.2 + (i / (stepCount - 1)) * 2.18;
    const sz = -19.8 - i * 0.56;
    addRoundedBox(group, 1.75, 0.08, 0.38, walnut, 5.1, sy, sz, 0.015, true);
    // Subtle step edge bronze riser light
    addBox(group, 1.65, 0.018, 0.03, warmCove, 5.1, sy - 0.04, sz + 0.16, false);
  }
  // Staircase diagonal stringer beam
  const stringer = addBox(group, 0.18, 0.32, 7.2, titanium, 5.88, 1.15, -22.9, true);
  stringer.rotation.x = 0.35;
  const handrail = addBox(group, 0.06, 0.06, 7.2, bronze, 4.28, 2.15, -22.9, false);
  handrail.rotation.x = 0.35;

  // Mezzanine studio design desk & dual monitors (y = 2.4)
  addRoundedBox(group, 3.6, 0.07, 1.0, whiteOak, 7.6, 3.16, -32.2, 0.02);
  addBox(group, 0.08, 0.74, 0.8, titanium, 6.1, 2.77, -32.2, true);
  addBox(group, 0.08, 0.74, 0.8, titanium, 9.1, 2.77, -32.2, true);
  [6.9, 8.3].forEach((mx) => {
    addBox(group, 0.92, 0.54, 0.04, titanium, mx, 3.62, -32.45, false);
    const scr = new THREE.Mesh(
      new THREE.PlaneGeometry(0.86, 0.48),
      new THREE.MeshBasicMaterial({ map: screens.getTexture('designSystem') })
    );
    scr.position.set(mx, 3.62, -32.42);
    scr.userData.demoId = 'ecommerce';
    group.add(scr);
    buildChair(group, forge, mx, 2.4, -31.35, Math.PI, 'charcoalFabric');
  });

  // Under-mezzanine warm lounge seating
  addRoundedBox(group, 2.8, 0.4, 0.9, forge.get('leatherCognac'), 8.2, 0.25, -35.0, 0.09);
  addRoundedBox(group, 2.8, 0.56, 0.22, forge.get('leatherCognac'), 8.2, 0.62, -35.35, 0.07);
  group.add(forge.createContactShadow(1.8, 0.9, 8.2, 0, -35.0, 0.55));

  // Potted architectural trees balancing left & right edges
  buildArchitecturalTree(group, forge, -9.2, 0, -18.5, 1.0, 5);
  buildArchitecturalTree(group, forge, 9.8, 2.4, -39.2, 0.95, 6);
  buildArchitecturalTree(group, forge, 9.8, 0, -21.2, 1.08, 7);

  // --- PORTAL WALL INTO ZONE 03 ENGINEERING STUDIO (z = -44) ---
  buildPortalWall(group, {
    z: -44,
    yBase: 0,
    totalWidth: 24,
    totalHeight: 9.5,
    portalWidth: 7.4,
    portalHeight: 4.9,
    wallMat: travertine,
    frameMat: titanium,
    accentLightMat: warmCove,
  });

  return {
    group,
    update() {},
  };
}
