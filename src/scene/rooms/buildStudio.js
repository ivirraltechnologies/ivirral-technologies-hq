import * as THREE from 'three';
import {
  addBox,
  addRoundedBox,
  buildPortalWall,
  buildCurtainWallZ,
  buildChair,
  addCeilingLightStrip,
} from './roomHelpers.js';

function buildEngineerBay(parent, forge, screens, x, z, rotY) {
  const bay = new THREE.Group();
  bay.position.set(x, 0, z);
  bay.rotation.y = rotY;

  const oak = forge.get('whiteOak');
  const titanium = forge.get('anodizedTitanium');
  const bronze = forge.get('brushedBronze');
  const warmCove = forge.get('warmCoveLight');
  const fabric = forge.get('charcoalFabric');

  // Desk top & titanium trestle legs
  addRoundedBox(bay, 2.2, 0.06, 0.94, oak, 0, 0.75, 0, 0.02);
  addBox(bay, 0.07, 0.74, 0.78, titanium, -0.96, 0.37, 0, true);
  addBox(bay, 0.07, 0.74, 0.78, titanium, 0.96, 0.37, 0, true);
  // Acoustic felt privacy divider on rear edge
  addRoundedBox(bay, 2.1, 0.42, 0.04, fabric, 0, 1.0, -0.44, 0.02);

  // Dual curved-feel studio displays running live IDE & architecture sprint feeds
  [-0.5, 0.5].forEach((mx, i) => {
    const mon = new THREE.Group();
    mon.position.set(mx, 1.24, -0.24);
    mon.rotation.y = i === 0 ? 0.14 : -0.14;
    addBox(mon, 0.92, 0.52, 0.035, titanium, 0, 0, 0, true);
    const scrMat = new THREE.MeshBasicMaterial({
      map: screens.getTexture(i === 0 ? 'codeIde' : 'sprintBoard'),
    });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.46), scrMat);
    scr.position.set(0, 0, 0.022);
    scr.userData.demoId = i === 0 ? 'login' : 'dashboard';
    mon.add(scr);
    // Stand neck
    addBox(mon, 0.06, 0.24, 0.04, titanium, 0, -0.34, -0.02, false);
    addBox(mon, 0.22, 0.02, 0.18, titanium, 0, -0.45, -0.01, false);
    bay.add(mon);
  });

  // Minimal dark keyboard & matte desktop workstation tower
  addRoundedBox(bay, 0.42, 0.018, 0.15, titanium, -0.1, 0.79, 0.16, 0.008, false);
  addBox(bay, 0.2, 0.44, 0.42, titanium, 0.88, 0.22, -0.05, true);

  // Articulated brushed-bronze architect desk lamp
  addBox(bay, 0.14, 0.02, 0.14, bronze, -0.92, 0.79, -0.2, false);
  const arm = addBox(bay, 0.025, 0.46, 0.025, bronze, -0.92, 1.0, -0.15, false);
  arm.rotation.x = 0.28;
  addBox(bay, 0.28, 0.035, 0.05, bronze, -0.82, 1.21, -0.02, false);
  addBox(bay, 0.24, 0.015, 0.03, warmCove, -0.82, 1.19, -0.02, false);

  // Ergonomic task chair
  buildChair(bay, forge, 0, 0, 0.66, Math.PI, 'charcoalFabric');

  parent.add(bay);
  parent.add(forge.createContactShadow(1.35, 0.85, x, 0, z, 0.56));
}

export function buildStudio(forge, screens) {
  const group = new THREE.Group();
  group.name = 'zone-03-studio';

  const darkSlate = forge.get('darkSlateFloor');
  const concrete = forge.get('concreteWall');
  const titanium = forge.get('anodizedTitanium');
  const bronze = forge.get('brushedBronze');
  const walnut = forge.get('smokedWalnut');
  const travertine = forge.get('travertine');
  const glass = forge.get('architecturalGlass');
  const warmCove = forge.get('warmCoveLight');
  const coolLight = forge.get('coolLabLight');
  const amber = forge.get('amberAccent');

  // --- FLOOR (z: -44 -> -72, y: 0) & CEILING (y: 7.8) ---
  addBox(group, 24.4, 0.4, 28.2, darkSlate, 0, -0.2, -58.0, true);
  // Subtle brushed aluminum aisle guide rails
  [-2.65, 2.65].forEach((ax) => {
    addBox(group, 0.07, 0.014, 27.6, bronze, ax, 0.008, -58.0, false);
  });

  // Acoustic dark ceiling + exposed architectural beam grid
  addBox(group, 24.6, 0.45, 28.4, forge.get('warmPlasterCeiling'), 0, 8.02, -58.0, false);
  for (let i = 0; i < 8; i++) {
    const z = -46.2 - i * 3.4;
    addBox(group, 23.6, 0.36, 0.24, titanium, 0, 7.62, z, false);
  }
  [-6.2, 0, 6.2].forEach((lx) => {
    addCeilingLightStrip(group, forge, lx, 7.42, -58.0, 24, 0.14, lx === 0 ? 'coolLabLight' : 'warmCoveLight');
  });

  // Side walls: architectural concrete left with high acoustic panels, glass right overlooking skyline
  addBox(group, 0.45, 7.8, 28.2, concrete, -12.0, 3.9, -58.0, true);
  for (let p = 0; p < 5; p++) {
    addBox(group, 0.14, 3.2, 3.6, forge.get('acousticFabric'), -11.68, 3.8, -48.5 - p * 4.8, false);
  }
  buildCurtainWallZ(group, {
    x: 12,
    zStart: -44,
    zEnd: -72,
    height: 7.8,
    bays: 8,
    glassMat: glass,
    mullionMat: titanium,
  });

  // --- ENGINEERING WORKSTATION BAYS (clear central corridor x: -2.6..+2.6) ---
  buildEngineerBay(group, forge, screens, -5.8, -49.5, Math.PI * 0.5);
  buildEngineerBay(group, forge, screens, -5.8, -53.2, Math.PI * 0.5);
  buildEngineerBay(group, forge, screens, 5.8, -49.5, -Math.PI * 0.5);
  buildEngineerBay(group, forge, screens, 5.8, -53.2, -Math.PI * 0.5);
  buildEngineerBay(group, forge, screens, -5.8, -66.0, Math.PI * 0.5);

  // --- LEFT CENTER: PRODUCT PROTOTYPE SHOWCASE PLINTH (-4.5, 0, -58.5) ---
  const plinth = new THREE.Group();
  plinth.position.set(-4.5, 0, -58.5);
  addRoundedBox(plinth, 3.0, 0.96, 1.4, travertine, 0, 0.48, 0, 0.04);
  addBox(plinth, 2.86, 0.04, 1.26, amber, 0, 0.97, 0, false);
  addBox(plinth, 2.86, 0.06, 1.26, titanium, 0, 0.03, 0, false);

  // Floating sleek matte laptop prototype
  const laptop = new THREE.Group();
  laptop.position.set(-0.78, 1.32, 0.05);
  laptop.rotation.y = 0.25;
  addRoundedBox(laptop, 0.62, 0.024, 0.42, titanium, 0, 0, 0, 0.008);
  const lid = new THREE.Group();
  lid.position.set(0, 0.015, -0.2);
  lid.rotation.x = -0.32;
  addRoundedBox(lid, 0.62, 0.4, 0.02, titanium, 0, 0.2, 0, 0.006);
  const lapScr = new THREE.Mesh(
    new THREE.PlaneGeometry(0.57, 0.35),
    new THREE.MeshBasicMaterial({ map: screens.getTexture('designSystem') })
  );
  lapScr.position.set(0, 0.2, 0.013);
  lapScr.userData.demoId = 'ecommerce';
  lid.add(lapScr);
  laptop.add(lid);
  plinth.add(laptop);

  // Floating spatial glass interface slab
  const spatial = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.62),
    new THREE.MeshBasicMaterial({
      map: screens.getTexture('sprintBoard'),
      transparent: true,
      opacity: 0.92,
    })
  );
  spatial.position.set(0.62, 1.56, -0.05);
  spatial.rotation.y = -0.2;
  spatial.userData.demoId = 'dashboard';
  plinth.add(spatial);

  group.add(plinth);
  group.add(forge.createContactShadow(1.8, 1.0, -4.5, 0, -58.5, 0.62));

  // --- RIGHT REAR: GLASS-WALLED SPRINT ARCHITECTURE ROOM (x: +3.8 -> +11.6, z: -56 -> -68) ---
  // Perimeter acoustic glass partitions
  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 4.1), glass);
  frontGlass.position.set(7.7, 2.05, -56.2);
  group.add(frontGlass);
  const sideGlass = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 4.1), glass);
  sideGlass.rotation.y = Math.PI / 2;
  sideGlass.position.set(3.9, 2.05, -62.0);
  group.add(sideGlass);
  addBox(group, 7.8, 0.14, 0.18, titanium, 7.7, 4.12, -56.2, false);
  addBox(group, 0.18, 0.14, 11.8, titanium, 3.9, 4.12, -62.0, false);
  addBox(group, 0.18, 4.12, 0.18, titanium, 3.9, 2.06, -56.2, true);
  addBox(group, 0.18, 4.12, 0.18, titanium, 3.9, 2.06, -67.8, true);

  // Smoked walnut conference table + chairs
  addRoundedBox(group, 2.2, 0.08, 4.8, walnut, 7.6, 0.76, -62.0, 0.03);
  addBox(group, 1.2, 0.72, 0.14, titanium, 7.6, 0.36, -60.2, true);
  addBox(group, 1.2, 0.72, 0.14, titanium, 7.6, 0.36, -63.8, true);
  [-60.6, -62.0, -63.4].forEach((cz) => {
    buildChair(group, forge, 6.0, 0, cz, Math.PI * 0.5, 'charcoalFabric');
    buildChair(group, forge, 9.2, 0, cz, -Math.PI * 0.5, 'charcoalFabric');
  });

  // Large telemetry architecture display wall at back of sprint room
  addBox(group, 4.8, 2.6, 0.16, titanium, 7.6, 2.3, -67.4, true);
  const sprintWall = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 2.35),
    new THREE.MeshBasicMaterial({ map: screens.getTexture('sprintBoard') })
  );
  sprintWall.position.set(7.6, 2.3, -67.3);
  sprintWall.userData.demoId = 'dashboard';
  group.add(sprintWall);

  // Subtle floor illumination strip inside sprint room
  addBox(group, 0.06, 0.02, 10.6, coolLight, 4.15, 0.012, -62.0, false);

  // --- PORTAL WALL INTO ZONE 04 AI LABORATORY (z = -72) ---
  buildPortalWall(group, {
    z: -72,
    yBase: 0,
    totalWidth: 24,
    totalHeight: 7.8,
    portalWidth: 6.8,
    portalHeight: 4.6,
    wallMat: concrete,
    frameMat: titanium,
    accentLightMat: coolLight,
  });

  return {
    group,
    update(elapsed) {
      // Gentle hover float on prototype mockups
      laptop.position.y = 1.32 + Math.sin(elapsed * 1.15) * 0.04;
      spatial.position.y = 1.56 + Math.cos(elapsed * 0.95) * 0.05;
    },
  };
}
