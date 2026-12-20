import * as THREE from 'three';

const ATTIRE_PALETTES = [
  { suit: '#262c36', inner: '#e8e4dc', trouser: '#1d222a', skin: '#c89b7b', hair: '#231e1b' },
  { suit: '#4a433d', inner: '#f0ebe2', trouser: '#2d2926', skin: '#b58465', hair: '#1d1815' },
  { suit: '#1d2b3e', inner: '#dce3ec', trouser: '#161e2a', skin: '#d6ac8e', hair: '#2c221d' },
  { suit: '#8d8072', inner: '#f4f1ea', trouser: '#383430', skin: '#ab7858', hair: '#181412' },
  { suit: '#313742', inner: '#c9a97c', trouser: '#20242c', skin: '#cfa080', hair: '#241e1a' },
];

function createHumanRig(paletteIdx = 0, heightScale = 1.0, seated = false) {
  const p = ATTIRE_PALETTES[paletteIdx % ATTIRE_PALETTES.length];
  const suitMat = new THREE.MeshStandardMaterial({ color: p.suit, roughness: 0.72, metalness: 0.04 });
  const innerMat = new THREE.MeshStandardMaterial({ color: p.inner, roughness: 0.65, metalness: 0.02 });
  const trouserMat = new THREE.MeshStandardMaterial({ color: p.trouser, roughness: 0.76, metalness: 0.03 });
  const skinMat = new THREE.MeshStandardMaterial({ color: p.skin, roughness: 0.56, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: p.hair, roughness: 0.82, metalness: 0.02 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#14161a', roughness: 0.42, metalness: 0.12 });

  const root = new THREE.Group();
  root.scale.setScalar(heightScale);

  const pelvis = new THREE.Group();
  pelvis.position.y = seated ? 0.52 : 0.93;
  root.add(pelvis);

  // Pelvis block
  const hip = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.145, 0.16, 12), trouserMat);
  hip.scale.set(1.22, 1, 0.78);
  hip.castShadow = true;
  pelvis.add(hip);

  // Torso / tailored architectural blazer
  const torso = new THREE.Group();
  torso.position.y = 0.08;
  const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.14, 0.5, 14), suitMat);
  jacket.scale.set(1.2, 1, 0.72);
  jacket.position.y = 0.25;
  jacket.castShadow = true;
  torso.add(jacket);

  // Crisp inner shirt lapel
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.09, 0.12, 10), innerMat);
  collar.position.set(0, 0.47, 0.02);
  torso.add(collar);

  // Neck + sculpted head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.55, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.1, 10), skinMat);
  neck.position.y = 0.04;
  headGroup.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 14), skinMat);
  head.scale.set(0.88, 1.08, 0.94);
  head.position.y = 0.17;
  head.castShadow = true;
  headGroup.add(head);
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.114, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hair.scale.set(0.9, 1.06, 0.98);
  hair.position.set(0, 0.185, -0.01);
  headGroup.add(hair);
  torso.add(headGroup);

  // Articulated arms (left & right shoulder + forearm pivots)
  const makeArm = (side) => {
    const sh = new THREE.Group();
    sh.position.set(side * 0.225, 0.46, 0);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.28, 10), suitMat);
    upper.position.y = -0.14;
    upper.castShadow = true;
    sh.add(upper);

    const el = new THREE.Group();
    el.position.y = -0.28;
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.25, 10), suitMat);
    fore.position.y = -0.12;
    el.add(fore);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), skinMat);
    hand.position.y = -0.26;
    el.add(hand);
    sh.add(el);
    torso.add(sh);
    return { sh, el };
  };

  const armL = makeArm(-1);
  const armR = makeArm(1);
  pelvis.add(torso);

  // Articulated legs (left & right thigh + calf pivots)
  const makeLeg = (side) => {
    const hipJ = new THREE.Group();
    hipJ.position.set(side * 0.095, -0.06, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.056, 0.42, 10), trouserMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    hipJ.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.42;
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.042, 0.41, 10), trouserMat);
    calf.position.y = -0.2;
    calf.castShadow = true;
    knee.add(calf);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.065, 0.21), shoeMat);
    shoe.position.set(0, -0.42, 0.045);
    knee.add(shoe);

    hipJ.add(knee);
    pelvis.add(hipJ);
    return { hipJ, knee };
  };

  const legL = makeLeg(-1);
  const legR = makeLeg(1);

  if (seated) {
    legL.hipJ.rotation.x = -Math.PI * 0.48;
    legR.hipJ.rotation.x = -Math.PI * 0.48;
    legL.knee.rotation.x = Math.PI * 0.48;
    legR.knee.rotation.x = Math.PI * 0.48;
    armL.sh.rotation.x = -0.62;
    armR.sh.rotation.x = -0.62;
    armL.el.rotation.x = -0.78;
    armR.el.rotation.x = -0.78;
  }

  return { root, pelvis, torso, headGroup, armL, armR, legL, legR };
}

export class HumanSystem {
  constructor(forge) {
    this.group = new THREE.Group();
    this.group.name = 'living-humans';
    this.walkers = [];
    this.actors = [];

    this._populate(forge);
  }

  _populate(forge) {
    // 1. ATRIUM CONCIERGE (behind reception monolith, facing welcoming entry)
    const concierge = createHumanRig(2, 1.0, false);
    concierge.root.position.set(-6.0, 0, -7.2);
    concierge.root.rotation.y = 0.52;
    this.group.add(concierge.root);
    this.actors.push({ rig: concierge, type: 'concierge', phase: 0 });

    // 2. FOUR WALKING PROFESSIONALS along smooth closed Catmull-Rom walkways
    const walkerDefs = [
      {
        palette: 0,
        scale: 1.02,
        speed: 0.036,
        offset: 0.1,
        points: [
          new THREE.Vector3(3.2, 0, -3.2),
          new THREE.Vector3(3.2, 0, -13.5),
          new THREE.Vector3(1.6, 0, -14.8),
          new THREE.Vector3(1.8, 0, -2.5),
        ],
      },
      {
        palette: 3,
        scale: 0.96,
        speed: 0.032,
        offset: 0.45,
        points: [
          new THREE.Vector3(5.6, 2.4, -27.6),
          new THREE.Vector3(5.6, 2.4, -39.5),
          new THREE.Vector3(8.8, 2.4, -39.5),
          new THREE.Vector3(8.8, 2.4, -27.6),
        ],
      },
      {
        palette: 1,
        scale: 1.0,
        speed: 0.03,
        offset: 0.7,
        points: [
          new THREE.Vector3(-2.1, 0, -47.0),
          new THREE.Vector3(-2.1, 0, -68.5),
          new THREE.Vector3(2.1, 0, -68.5),
          new THREE.Vector3(2.1, 0, -47.0),
        ],
      },
      {
        palette: 4,
        scale: 0.98,
        speed: 0.025,
        offset: 0.25,
        points: [
          new THREE.Vector3(-7.8, 1.8, -142.5),
          new THREE.Vector3(-7.8, 1.8, -154.0),
          new THREE.Vector3(7.8, 1.8, -154.0),
          new THREE.Vector3(7.8, 1.8, -142.5),
        ],
      },
    ];

    walkerDefs.forEach((wd) => {
      const rig = createHumanRig(wd.palette, wd.scale, false);
      const curve = new THREE.CatmullRomCurve3(wd.points, true, 'catmullrom', 0.3);
      const shadow = forge.createContactShadow(0.32, 0.32, 0, wd.points[0].y, 0, 0.56);
      this.group.add(rig.root, shadow);
      this.walkers.push({ rig, curve, shadow, speed: wd.speed, offset: wd.offset });
    });

    // 3. FIVE SEATED ENGINEERS & DESIGNERS with natural typing motion
    const seatedDefs = [
      { pos: [6.9, 2.4, -31.35], rotY: Math.PI, p: 1 },
      { pos: [-5.14, 0, -49.5], rotY: -Math.PI * 0.5, p: 0 },
      { pos: [-5.14, 0, -53.2], rotY: -Math.PI * 0.5, p: 2 },
      { pos: [5.14, 0, -49.5], rotY: Math.PI * 0.5, p: 4 },
      { pos: [5.14, 0, -53.2], rotY: Math.PI * 0.5, p: 3 },
    ];
    seatedDefs.forEach((sd, i) => {
      const rig = createHumanRig(sd.p, 0.99, true);
      rig.root.position.set(...sd.pos);
      rig.root.rotation.y = sd.rotY;
      this.group.add(rig.root);
      this.actors.push({ rig, type: 'typing', phase: i * 1.4 });
    });

    // 4. FOUR STANDING COLLABORATORS & AI RESEARCHERS
    const standDefs = [
      { pos: [-3.4, 0, -28.8], rotY: -2.4, p: 1 },  // Workspace Design Wall collaborator
      { pos: [-2.6, 0, -29.8], rotY: -2.1, p: 3 },  // Design Wall colleague
      { pos: [-3.2, 0, -84.2], rotY: 0.72, p: 2 },  // AI Lab Neural Core researcher
      { pos: [5.0, 0, -85.4], rotY: 1.15, p: 0 },   // AI Lab Robotic bench specialist
    ];
    standDefs.forEach((sd, i) => {
      const rig = createHumanRig(sd.p, 0.98 + (i % 2) * 0.04, false);
      rig.root.position.set(...sd.pos);
      rig.root.rotation.y = sd.rotY;
      const sh = forge.createContactShadow(0.32, 0.32, sd.pos[0], sd.pos[1], sd.pos[2], 0.54);
      this.group.add(rig.root, sh);
      this.actors.push({ rig, type: 'standing', phase: i * 1.9 });
    });
  }

  update(elapsed) {
    // Update walking professionals with natural opposite-arm/leg gait & vertical stride bounce
    this.walkers.forEach((w, idx) => {
      const t = (elapsed * w.speed + w.offset) % 1;
      const pos = w.curve.getPointAt(t);
      const nextPos = w.curve.getPointAt((t + 0.01) % 1);
      w.rig.root.position.copy(pos);
      w.rig.root.lookAt(nextPos.x, pos.y, nextPos.z);
      w.shadow.position.set(pos.x, pos.y + 0.01, pos.z);

      const stride = elapsed * 4.8 + idx * 1.7;
      const swing = Math.sin(stride);
      w.rig.legL.hipJ.rotation.x = swing * 0.42;
      w.rig.legR.hipJ.rotation.x = -swing * 0.42;
      w.rig.legL.knee.rotation.x = Math.max(0, -swing) * 0.5;
      w.rig.legR.knee.rotation.x = Math.max(0, swing) * 0.5;
      w.rig.armL.sh.rotation.x = -swing * 0.34;
      w.rig.armR.sh.rotation.x = swing * 0.34;
      w.rig.armL.el.rotation.x = -0.22;
      w.rig.armR.el.rotation.x = -0.22;
      w.rig.pelvis.position.y = 0.93 + Math.abs(Math.cos(stride)) * 0.032;
      w.rig.torso.rotation.y = swing * 0.06;
    });

    // Update seated typists, collaborators, and concierge
    this.actors.forEach((a) => {
      const ph = a.phase;
      if (a.type === 'typing') {
        a.rig.torso.scale.z = 1 + Math.sin(elapsed * 1.4 + ph) * 0.02;
        a.rig.headGroup.rotation.y = Math.sin(elapsed * 0.45 + ph) * 0.24;
        a.rig.headGroup.rotation.x = 0.14 + Math.cos(elapsed * 0.6 + ph) * 0.05;
        a.rig.armL.el.rotation.x = -0.78 + Math.sin(elapsed * 6.5 + ph) * 0.06;
        a.rig.armR.el.rotation.x = -0.78 + Math.cos(elapsed * 7.1 + ph) * 0.06;
      } else if (a.type === 'standing') {
        a.rig.headGroup.rotation.y = Math.sin(elapsed * 0.5 + ph) * 0.22;
        a.rig.armR.sh.rotation.x = -0.35 + Math.sin(elapsed * 1.2 + ph) * 0.18;
        a.rig.armR.el.rotation.x = -0.65 + Math.cos(elapsed * 1.2 + ph) * 0.16;
        a.rig.torso.rotation.z = Math.sin(elapsed * 0.65 + ph) * 0.022;
      } else if (a.type === 'concierge') {
        a.rig.headGroup.rotation.y = Math.sin(elapsed * 0.35) * 0.16;
        a.rig.torso.scale.z = 1 + Math.sin(elapsed * 1.1) * 0.02;
        a.rig.armL.sh.rotation.x = -0.14;
        a.rig.armR.sh.rotation.x = -0.18 + Math.sin(elapsed * 0.9) * 0.08;
      }
    });
  }

  dispose() {
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material && obj.material.dispose) obj.material.dispose();
    });
  }
}
