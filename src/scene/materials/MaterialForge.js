import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

export class MaterialForge {
  constructor(renderer) {
    this.maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 4);
    this.textures = [];
    this.materials = {};
    this._initTextures();
    this._initMaterials();
  }

  _registerTex(canvas, repeatX = 1, repeatY = 1, isColor = true) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = this.maxAnisotropy;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.textures.push(tex);
    return tex;
  }

  _cloneRepeat(baseTex, rx, ry) {
    const t = baseTex.clone();
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = this.maxAnisotropy;
    t.colorSpace = baseTex.colorSpace;
    t.needsUpdate = true;
    this.textures.push(t);
    return t;
  }

  _buildTravertineMaps() {
    const size = 512;
    const rng = mulberry32(101);
    const colC = makeCanvas(size, size);
    const rghC = makeCanvas(size, size);
    const bmpC = makeCanvas(size, size);
    const c = colC.getContext('2d');
    const r = rghC.getContext('2d');
    const b = bmpC.getContext('2d');

    c.fillStyle = '#d7cfc1';
    c.fillRect(0, 0, size, size);
    r.fillStyle = '#9c9c9c';
    r.fillRect(0, 0, size, size);
    b.fillStyle = '#808080';
    b.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y++) {
      const wave = Math.sin(y * 0.045) * 9 + Math.sin(y * 0.14) * 4 + (rng() - 0.5) * 10;
      const tone = Math.max(178, Math.min(232, Math.round(212 + wave)));
      c.fillStyle = `rgb(${tone}, ${tone - 9}, ${tone - 22})`;
      c.fillRect(0, y, size, 1);

      const rv = Math.max(115, Math.min(210, Math.round(158 - wave * 1.4)));
      r.fillStyle = `rgb(${rv},${rv},${rv})`;
      r.fillRect(0, y, size, 1);

      const bv = Math.max(90, Math.min(175, Math.round(128 + wave * 1.5)));
      b.fillStyle = `rgb(${bv},${bv},${bv})`;
      b.fillRect(0, y, size, 1);
    }

    // Sedimentary pits and honed stone veins
    for (let i = 0; i < 1100; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const w = 6 + rng() * 44;
      const h = 1 + rng() * 2.2;
      const alpha = 0.05 + rng() * 0.16;
      c.fillStyle = rng() > 0.45 ? `rgba(148,136,118,${alpha})` : `rgba(244,238,226,${alpha})`;
      c.fillRect(x, y, w, h);
      r.fillStyle = `rgba(225,225,225,${alpha * 0.8})`;
      r.fillRect(x, y, w, h);
      b.fillStyle = `rgba(60,60,60,${alpha * 0.9})`;
      b.fillRect(x, y, w, h);
    }

    // Subtle architectural slab joints
    c.strokeStyle = 'rgba(110,100,86,0.34)';
    c.lineWidth = 2;
    b.strokeStyle = 'rgba(30,30,30,0.65)';
    b.lineWidth = 2;
    for (let row = 0; row <= 4; row++) {
      const y = row * (size / 4);
      c.beginPath(); c.moveTo(0, y); c.lineTo(size, y); c.stroke();
      b.beginPath(); b.moveTo(0, y); b.lineTo(size, y); b.stroke();
      const offset = (row % 2) * (size / 4);
      for (let col = 0; col < 2; col++) {
        const x = (col * size) / 2 + offset;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + size / 4); c.stroke();
        b.beginPath(); b.moveTo(x, y); b.lineTo(x, y + size / 4); b.stroke();
      }
    }

    return {
      map: this._registerTex(colC, 2, 2, true),
      roughnessMap: this._registerTex(rghC, 2, 2, false),
      bumpMap: this._registerTex(bmpC, 2, 2, false),
    };
  }

  _buildTerrazzoMaps(baseHex, fleckPalette, seed, repeatX = 4, repeatY = 4) {
    const size = 512;
    const rng = mulberry32(seed);
    const colC = makeCanvas(size, size);
    const rghC = makeCanvas(size, size);
    const bmpC = makeCanvas(size, size);
    const c = colC.getContext('2d');
    const r = rghC.getContext('2d');
    const b = bmpC.getContext('2d');

    c.fillStyle = baseHex;
    c.fillRect(0, 0, size, size);
    r.fillStyle = '#5c5c5c';
    r.fillRect(0, 0, size, size);
    b.fillStyle = '#808080';
    b.fillRect(0, 0, size, size);

    // Subtle tonal clouding
    for (let i = 0; i < 65; i++) {
      const gx = rng() * size;
      const gy = rng() * size;
      const rad = 40 + rng() * 95;
      const grad = c.createRadialGradient(gx, gy, 0, gx, gy, rad);
      grad.addColorStop(0, rng() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.045)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = grad;
      c.fillRect(gx - rad, gy - rad, rad * 2, rad * 2);
    }

    // Mineral aggregate flecks
    for (let i = 0; i < 1600; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const rad = 0.8 + rng() * 2.8;
      c.fillStyle = fleckPalette[Math.floor(rng() * fleckPalette.length)];
      c.beginPath();
      c.moveTo(x - rad, y);
      c.lineTo(x + rng() * rad * 0.6, y - rad * 0.9);
      c.lineTo(x + rad, y + rng() * rad * 0.5);
      c.lineTo(x - rng() * rad * 0.5, y + rad);
      c.closePath();
      c.fill();

      const rv = 48 + Math.floor(rng() * 55);
      r.fillStyle = `rgb(${rv},${rv},${rv})`;
      r.fillRect(x, y, rad, rad);
    }

    // Crisp architectural expansion joints
    c.strokeStyle = 'rgba(20, 22, 26, 0.25)';
    c.lineWidth = 2;
    r.strokeStyle = '#c8c8c8';
    r.lineWidth = 3;
    b.strokeStyle = '#383838';
    b.lineWidth = 2;
    for (let i = 0; i <= 2; i++) {
      const p = i * (size / 2);
      c.beginPath(); c.moveTo(p, 0); c.lineTo(p, size); c.stroke();
      c.beginPath(); c.moveTo(0, p); c.lineTo(size, p); c.stroke();
      r.beginPath(); r.moveTo(p, 0); r.lineTo(p, size); r.stroke();
      r.beginPath(); r.moveTo(0, p); r.lineTo(size, p); r.stroke();
      b.beginPath(); b.moveTo(p, 0); b.lineTo(p, size); b.stroke();
      b.beginPath(); b.moveTo(0, p); b.lineTo(size, p); b.stroke();
    }

    return {
      map: this._registerTex(colC, repeatX, repeatY, true),
      roughnessMap: this._registerTex(rghC, repeatX, repeatY, false),
      bumpMap: this._registerTex(bmpC, repeatX, repeatY, false),
    };
  }

  _buildWoodMaps(baseRgb, grainDelta, seed, repeatX = 1, repeatY = 2) {
    const size = 512;
    const rng = mulberry32(seed);
    const colC = makeCanvas(size, size);
    const rghC = makeCanvas(size, size);
    const bmpC = makeCanvas(size, size);
    const c = colC.getContext('2d');
    const r = rghC.getContext('2d');
    const b = bmpC.getContext('2d');

    c.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`;
    c.fillRect(0, 0, size, size);
    r.fillStyle = '#999999';
    r.fillRect(0, 0, size, size);
    b.fillStyle = '#808080';
    b.fillRect(0, 0, size, size);

    for (let x = 0; x < size; x++) {
      const f =
        Math.sin(x * 0.12 + rng() * 0.2) * 0.5 +
        Math.sin(x * 0.42) * 0.3 +
        Math.sin(x * 1.1) * 0.2;
      const d = f * grainDelta;
      const rr = Math.max(15, Math.min(245, Math.round(baseRgb[0] + d)));
      const gg = Math.max(12, Math.min(238, Math.round(baseRgb[1] + d * 0.86)));
      const bb = Math.max(10, Math.min(225, Math.round(baseRgb[2] + d * 0.7)));
      c.fillStyle = `rgb(${rr},${gg},${bb})`;
      c.fillRect(x, 0, 1, size);

      const rv = Math.max(85, Math.min(205, Math.round(145 - f * 26)));
      r.fillStyle = `rgb(${rv},${rv},${rv})`;
      r.fillRect(x, 0, 1, size);

      const bv = Math.max(80, Math.min(180, Math.round(128 + f * 32)));
      b.fillStyle = `rgb(${bv},${bv},${bv})`;
      b.fillRect(x, 0, 1, size);
    }

    // Fine wood pores
    for (let i = 0; i < 650; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const h = 14 + rng() * 68;
      c.fillStyle = 'rgba(20, 12, 6, 0.14)';
      c.fillRect(x, y, 1, h);
      b.fillStyle = 'rgba(40,40,40,0.45)';
      b.fillRect(x, y, 1, h);
    }

    return {
      map: this._registerTex(colC, repeatX, repeatY, true),
      roughnessMap: this._registerTex(rghC, repeatX, repeatY, false),
      bumpMap: this._registerTex(bmpC, repeatX, repeatY, false),
    };
  }

  _buildBrushedMetalMaps(baseRgb, variance, seed) {
    const size = 256;
    const rng = mulberry32(seed);
    const colC = makeCanvas(size, size);
    const bmpC = makeCanvas(size, size);
    const c = colC.getContext('2d');
    const b = bmpC.getContext('2d');

    c.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`;
    c.fillRect(0, 0, size, size);
    b.fillStyle = '#808080';
    b.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y++) {
      const d = (rng() - 0.5) * variance;
      c.fillStyle = `rgba(${Math.max(0, Math.min(255, baseRgb[0] + d))},${Math.max(0, Math.min(255, baseRgb[1] + d))},${Math.max(0, Math.min(255, baseRgb[2] + d))},0.55)`;
      c.fillRect(0, y, size, 1);
      const bv = Math.round(128 + d * 2);
      b.fillStyle = `rgb(${bv},${bv},${bv})`;
      b.fillRect(0, y, size, 1);
    }

    return {
      map: this._registerTex(colC, 2, 2, true),
      bumpMap: this._registerTex(bmpC, 2, 2, false),
    };
  }

  _buildMossMaps() {
    const size = 512;
    const rng = mulberry32(777);
    const colC = makeCanvas(size, size);
    const bmpC = makeCanvas(size, size);
    const c = colC.getContext('2d');
    const b = bmpC.getContext('2d');

    c.fillStyle = '#1c3320';
    c.fillRect(0, 0, size, size);
    b.fillStyle = '#404040';
    b.fillRect(0, 0, size, size);

    const greens = ['#1f3a22', '#284a2a', '#355f31', '#457337', '#2c542c', '#54823e', '#1a2f1d'];
    for (let i = 0; i < 4200; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const rad = 3 + rng() * 14;
      c.fillStyle = greens[Math.floor(rng() * greens.length)];
      c.globalAlpha = 0.65 + rng() * 0.35;
      c.beginPath();
      c.arc(x, y, rad, 0, Math.PI * 2);
      c.fill();

      const bv = Math.round(80 + rng() * 160);
      b.fillStyle = `rgba(${bv},${bv},${bv},0.45)`;
      b.beginPath();
      b.arc(x, y, rad * 0.85, 0, Math.PI * 2);
      b.fill();
    }
    c.globalAlpha = 1;

    return {
      map: this._registerTex(colC, 2.5, 1.5, true),
      bumpMap: this._registerTex(bmpC, 2.5, 1.5, false),
    };
  }

  _buildFabricMaps() {
    const size = 256;
    const colC = makeCanvas(size, size);
    const bmpC = makeCanvas(size, size);
    const c = colC.getContext('2d');
    const b = bmpC.getContext('2d');
    c.fillStyle = '#6f6c67';
    c.fillRect(0, 0, size, size);
    b.fillStyle = '#808080';
    b.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 4) {
      for (let x = 0; x < size; x += 4) {
        const checker = ((x + y) / 4) % 2 === 0;
        c.fillStyle = checker ? '#7c7872' : '#635f5a';
        c.fillRect(x, y, 3, 3);
        b.fillStyle = checker ? '#9e9e9e' : '#626262';
        b.fillRect(x, y, 3, 3);
      }
    }
    return {
      map: this._registerTex(colC, 3, 3, true),
      bumpMap: this._registerTex(bmpC, 3, 3, false),
    };
  }

  _buildContactShadowTex() {
    const size = 128;
    const c = makeCanvas(size, size);
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(3, 6, 12, 0.56)');
    grad.addColorStop(0.55, 'rgba(3, 6, 12, 0.24)');
    grad.addColorStop(1, 'rgba(3, 6, 12, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    this.textures.push(tex);
    return tex;
  }

  _buildWaterBumpTex() {
    const size = 256;
    const c = makeCanvas(size, size);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    const img = ctx.getImageData(0, 0, size, size);
    const d = img.data;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const nx = (x / size) * Math.PI * 2;
        const ny = (y / size) * Math.PI * 2;
        const v =
          Math.sin(nx * 4 + Math.cos(ny * 3) * 0.8) * 0.35 +
          Math.cos(ny * 6 - nx * 2) * 0.3 +
          Math.sin((nx + ny) * 5) * 0.2;
        const g = Math.max(0, Math.min(255, Math.round(128 + v * 65)));
        const idx = (y * size + x) * 4;
        d[idx] = g;
        d[idx + 1] = g;
        d[idx + 2] = g;
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return this._registerTex(c, 3, 2, false);
  }

  _buildConcreteMaps() {
    const size = 512;
    const rng = mulberry32(409);
    const colC = makeCanvas(size, size);
    const bmpC = makeCanvas(size, size);
    const c = colC.getContext('2d');
    const b = bmpC.getContext('2d');
    c.fillStyle = '#2d323a';
    c.fillRect(0, 0, size, size);
    b.fillStyle = '#808080';
    b.fillRect(0, 0, size, size);

    for (let i = 0; i < 1400; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const s = 2 + rng() * 14;
      const v = 36 + Math.floor(rng() * 34);
      c.fillStyle = `rgba(${v},${v + 3},${v + 7},0.16)`;
      c.fillRect(x, y, s, s);
      const bv = 100 + Math.floor(rng() * 55);
      b.fillStyle = `rgba(${bv},${bv},${bv},0.22)`;
      b.fillRect(x, y, s, s);
    }

    // Architectural formwork panel seams and tie holes
    c.strokeStyle = 'rgba(14,16,20,0.45)';
    c.lineWidth = 2;
    for (let i = 0; i <= 2; i++) {
      const p = i * (size / 2);
      c.beginPath(); c.moveTo(p, 0); c.lineTo(p, size); c.stroke();
      c.beginPath(); c.moveTo(0, p); c.lineTo(size, p); c.stroke();
    }
    c.fillStyle = 'rgba(12,14,18,0.55)';
    for (let ry = 0; ry < 2; ry++) {
      for (let rx = 0; rx < 2; rx++) {
        const px = rx * 256;
        const py = ry * 256;
        [[40, 40], [216, 40], [40, 216], [216, 216]].forEach(([dx, dy]) => {
          c.beginPath(); c.arc(px + dx, py + dy, 3.5, 0, Math.PI * 2); c.fill();
        });
      }
    }

    return {
      map: this._registerTex(colC, 2, 1.5, true),
      bumpMap: this._registerTex(bmpC, 2, 1.5, false),
    };
  }

  _initTextures() {
    this.maps = {
      travertine: this._buildTravertineMaps(),
      terrazzo: this._buildTerrazzoMaps(
        '#cfc7b8',
        ['rgba(90,82,70,0.42)', 'rgba(248,244,236,0.52)', 'rgba(162,142,112,0.38)', 'rgba(54,62,74,0.36)'],
        202,
        6,
        7
      ),
      darkSlate: this._buildTerrazzoMaps(
        '#1b212a',
        ['rgba(58,68,82,0.38)', 'rgba(14,18,24,0.48)', 'rgba(116,134,158,0.2)', 'rgba(168,120,76,0.16)'],
        303,
        6,
        7
      ),
      whiteOak: this._buildWoodMaps([182, 146, 104], 24, 505, 1, 2),
      smokedWalnut: this._buildWoodMaps([78, 54, 38], 18, 606, 1, 2),
      brushedBronze: this._buildBrushedMetalMaps([166, 132, 92], 24, 808),
      anodizedTitanium: this._buildBrushedMetalMaps([46, 52, 62], 16, 909),
      brushedAluminum: this._buildBrushedMetalMaps([178, 184, 192], 18, 1010),
      moss: this._buildMossMaps(),
      fabric: this._buildFabricMaps(),
      concrete: this._buildConcreteMaps(),
      contactShadow: this._buildContactShadowTex(),
      waterBump: this._buildWaterBumpTex(),
    };
  }

  _initMaterials() {
    const m = this.maps;

    this.materials = {
      travertine: new THREE.MeshStandardMaterial({
        map: m.travertine.map,
        roughnessMap: m.travertine.roughnessMap,
        bumpMap: m.travertine.bumpMap,
        bumpScale: 0.018,
        roughness: 0.62,
        metalness: 0.03,
        envMapIntensity: 0.9,
      }),
      travertinePlaster: new THREE.MeshStandardMaterial({
        color: '#dfd8ca',
        bumpMap: m.travertine.bumpMap,
        bumpScale: 0.008,
        roughness: 0.78,
        metalness: 0.02,
        envMapIntensity: 0.8,
      }),
      terrazzoFloor: new THREE.MeshPhysicalMaterial({
        map: m.terrazzo.map,
        roughnessMap: m.terrazzo.roughnessMap,
        bumpMap: m.terrazzo.bumpMap,
        bumpScale: 0.006,
        roughness: 0.28,
        metalness: 0.06,
        clearcoat: 0.32,
        clearcoatRoughness: 0.22,
        envMapIntensity: 1.15,
      }),
      plazaStone: new THREE.MeshStandardMaterial({
        map: this._cloneRepeat(m.terrazzo.map, 5, 4),
        roughnessMap: this._cloneRepeat(m.terrazzo.roughnessMap, 5, 4),
        bumpMap: this._cloneRepeat(m.terrazzo.bumpMap, 5, 4),
        bumpScale: 0.016,
        color: '#9c968d',
        roughness: 0.66,
        metalness: 0.04,
      }),
      darkSlateFloor: new THREE.MeshPhysicalMaterial({
        map: m.darkSlate.map,
        roughnessMap: m.darkSlate.roughnessMap,
        bumpMap: m.darkSlate.bumpMap,
        bumpScale: 0.008,
        roughness: 0.26,
        metalness: 0.14,
        clearcoat: 0.35,
        clearcoatRoughness: 0.2,
        envMapIntensity: 1.25,
      }),
      concreteWall: new THREE.MeshStandardMaterial({
        map: m.concrete.map,
        bumpMap: m.concrete.bumpMap,
        bumpScale: 0.022,
        roughness: 0.76,
        metalness: 0.06,
        envMapIntensity: 0.72,
      }),
      whiteOak: new THREE.MeshStandardMaterial({
        map: m.whiteOak.map,
        roughnessMap: m.whiteOak.roughnessMap,
        bumpMap: m.whiteOak.bumpMap,
        bumpScale: 0.014,
        roughness: 0.54,
        metalness: 0.03,
        envMapIntensity: 0.85,
      }),
      smokedWalnut: new THREE.MeshPhysicalMaterial({
        map: m.smokedWalnut.map,
        roughnessMap: m.smokedWalnut.roughnessMap,
        bumpMap: m.smokedWalnut.bumpMap,
        bumpScale: 0.012,
        roughness: 0.36,
        metalness: 0.04,
        clearcoat: 0.28,
        clearcoatRoughness: 0.28,
        envMapIntensity: 1.0,
      }),
      brushedBronze: new THREE.MeshStandardMaterial({
        map: m.brushedBronze.map,
        bumpMap: m.brushedBronze.bumpMap,
        bumpScale: 0.006,
        roughness: 0.26,
        metalness: 0.9,
        envMapIntensity: 1.35,
      }),
      anodizedTitanium: new THREE.MeshStandardMaterial({
        map: m.anodizedTitanium.map,
        bumpMap: m.anodizedTitanium.bumpMap,
        bumpScale: 0.005,
        roughness: 0.34,
        metalness: 0.84,
        envMapIntensity: 1.2,
      }),
      matteBlackMetal: new THREE.MeshStandardMaterial({
        color: '#171b22',
        roughness: 0.42,
        metalness: 0.78,
        envMapIntensity: 1.05,
      }),
      brushedAluminum: new THREE.MeshStandardMaterial({
        map: m.brushedAluminum.map,
        bumpMap: m.brushedAluminum.bumpMap,
        bumpScale: 0.004,
        roughness: 0.24,
        metalness: 0.88,
        envMapIntensity: 1.3,
      }),
      acousticFabric: new THREE.MeshStandardMaterial({
        map: m.fabric.map,
        bumpMap: m.fabric.bumpMap,
        bumpScale: 0.012,
        color: '#7a756c',
        roughness: 0.92,
        metalness: 0.0,
      }),
      charcoalFabric: new THREE.MeshStandardMaterial({
        map: m.fabric.map,
        bumpMap: m.fabric.bumpMap,
        bumpScale: 0.01,
        color: '#2b3038',
        roughness: 0.9,
        metalness: 0.0,
      }),
      leatherCognac: new THREE.MeshStandardMaterial({
        color: '#6b4228',
        roughness: 0.44,
        metalness: 0.04,
        envMapIntensity: 0.85,
      }),
      mossWall: new THREE.MeshStandardMaterial({
        map: m.moss.map,
        bumpMap: m.moss.bumpMap,
        bumpScale: 0.08,
        roughness: 0.95,
        metalness: 0.0,
      }),
      foliageLeaf: new THREE.MeshStandardMaterial({
        color: '#4c6543',
        roughness: 0.72,
        metalness: 0.0,
      }),
      barkWood: new THREE.MeshStandardMaterial({
        color: '#4e4235',
        bumpMap: m.whiteOak.bumpMap,
        bumpScale: 0.04,
        roughness: 0.9,
        metalness: 0.0,
      }),
      architecturalGlass: new THREE.MeshPhysicalMaterial({
        color: '#b8cde2',
        transparent: true,
        opacity: 0.2,
        roughness: 0.05,
        metalness: 0.12,
        ior: 1.5,
        reflectivity: 0.95,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.65,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      skywalkGlass: new THREE.MeshPhysicalMaterial({
        color: '#8bb7e0',
        transparent: true,
        opacity: 0.34,
        roughness: 0.08,
        metalness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.55,
        depthWrite: false,
      }),
      frostedGlass: new THREE.MeshPhysicalMaterial({
        color: '#c7d6e6',
        transparent: true,
        opacity: 0.42,
        roughness: 0.42,
        metalness: 0.06,
        envMapIntensity: 1.1,
        depthWrite: false,
      }),
      darkTintedGlass: new THREE.MeshPhysicalMaterial({
        color: '#1b2b40',
        transparent: true,
        opacity: 0.56,
        roughness: 0.07,
        metalness: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.55,
        depthWrite: false,
      }),
      waterMirror: new THREE.MeshPhysicalMaterial({
        color: '#0d1b2b',
        bumpMap: m.waterBump,
        bumpScale: 0.025,
        roughness: 0.06,
        metalness: 0.32,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.85,
      }),
      warmPlasterCeiling: new THREE.MeshStandardMaterial({
        color: '#20242c',
        roughness: 0.85,
        metalness: 0.04,
        envMapIntensity: 0.65,
      }),
      contactShadow: new THREE.MeshBasicMaterial({
        map: m.contactShadow,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }),
      warmCoveLight: new THREE.MeshStandardMaterial({
        color: '#fff4e0',
        emissive: new THREE.Color('#ffcf96'),
        emissiveIntensity: 1.85,
        roughness: 0.2,
      }),
      coolLabLight: new THREE.MeshStandardMaterial({
        color: '#e8f3ff',
        emissive: new THREE.Color('#6db4ff'),
        emissiveIntensity: 1.75,
        roughness: 0.2,
      }),
      amberAccent: new THREE.MeshStandardMaterial({
        color: '#ffd2a0',
        emissive: new THREE.Color('#f58220'),
        emissiveIntensity: 1.95,
        roughness: 0.18,
      }),
      cobaltAccent: new THREE.MeshStandardMaterial({
        color: '#b5d8ff',
        emissive: new THREE.Color('#438be8'),
        emissiveIntensity: 1.85,
        roughness: 0.18,
      }),
      ceramicWhite: new THREE.MeshStandardMaterial({
        color: '#edeae3',
        roughness: 0.22,
        metalness: 0.04,
      }),
    };
  }

  get(name) {
    return this.materials[name];
  }

  createContactShadow(radiusX, radiusZ, x, y, z, opacity = 0.72) {
    const geo = new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2);
    const mat =
      opacity === 0.72
        ? this.materials.contactShadow
        : this.materials.contactShadow.clone();
    if (opacity !== 0.72) {
      mat.opacity = opacity;
    }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y + 0.008, z);
    mesh.renderOrder = 1;
    return mesh;
  }

  update(elapsed) {
    this.maps.waterBump.offset.x = (elapsed * 0.018) % 1;
    this.maps.waterBump.offset.y = (elapsed * 0.012) % 1;
  }

  createSignTexture(text, subtext = '', opts = {}) {
    const width = opts.width || 1024;
    const height = opts.height || 256;
    const canvas = makeCanvas(width, height);
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, width, height);

    if (opts.bg) {
      ctx.fillStyle = opts.bg;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Main title
    ctx.fillStyle = opts.color || '#f4ece0';
    ctx.font = opts.font || '600 92px "Manrope", system-ui, sans-serif';
    const spaced = opts.letterSpacing ? text.split('').join(' ') : text;
    ctx.fillText(spaced, width / 2, subtext ? height * 0.42 : height * 0.5);

    if (subtext) {
      ctx.fillStyle = opts.subColor || '#d4a36a';
      ctx.font = opts.subFont || '500 28px "DM Mono", monospace';
      ctx.fillText(subtext.toUpperCase(), width / 2, height * 0.72);
    }

    if (opts.accentLine) {
      ctx.fillStyle = '#f58220';
      ctx.fillRect(width * 0.38, height * 0.85, width * 0.24, 3);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = this.maxAnisotropy;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.textures.push(tex);
    return tex;
  }

  dispose() {
    this.textures.forEach((t) => t.dispose());
    Object.values(this.materials).forEach((m) => m.dispose());
    this.textures = [];
    this.materials = {};
  }
}
