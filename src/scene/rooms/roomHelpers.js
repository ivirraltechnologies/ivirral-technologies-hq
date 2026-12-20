import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function addBox(parent, w, h, d, mat, x, y, z, shadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = shadow;
  mesh.receiveShadow = shadow;
  parent.add(mesh);
  return mesh;
}

export function addRoundedBox(parent, w, h, d, mat, x, y, z, radius = 0.04, shadow = true) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, radius), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = shadow;
  mesh.receiveShadow = shadow;
  parent.add(mesh);
  return mesh;
}

/**
 * Builds an architectural bulkhead wall spanning x: -halfW..halfW with a centered portal opening.
 */
export function buildPortalWall(parent, {
  z,
  yBase = 0,
  totalWidth = 24,
  totalHeight = 10,
  portalWidth = 7.4,
  portalHeight = 5.0,
  thickness = 0.55,
  wallMat,
  frameMat,
  accentLightMat = null,
}) {
  const group = new THREE.Group();
  const sideW = (totalWidth - portalWidth) / 2;

  // Left pier
  addBox(group, sideW, totalHeight, thickness, wallMat, -(portalWidth / 2 + sideW / 2), yBase + totalHeight / 2, z);
  // Right pier
  addBox(group, sideW, totalHeight, thickness, wallMat, portalWidth / 2 + sideW / 2, yBase + totalHeight / 2, z);
  // Header lintel
  const headH = totalHeight - portalHeight;
  if (headH > 0.05) {
    addBox(group, portalWidth, headH, thickness, wallMat, 0, yBase + portalHeight + headH / 2, z);
  }

  // Precision metallic portal jambs & soffit frame
  const fw = 0.18;
  const fd = thickness + 0.12;
  addBox(group, fw, portalHeight, fd, frameMat, -portalWidth / 2 + fw / 2, yBase + portalHeight / 2, z);
  addBox(group, fw, portalHeight, fd, frameMat, portalWidth / 2 - fw / 2, yBase + portalHeight / 2, z);
  addBox(group, portalWidth, fw, fd, frameMat, 0, yBase + portalHeight - fw / 2, z);

  // Subtle threshold strip on floor
  addBox(group, portalWidth, 0.02, 0.42, frameMat, 0, yBase + 0.01, z, false);

  // Optional recessed light reveal inside portal soffit
  if (accentLightMat) {
    addBox(group, portalWidth - 0.5, 0.04, 0.06, accentLightMat, 0, yBase + portalHeight - fw - 0.02, z, false);
    addBox(group, 0.04, portalHeight - 0.6, 0.06, accentLightMat, -portalWidth / 2 + fw + 0.02, yBase + (portalHeight - 0.4) / 2, z, false);
    addBox(group, 0.04, portalHeight - 0.6, 0.06, accentLightMat, portalWidth / 2 - fw - 0.02, yBase + (portalHeight - 0.4) / 2, z, false);
  }

  parent.add(group);
  return group;
}

/**
 * Builds a sleek floor-to-ceiling mullioned curtain wall along Z.
 */
export function buildCurtainWallZ(parent, {
  x,
  zStart,
  zEnd,
  yBase = 0,
  height = 10,
  bays = 6,
  glassMat,
  mullionMat,
  includeTransom = true,
}) {
  const len = Math.abs(zEnd - zStart);
  const zMid = (zStart + zEnd) / 2;

  const glass = new THREE.Mesh(new THREE.PlaneGeometry(len, height), glassMat);
  glass.rotation.y = Math.PI / 2;
  glass.position.set(x, yBase + height / 2, zMid);
  parent.add(glass);

  // Instanced vertical mullions
  const mGeo = new THREE.BoxGeometry(0.14, height, 0.12);
  const mullions = new THREE.InstancedMesh(mGeo, mullionMat, bays + 1);
  const dummy = new THREE.Object3D();
  for (let i = 0; i <= bays; i++) {
    const z = zStart + ((zEnd - zStart) * i) / bays;
    dummy.position.set(x, yBase + height / 2, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mullions.setMatrixAt(i, dummy.matrix);
  }
  mullions.instanceMatrix.needsUpdate = true;
  mullions.castShadow = true;
  parent.add(mullions);

  // Top & bottom sill rails
  addBox(parent, 0.22, 0.18, len, mullionMat, x, yBase + 0.09, zMid, false);
  addBox(parent, 0.26, 0.24, len, mullionMat, x, yBase + height - 0.12, zMid, false);
  if (includeTransom) {
    addBox(parent, 0.14, 0.08, len, mullionMat, x, yBase + height * 0.62, zMid, false);
  }
}

/**
 * Builds an architectural potted olive / ficus tree using multi-branch cylinders + clustered foliage.
 */
export function buildArchitecturalTree(parent, forge, x, y, z, scale = 1.0, seed = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  // Travertine planter cylinder
  const planter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58 * scale, 0.48 * scale, 0.72 * scale, 20),
    forge.get('travertine')
  );
  planter.position.y = 0.36 * scale;
  planter.castShadow = true;
  planter.receiveShadow = true;
  g.add(planter);

  // Dark soil ring
  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.51 * scale, 0.51 * scale, 0.04 * scale, 18),
    new THREE.MeshStandardMaterial({ color: '#241e19', roughness: 0.96 })
  );
  soil.position.y = 0.71 * scale;
  g.add(soil);

  // Main trunk + secondary angled branches
  const bark = forge.get('barkWood');
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05 * scale, 0.1 * scale, 1.5 * scale, 10),
    bark
  );
  trunk.position.set(0, 1.35 * scale, 0);
  trunk.rotation.z = (seed % 2 === 0 ? 1 : -1) * 0.09;
  trunk.castShadow = true;
  g.add(trunk);

  const branches = [
    [0.32, 2.05, 0.18, 0.55, 0.25],
    [-0.28, 2.15, -0.22, -0.48, -0.3],
    [0.12, 2.38, -0.3, -0.2, 0.42],
  ];
  const leafMat = forge.get('foliageLeaf');
  const clusterGeo = new THREE.IcosahedronGeometry(0.32 * scale, 1);

  branches.forEach(([bx, by, bz, rz, rx]) => {
    const bMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025 * scale, 0.045 * scale, 0.95 * scale, 8),
      bark
    );
    bMesh.position.set(bx * 0.5 * scale, by * 0.85 * scale, bz * 0.5 * scale);
    bMesh.rotation.set(rx, 0, rz);
    g.add(bMesh);

    for (let k = 0; k < 5; k++) {
      const ang = (k / 5) * Math.PI * 2 + seed;
      const puff = new THREE.Mesh(clusterGeo, leafMat);
      puff.position.set(
        (bx + Math.cos(ang) * 0.28) * scale,
        (by + 0.18 + (k % 2) * 0.22) * scale,
        (bz + Math.sin(ang) * 0.28) * scale
      );
      puff.scale.set(1.25, 0.72 + (k % 3) * 0.12, 1.15);
      puff.castShadow = true;
      g.add(puff);
    }
  });

  // Crown cluster
  const crown = new THREE.Mesh(clusterGeo, leafMat);
  crown.position.set(0, 2.65 * scale, 0);
  crown.scale.set(1.5, 0.85, 1.4);
  crown.castShadow = true;
  g.add(crown);

  parent.add(g);
  parent.add(forge.createContactShadow(0.85 * scale, 0.85 * scale, x, y, z, 0.65));
  return g;
}

/**
 * Sleek architectural task/conference chair.
 */
export function buildChair(parent, forge, x, y, z, rotY = 0, fabricKey = 'charcoalFabric', scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  g.scale.setScalar(scale);

  const metal = forge.get('matteBlackMetal');
  const fabric = forge.get(fabricKey);

  // 5-star architectural base
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = addBox(g, 0.035, 0.025, 0.28, metal, Math.sin(a) * 0.14, 0.06, Math.cos(a) * 0.14, false);
    leg.rotation.y = a;
  }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.36, 10), metal);
  stem.position.y = 0.25;
  g.add(stem);

  // Seat cushion
  addRoundedBox(g, 0.48, 0.07, 0.46, fabric, 0, 0.46, 0, 0.03);
  // Sculpted backrest
  const back = addRoundedBox(g, 0.45, 0.48, 0.055, fabric, 0, 0.74, -0.21, 0.025);
  back.rotation.x = -0.1;
  // Slim armrests
  addBox(g, 0.03, 0.18, 0.03, metal, -0.24, 0.56, -0.02, false);
  addBox(g, 0.03, 0.18, 0.03, metal, 0.24, 0.56, -0.02, false);
  addRoundedBox(g, 0.045, 0.025, 0.26, metal, -0.24, 0.65, 0.02, 0.01, false);
  addRoundedBox(g, 0.045, 0.025, 0.26, metal, 0.24, 0.65, 0.02, 0.01, false);

  parent.add(g);
  return g;
}

/**
 * Architectural linear ceiling light fixture with dark baffle housing.
 */
export function addCeilingLightStrip(parent, forge, x, y, z, length = 8, width = 0.16, lightKey = 'warmCoveLight') {
  addBox(parent, width + 0.06, 0.08, length + 0.06, forge.get('matteBlackMetal'), x, y + 0.03, z, false);
  addBox(parent, width, 0.02, length, forge.get(lightKey), x, y - 0.012, z, false);
}
