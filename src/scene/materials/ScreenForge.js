import * as THREE from 'three';

function createScreenCanvas(w = 640, h = 360) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return { canvas, ctx, tex, w, h };
}

export class ScreenForge {
  constructor() {
    this.screens = {
      receptionBrand: createScreenCanvas(640, 360),
      designSystem: createScreenCanvas(640, 360),
      codeIde: createScreenCanvas(640, 360),
      sprintBoard: createScreenCanvas(640, 360),
      aiTelemetry: createScreenCanvas(640, 360),
      cloudMetrics: createScreenCanvas(640, 360),
    };
    this.keys = Object.keys(this.screens);
    this.frameIndex = 0;

    // Seed all screens on frame 0 so nothing renders blank
    this.keys.forEach((key) => this._drawScreen(key, 0, {}));
  }

  getTexture(name) {
    return this.screens[name].tex;
  }

  update(elapsed, state = {}) {
    // Round-robin: redraw 1 screen per frame to keep GPU upload overhead negligible (~10fps/screen)
    const key = this.keys[this.frameIndex % this.keys.length];
    this.frameIndex++;
    this._drawScreen(key, elapsed, state);
  }

  _drawScreen(key, t, state) {
    const s = this.screens[key];
    switch (key) {
      case 'receptionBrand':
        this._drawReceptionBrand(s, t);
        break;
      case 'designSystem':
        this._drawDesignSystem(s, t, state.designWallMode || 0);
        break;
      case 'codeIde':
        this._drawCodeIde(s, t);
        break;
      case 'sprintBoard':
        this._drawSprintBoard(s, t);
        break;
      case 'aiTelemetry':
        this._drawAiTelemetry(s, t, state.aiCoreMode || 'inference');
        break;
      case 'cloudMetrics':
        this._drawCloudMetrics(s, t);
        break;
    }
    s.tex.needsUpdate = true;
  }

  _drawReceptionBrand({ ctx, w, h }, t) {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#07111f');
    bg.addColorStop(1, '#0e1d33');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle concentric orbital lines
    ctx.save();
    ctx.translate(w * 0.72, h * 0.52);
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = i === 1 ? 'rgba(245,130,32,0.52)' : 'rgba(110,174,245,0.28)';
      ctx.lineWidth = i === 1 ? 2.4 : 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 56 + i * 32, 26 + i * 16, t * (0.28 - i * 0.08) + i * 0.7, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#f58220';
    ctx.beginPath();
    ctx.arc(Math.cos(t * 0.9) * 88, Math.sin(t * 0.9) * 42, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#f4f1ea';
    ctx.font = '600 44px "Manrope", sans-serif';
    ctx.fillText('IVIRRAL', 44, 152);
    ctx.fillStyle = '#c8d6e8';
    ctx.font = '400 18px "DM Mono", monospace';
    ctx.fillText('TECHNOLOGIES  ·  HQ', 46, 186);

    ctx.fillStyle = '#f58220';
    ctx.fillRect(46, 212, 68, 2.5);

    ctx.fillStyle = '#91a6be';
    ctx.font = '400 15px "Manrope", sans-serif';
    ctx.fillText('Technology that moves business forward.', 46, 246);

    ctx.fillStyle = 'rgba(154, 203, 255, 0.7)';
    ctx.font = '400 12px "DM Mono", monospace';
    ctx.fillText('EST. DIGITAL ENGINEERING   /   06 CONNECTED STUDIOS', 46, h - 34);
  }

  _drawDesignSystem({ ctx, w, h }, t, mode) {
    ctx.fillStyle = mode === 1 ? '#12151c' : mode === 2 ? '#08121f' : '#161412';
    ctx.fillRect(0, 0, w, h);

    const accent = mode === 2 ? '#438be8' : '#f58220';
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(28, 24, w - 56, 36);
    ctx.fillStyle = '#f4f1ea';
    ctx.font = '500 13px "DM Mono", monospace';
    const titles = ['01 / IDENTITY & TOKENS', '02 / EDITORIAL COMMERCE', '03 / OPERATIONS PORTAL'];
    ctx.fillText(titles[mode % 3], 44, 47);

    // Left wireframe column
    if (mode === 0) {
      ctx.fillStyle = '#f4f1ea';
      ctx.font = 'italic 48px "Instrument Serif", Georgia, serif';
      ctx.fillText('Timeless Digital', 42, 134);
      ctx.fillText('Architecture.', 42, 184);

      const swatches = ['#f4f1ea', '#c9a97c', '#f58220', '#438be8', '#141e2e'];
      swatches.forEach((hex, idx) => {
        ctx.fillStyle = hex;
        ctx.fillRect(42 + idx * 54, 224, 44, 44);
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.font = '400 9px "DM Mono", monospace';
        ctx.fillText(hex, 42 + idx * 54, 286);
      });
    } else if (mode === 1) {
      for (let i = 0; i < 3; i++) {
        const bx = 42 + i * 188;
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(bx, 88, 170, 210);
        const shift = Math.sin(t * 1.1 + i) * 6;
        ctx.fillStyle = i === 1 ? 'rgba(245,130,32,0.28)' : 'rgba(130,175,230,0.2)';
        ctx.fillRect(bx + 12, 102 + shift * 0.4, 146, 112);
        ctx.fillStyle = '#e8e4dc';
        ctx.fillRect(bx + 12, 232, 98, 8);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(bx + 12, 250, 128, 5);
        ctx.fillRect(bx + 12, 264, 84, 5);
      }
      return;
    } else {
      for (let row = 0; row < 4; row++) {
        const ry = 88 + row * 56;
        ctx.fillStyle = 'rgba(255,255,255,0.045)';
        ctx.fillRect(42, ry, 320, 44);
        const bw = 90 + Math.sin(t * 1.4 + row) * 45 + row * 24;
        ctx.fillStyle = row === 1 ? '#f58220' : '#438be8';
        ctx.fillRect(156, ry + 18, Math.max(24, Math.min(180, bw)), 8);
        ctx.fillStyle = '#c8d6e8';
        ctx.font = '400 11px "DM Mono", monospace';
        ctx.fillText(`NODE 0${row + 1}`, 56, ry + 26);
      }
    }

    // Right preview panel
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(392, 84, 210, 230);
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(408, 104, 178, 86);
    const barP = 0.5 + 0.5 * Math.sin(t * 0.9);
    ctx.fillStyle = accent;
    ctx.fillRect(408, 212, 60 + barP * 112, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(408, 232, 160, 5);
    ctx.fillRect(408, 248, 130, 5);
    ctx.fillRect(408, 264, 148, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '400 10px "DM Mono", monospace';
    ctx.fillText('RESPONSIVE  ·  AA CONTRAST', 408, 298);
  }

  _drawCodeIde({ ctx, w, h }, t) {
    ctx.fillStyle = '#090e17';
    ctx.fillRect(0, 0, w, h);

    // Top tab bar
    ctx.fillStyle = '#111926';
    ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = '#f58220';
    ctx.fillRect(14, 32, 134, 2);
    ctx.fillStyle = '#dbe5f0';
    ctx.font = '400 12px "DM Mono", monospace';
    ctx.fillText('orchestrator.ts', 26, 21);
    ctx.fillStyle = '#6f8198';
    ctx.fillText('pipeline.rs', 180, 21);
    ctx.fillText('schema.sql', 292, 21);

    const lines = [
      ['export async function ', '#7cb7f8', 'deployCluster(cfg: Spec) {', '#e6ecf4'],
      ['  const region = await ', '#8ab4e8', 'edge.selectOptimal(cfg);', '#c9d7e8'],
      ['  const telemetry = ', '#8ab4e8', 'observe.attach(region);', '#f5c088'],
      ['  if (!region.healthy) ', '#f28b50', 'return failover(cfg);', '#e6ecf4'],
      ['  await ', '#7cb7f8', 'verifyAttestation(region.mesh);', '#88d4ab'],
      ['  return ', '#7cb7f8', '{ status: "LIVE", sla: 0.9999 };', '#f5c088'],
      ['}', '#c9d7e8', '', ''],
    ];

    lines.forEach(([a, ac, b, bc], i) => {
      const y = 66 + i * 24;
      ctx.fillStyle = '#405066';
      ctx.font = '400 12px "DM Mono", monospace';
      ctx.fillText(String(i + 1).padStart(2, '0'), 18, y);
      ctx.fillStyle = ac;
      ctx.fillText(a, 52, y);
      const offset = ctx.measureText(a).width;
      ctx.fillStyle = bc;
      ctx.fillText(b, 52 + offset, y);
    });

    // Live cursor blink
    if (Math.floor(t * 2) % 2 === 0) {
      ctx.fillStyle = '#f58220';
      ctx.fillRect(368, 174, 8, 15);
    }

    // Sparkline card bottom right
    ctx.fillStyle = '#0e1624';
    ctx.fillRect(380, 224, 240, 114);
    ctx.strokeStyle = 'rgba(67,139,232,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const px = 394 + i * 8.8;
      const py = 290 - Math.sin(t * 2.2 + i * 0.45) * 18 - Math.cos(i * 0.8) * 12;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.fillStyle = '#89a7ca';
    ctx.font = '400 11px "DM Mono", monospace';
    ctx.fillText('P99 LATENCY  18.4 MS', 394, 248);

    // Terminal output bottom left
    ctx.fillStyle = '#0d1420';
    ctx.fillRect(18, 224, 342, 114);
    const step = Math.floor(t * 1.1) % 3;
    ctx.fillStyle = '#73cfa2';
    ctx.fillText('✓ build complete in 1.42s', 34, 254);
    ctx.fillStyle = '#88b9f5';
    ctx.fillText('● edge nodes synced: 14 / 14', 34, 282);
    ctx.fillStyle = step === 2 ? '#f58220' : '#a9bdd4';
    ctx.fillText('> verifying zero-downtime rollout...', 34, 310);
  }

  _drawSprintBoard({ ctx, w, h }, t) {
    ctx.fillStyle = '#0b121e';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#e8ecf2';
    ctx.font = '500 14px "DM Mono", monospace';
    ctx.fillText('SYSTEM ARCHITECTURE  ·  LIVE PIPELINE', 28, 36);

    const nodes = [
      { x: 96, y: 120, l: 'CLIENT UI' },
      { x: 256, y: 88, l: 'API EDGE' },
      { x: 256, y: 186, l: 'AUTH MESH' },
      { x: 428, y: 136, l: 'CORE SERVICES' },
      { x: 548, y: 92, l: 'AI ENGINE' },
      { x: 548, y: 196, l: 'DATA STORE' },
    ];
    const edges = [
      [0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5],
    ];

    edges.forEach(([a, b], i) => {
      const n1 = nodes[a];
      const n2 = nodes[b];
      ctx.strokeStyle = 'rgba(102, 166, 240, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(n1.x, n1.y);
      ctx.lineTo(n2.x, n2.y);
      ctx.stroke();

      const p = (t * 0.45 + i * 0.19) % 1;
      const px = n1.x + (n2.x - n1.x) * p;
      const py = n1.y + (n2.y - n1.y) * p;
      ctx.fillStyle = i >= 4 ? '#f58220' : '#7ec2ff';
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    nodes.forEach((n, i) => {
      ctx.fillStyle = '#132033';
      ctx.strokeStyle = i === 4 ? 'rgba(245,130,32,0.85)' : 'rgba(130,180,235,0.45)';
      ctx.lineWidth = 1.5;
      ctx.fillRect(n.x - 52, n.y - 20, 104, 40);
      ctx.strokeRect(n.x - 52, n.y - 20, 104, 40);
      ctx.fillStyle = '#dde6f0';
      ctx.font = '500 10px "DM Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(n.l, n.x, n.y + 4);
    });
    ctx.textAlign = 'left';

    // Bottom status bar
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(28, 266, w - 56, 62);
    ctx.fillStyle = '#73cfa2';
    ctx.font = '500 12px "DM Mono", monospace';
    ctx.fillText('DEPLOYMENT HEALTH: NOMINAL', 48, 294);
    ctx.fillStyle = '#9bb0c7';
    ctx.fillText('THROUGHPUT: 12,480 REQ/S   ·   ERROR RATE: 0.01%', 48, 314);
  }

  _drawAiTelemetry({ ctx, w, h }, t, aiMode) {
    const isTraining = aiMode === 'training';
    const isMulti = aiMode === 'multi-agent';
    const primary = isTraining ? '#f58220' : isMulti ? '#69c0ff' : '#438be8';
    const secondary = isTraining ? '#ffd08e' : isMulti ? '#f58220' : '#9acbff';

    ctx.fillStyle = '#060c18';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#edf3fa';
    ctx.font = '500 14px "DM Mono", monospace';
    ctx.fillText(`NEURAL CORE  ·  ${aiMode.toUpperCase()} MODE`, 28, 38);

    // Attention heatmap matrix
    const cols = 10;
    const rows = 8;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const val = 0.5 + 0.5 * Math.sin(t * (isTraining ? 3.0 : 1.7) + r * 0.7 + c * 0.55);
        ctx.fillStyle = isTraining
          ? `rgba(245, 130, 32, ${0.14 + val * 0.72})`
          : isMulti && (r + c) % 3 === 0
            ? `rgba(245, 130, 32, ${0.12 + val * 0.55})`
            : `rgba(67, 139, 232, ${0.14 + val * 0.7})`;
        ctx.fillRect(30 + c * 28, 66 + r * 26, 22, 20);
      }
    }

    // Reasoning wave graph
    ctx.strokeStyle = primary;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i <= 50; i++) {
      const px = 342 + i * 5.4;
      const py =
        166 +
        Math.sin(t * (isTraining ? 3.2 : 1.8) + i * 0.25) * 34 +
        Math.cos(t * 1.1 + i * 0.14) * 18;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.strokeStyle = secondary;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i <= 50; i++) {
      const px = 342 + i * 5.4;
      const py = 166 + Math.cos(t * 2.1 + i * 0.3) * 24;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Bottom metrics strip
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(28, 294, w - 56, 42);
    ctx.fillStyle = secondary;
    ctx.font = '500 12px "DM Mono", monospace';
    const mText = isTraining
      ? 'LOSS: 0.421   ·   GRAD NORM: 0.88   ·   CLUSTER UTIL: 99.2%'
      : isMulti
        ? 'ACTIVE AGENTS: 128   ·   HANDOFFS/S: 412   ·   SYNC: OK'
        : 'P50 LATENCY: 18 MS   ·   TOKENS/S: 4,820   ·   CACHE HIT: 94%';
    ctx.fillText(mText, 44, 320);
  }

  _drawCloudMetrics({ ctx, w, h }, t) {
    ctx.fillStyle = '#070f1c';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#e7eef7';
    ctx.font = '500 14px "DM Mono", monospace';
    ctx.fillText('GLOBAL EDGE FABRIC  ·  99.99% SLA', 28, 36);

    const regions = [
      ['BLR-1', 14],
      ['SIN-2', 22],
      ['TYO-1', 28],
      ['FRA-3', 36],
      ['LON-2', 41],
      ['NYC-1', 54],
      ['SFO-2', 62],
    ];

    regions.forEach(([name, ms], idx) => {
      const y = 76 + idx * 36;
      ctx.fillStyle = '#9bb2cc';
      ctx.font = '500 12px "DM Mono", monospace';
      ctx.fillText(name, 30, y);

      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(98, y - 10, 210, 12);
      const load = 0.55 + 0.32 * Math.sin(t * 1.4 + idx * 0.9);
      ctx.fillStyle = idx === 0 ? '#f58220' : '#438be8';
      ctx.fillRect(98, y - 10, load * 210, 12);

      ctx.fillStyle = '#dde6f2';
      ctx.fillText(`${ms} ms`, 326, y);
    });

    // Right uptime bars
    ctx.fillStyle = '#9cb4cf';
    ctx.fillText('CLUSTER AVAILABILITY', 424, 78);
    for (let i = 0; i < 18; i++) {
      const bh = 90 + Math.sin(t * 1.2 + i * 0.55) * 28 + 30;
      ctx.fillStyle = i > 14 ? '#f58220' : '#438be8';
      ctx.fillRect(424 + i * 10, 260 - bh, 7, bh);
    }
    ctx.fillStyle = '#73cfa2';
    ctx.font = '500 22px "Manrope", sans-serif';
    ctx.fillText('99.994%', 424, 304);
    ctx.fillStyle = '#8aa1bb';
    ctx.font = '400 11px "DM Mono", monospace';
    ctx.fillText('ROLLING 30-DAY WINDOW', 424, 326);
  }

  dispose() {
    Object.values(this.screens).forEach((s) => s.tex.dispose());
  }
}
