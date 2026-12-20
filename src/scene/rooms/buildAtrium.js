import * as THREE from 'three';
import {
  addBox,
  addRoundedBox,
  buildPortalWall,
  buildCurtainWallZ,
  buildArchitecturalTree,
  addCeilingLightStrip,
} from './roomHelpers.js';

export function buildAtrium(forge, screens) {
  const group = new THREE.Group();
  group.name = 'zone-01-atrium';

  const travertine = forge.get('travertine');
  const terrazzo = forge.get('terrazzoFloor');
  const plazaStone = forge.get('plazaStone');
  const bronze = forge.get('brushedBronze');
  const titanium = forge.get('anodizedTitanium');
  const walnut = forge.get('smokedWalnut');
  const glass = forge.get('architecturalGlass');
  const water = forge.get('waterMirror');
  const warmCove = forge.get('warmCoveLight');
  const amber = forge.get('amberAccent');
  const ceilingMat = forge.get('warmPlasterCeiling');
  const concrete = forge.get('concreteWall');

  // --- EXTERIOR ARRIVAL PLAZA (z: +20 -> +2) ---
  addBox(group, 34, 0.4, 18.5, plazaStone, 0, -0.2, 11.2, true);
  // Central travertine arrival promenade carpet
  addBox(group, 7.6, 0.04, 16, travertine, 0, 0.015, 10, true);
  // Subtle bronze edge trims along walkway
  addBox(group, 0.12, 0.05, 16, bronze, -3.86, 0.02, 10, false);
  addBox(group, 0.12, 0.05, 16, bronze, 3.86, 0.02, 10, false);

  // Flanking calm reflecting water basins
  [-8.2, 8.2].forEach((bx) => {
    addBox(group, 7.2, 0.26, 12.6, concrete, bx, 0.11, 9.6, true);
    const basinWater = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 12.0), water);
    basinWater.rotation.x = -Math.PI / 2;
    basinWater.position.set(bx, 0.22, 9.6);
    group.add(basinWater);
    // Warm submerged uplight strips
    addBox(group, 0.08, 0.04, 10.6, warmCove, bx - (bx < 0 ? -3.05 : 3.05), 0.19, 9.6, false);
  });

  // Dramatic cantilevered exterior architectural canopy
  addBox(group, 28, 0.58, 10.5, concrete, 0, 7.2, 5.2, true);
  addBox(group, 27.6, 0.1, 10.0, walnut, 0, 6.88, 5.2, false);
  addBox(group, 24.4, 0.05, 0.18, warmCove, 0, 6.84, 9.6, false);
  // Monumental exterior canopy columns
  [-11.4, 11.4].forEach((cx) => {
    addBox(group, 0.72, 7.2, 0.72, travertine, cx, 3.6, 9.6, true);
    addBox(group, 0.78, 0.14, 0.78, bronze, cx, 0.07, 9.6, false);
  });

  // Exterior Architectural Brand Monolith Sign on plaza left
  addBox(group, 3.6, 1.55, 0.36, travertine, -5.8, 0.78, 11.8, true);
  addBox(group, 3.64, 0.06, 0.38, bronze, -5.8, 1.56, 11.8, false);
  const extSignTex = forge.createSignTexture('IVIRRAL', 'TECHNOLOGIES  ·  HQ', {
    width: 1024,
    height: 320,
    color: '#1b1d22',
    subColor: '#9c6326',
    font: '600 108px "Manrope", sans-serif',
    letterSpacing: true,
    accentLine: true,
  });
  const extSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.0),
    new THREE.MeshStandardMaterial({ map: extSignTex, transparent: true, roughness: 0.32, metalness: 0.12 })
  );
  extSign.position.set(-5.8, 0.84, 11.995);
  group.add(extSign);
  group.add(forge.createContactShadow(2.2, 0.6, -5.8, 0, 11.8, 0.62));

  // --- MONUMENTAL GLAZED ENTRY FACADE (z = +2) WITH ANIMATED SLIDING DOORS ---
  const facadeLeft = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 11.5), glass);
  facadeLeft.position.set(-7.2, 5.75, 2);
  group.add(facadeLeft);
  const facadeRight = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 11.5), glass);
  facadeRight.position.set(7.2, 5.75, 2);
  group.add(facadeRight);
  // Upper transom glass above doors
  const doorTransom = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 7.3), glass);
  doorTransom.position.set(0, 7.85, 2);
  group.add(doorTransom);

  // Facade structural titanium mullions
  [-12, -8.8, -5.6, -2.4, 2.4, 5.6, 8.8, 12].forEach((mx) => {
    addBox(group, 0.22, 11.5, 0.28, titanium, mx, 5.75, 2, true);
  });
  addBox(group, 24.2, 0.28, 0.32, titanium, 0, 4.28, 2, true);
  addBox(group, 24.2, 0.36, 0.36, titanium, 0, 11.35, 2, false);

  // Animated sliding double glass portal doors
  const doorLeft = new THREE.Group();
  const doorRight = new THREE.Group();
  doorLeft.position.set(-1.18, 0, 1.92);
  doorRight.position.set(1.18, 0, 1.92);

  [doorLeft, doorRight].forEach((dg) => {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.32, 4.14), glass);
    pane.position.set(0, 2.09, 0);
    dg.add(pane);
    addBox(dg, 2.34, 0.1, 0.08, bronze, 0, 0.05, 0, false);
    addBox(dg, 2.34, 0.1, 0.08, bronze, 0, 4.12, 0, false);
    addBox(dg, 0.08, 4.14, 0.08, bronze, -1.14, 2.09, 0, false);
    addBox(dg, 0.08, 4.14, 0.08, bronze, 1.14, 2.09, 0, false);
  });
  // Door brushed-bronze handles
  addBox(doorLeft, 0.05, 0.9, 0.12, bronze, 0.88, 1.25, 0.06, false);
  addBox(doorRight, 0.05, 0.9, 0.12, bronze, -0.88, 1.25, 0.06, false);
  group.add(doorLeft, doorRight);

  // --- DOUBLE-HEIGHT ATRIUM INTERIOR (z: +2 -> -16, x: -12 -> +12, ceiling 11.5m) ---
  addBox(group, 24.4, 0.4, 18.2, terrazzo, 0, -0.2, -7.0, true);
  // Geometric brushed-bronze floor inlay bands
  [-6, 0, 6].forEach((ix) => {
    addBox(group, 0.08, 0.014, 17.6, bronze, ix, 0.008, -7.0, false);
  });
  [-2.5, -7.2, -12.0].forEach((iz) => {
    addBox(group, 22, 0.014, 0.08, bronze, 0, 0.008, iz, false);
  });

  // Ceiling slab + recessed architectural skylight coffer
  addBox(group, 24.6, 0.5, 18.4, ceilingMat, 0, 11.75, -7.0, false);
  addBox(group, 14, 0.14, 9.5, bronze, 0, 11.46, -7.2, false);
  addBox(group, 13.2, 0.06, 8.8, warmCove, 0, 11.4, -7.2, false);
  // Fluted architectural walnut ceiling ribs
  for (let i = 0; i < 12; i++) {
    const z = 0.6 - i * 1.4;
    if (z < -2.6 && z > -11.8) continue;
    addBox(group, 22.8, 0.28, 0.14, walnut, 0, 11.34, z, false);
  }
  addCeilingLightStrip(group, forge, -8.5, 11.38, -7.0, 14, 0.14, 'warmCoveLight');
  addCeilingLightStrip(group, forge, 8.5, 11.38, -7.0, 14, 0.14, 'warmCoveLight');

  // Side curtain walls with architectural piers
  buildCurtainWallZ(group, {
    x: -12,
    zStart: 2,
    zEnd: -16,
    height: 11.5,
    bays: 6,
    glassMat: glass,
    mullionMat: titanium,
  });
  buildCurtainWallZ(group, {
    x: 12,
    zStart: 2,
    zEnd: -16,
    height: 11.5,
    bays: 6,
    glassMat: glass,
    mullionMat: titanium,
  });

  // --- MONUMENTAL RECEPTION MONOLITH & FLUTED TRAVERTINE FEATURE WALL (left side) ---
  const wallGroup = new THREE.Group();
  wallGroup.position.set(-7.6, 0, -9.2);
  wallGroup.rotation.y = 0.48;
  addBox(wallGroup, 7.8, 9.6, 0.65, travertine, 0, 4.8, 0, true);
  // Fluted walnut & bronze vertical fins on right third of feature wall
  for (let f = 0; f < 10; f++) {
    addBox(wallGroup, 0.12, 9.2, 0.26, walnut, -3.5 + f * 0.24, 4.6, 0.36, false);
  }
  // High-resolution crisp architectural backlit brand logo on feature wall
  const wallSignTex = forge.createSignTexture('IVIRRAL', 'TECHNOLOGIES', {
    width: 1024,
    height: 280,
    color: '#201e1b',
    subColor: '#a86424',
    font: '600 104px "Manrope", sans-serif',
    letterSpacing: true,
    accentLine: true,
  });
  const wallSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 1.2),
    new THREE.MeshStandardMaterial({
      map: wallSignTex,
      transparent: true,
      roughness: 0.28,
      metalness: 0.25,
    })
  );
  wallSign.position.set(1.1, 4.4, 0.34);
  wallGroup.add(wallSign);
  // Concealed vertical amber light wash on feature wall
  addBox(wallGroup, 0.06, 9.0, 0.08, amber, 3.86, 4.5, 0.34, false);
  group.add(wallGroup);

  // Sculpted Travertine Reception Desk
  const deskGroup = new THREE.Group();
  deskGroup.position.set(-5.4, 0, -6.4);
  deskGroup.rotation.y = 0.48;
  addRoundedBox(deskGroup, 4.8, 1.06, 1.15, travertine, 0, 0.56, 0, 0.06);
  // Recessed bronze kickplate & underglow
  addBox(deskGroup, 4.5, 0.14, 0.96, bronze, 0, 0.07, 0, false);
  addBox(deskGroup, 4.2, 0.03, 0.06, warmCove, 0, 0.12, 0.51, false);
  // Smoked walnut transaction ledge
  addRoundedBox(deskGroup, 2.2, 0.08, 0.56, walnut, 0.85, 1.12, 0.32, 0.02);
  // Concierge monitor on back edge
  addBox(deskGroup, 0.72, 0.42, 0.04, titanium, -0.5, 1.32, -0.22, false);
  const deskScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.66, 0.36),
    new THREE.MeshBasicMaterial({ map: screens.getTexture('receptionBrand') })
  );
  deskScreen.position.set(-0.5, 1.32, -0.245);
  deskScreen.rotation.y = Math.PI;
  deskGroup.add(deskScreen);
  group.add(deskGroup);
  group.add(forge.createContactShadow(2.7, 1.0, -5.4, 0, -6.4, 0.65));

  // Right-side architectural lounge seating & brand welcome screen
  const screenMonolith = new THREE.Group();
  screenMonolith.position.set(7.6, 0, -9.2);
  screenMonolith.rotation.y = -0.48;
  addBox(screenMonolith, 5.2, 3.1, 0.28, titanium, 0, 2.3, 0, true);
  addBox(screenMonolith, 4.8, 0.08, 0.32, bronze, 0, 0.74, 0, false);
  const liveAtriumScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(4.78, 2.68),
    new THREE.MeshBasicMaterial({ map: screens.getTexture('receptionBrand') })
  );
  liveAtriumScreen.position.set(0, 2.3, 0.155);
  screenMonolith.add(liveAtriumScreen);
  addBox(screenMonolith, 0.55, 0.76, 0.34, titanium, -1.5, 0.38, 0, true);
  addBox(screenMonolith, 0.55, 0.76, 0.34, titanium, 1.5, 0.38, 0, true);
  group.add(screenMonolith);

  // Sculptural curved lounge sofa + travertine coffee table
  const sofa = new THREE.Group();
  sofa.position.set(6.4, 0, -4.4);
  sofa.rotation.y = -0.65;
  addRoundedBox(sofa, 2.8, 0.42, 0.96, forge.get('acousticFabric'), 0, 0.28, 0, 0.1);
  addRoundedBox(sofa, 2.8, 0.58, 0.24, forge.get('acousticFabric'), 0, 0.66, -0.38, 0.08);
  addRoundedBox(sofa, 0.22, 0.42, 0.92, walnut, -1.42, 0.36, 0, 0.04);
  addRoundedBox(sofa, 0.22, 0.42, 0.92, walnut, 1.42, 0.36, 0, 0.04);
  group.add(sofa);
  group.add(forge.createContactShadow(1.8, 0.9, 6.4, 0, -4.4, 0.6));

  const table = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.62, 0.38, 24), travertine);
  table.position.set(4.8, 0.19, -5.6);
  table.castShadow = true;
  table.receiveShadow = true;
  group.add(table);
  group.add(forge.createContactShadow(0.85, 0.85, 4.8, 0, -5.6, 0.55));

  // Sculpted architectural olive trees inside atrium
  buildArchitecturalTree(group, forge, -9.2, 0, -1.8, 1.25, 1);
  buildArchitecturalTree(group, forge, 9.2, 0, -1.6, 1.2, 2);
  buildArchitecturalTree(group, forge, -8.8, 0, -13.6, 1.05, 3);
  buildArchitecturalTree(group, forge, 8.8, 0, -13.6, 1.1, 4);

  // --- HERO: IVIRRAL KINETIC ORBITAL SCULPTURE (suspended at (0, 6.3, -7.2)) ---
  const sculpture = new THREE.Group();
  sculpture.position.set(0, 6.3, -7.2);

  // Ceiling suspension cable
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 5.2, 10), titanium);
  cable.position.y = 2.6;
  sculpture.add(cable);

  const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.065, 18, 84), bronze);
  const ringMid = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.055, 16, 72), titanium);
  const ringInner = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.048, 16, 64), bronze);
  ringMid.rotation.x = Math.PI * 0.32;
  ringInner.rotation.y = Math.PI * 0.4;
  sculpture.add(ringOuter, ringMid, ringInner);

  // Orbiting bronze satellite nodes
  const orbNode = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), amber);
  orbNode.position.set(2.3, 0, 0);
  ringOuter.add(orbNode);

  // Faceted solar-amber optical core
  const coreMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.56, 1),
    new THREE.MeshPhysicalMaterial({
      color: '#ffab52',
      emissive: new THREE.Color('#f58220'),
      emissiveIntensity: 1.35,
      roughness: 0.14,
      metalness: 0.2,
      clearcoat: 1.0,
      envMapIntensity: 1.6,
    })
  );
  sculpture.add(coreMesh);
  group.add(sculpture);

  // Subtle floor medallion directly under orbital sculpture
  const med = new THREE.Mesh(new THREE.RingGeometry(2.38, 2.48, 64), bronze);
  med.rotation.x = -Math.PI / 2;
  med.position.set(0, 0.012, -7.2);
  group.add(med);

  // --- PORTAL WALL INTO ZONE 02 (z = -16) ---
  buildPortalWall(group, {
    z: -16,
    yBase: 0,
    totalWidth: 24,
    totalHeight: 11.5,
    portalWidth: 8.2,
    portalHeight: 5.8,
    wallMat: travertine,
    frameMat: bronze,
    accentLightMat: warmCove,
  });

  // Ground reflection indicator & subtle camera-driven door state
  let doorOpen = 0;

  return {
    group,
    update(elapsed, delta, state) {
      // Smoothly open front sliding glass doors when visitor is near or past arrival
      const camZ = state.cameraZ ?? 16;
      const shouldOpen = camZ < 13.5 ? 1 : 0;
      doorOpen += (shouldOpen - doorOpen) * Math.min(1, delta * 3.2);
      doorLeft.position.x = -1.18 - doorOpen * 1.9;
      doorRight.position.x = 1.18 + doorOpen * 1.9;

      // Kinetic Orbital Sculpture precision motion
      ringOuter.rotation.y = elapsed * 0.26;
      ringOuter.rotation.z = Math.sin(elapsed * 0.18) * 0.16;
      ringMid.rotation.x = Math.PI * 0.32 + elapsed * 0.34;
      ringMid.rotation.y = -elapsed * 0.22;
      ringInner.rotation.y = Math.PI * 0.4 + elapsed * 0.52;
      ringInner.rotation.z = elapsed * 0.28;
      coreMesh.rotation.y = -elapsed * 0.45;
      coreMesh.scale.setScalar(1.0 + Math.sin(elapsed * 1.6) * 0.045);

      return { doorOpen };
    },
  };
}
