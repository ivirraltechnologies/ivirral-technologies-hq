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
      pavilionBoard: createScreenCanvas(640, 360),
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
    // Round-robin: redraw 1 screen per frame to keep GPU upload overhead negligible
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
      case 'pavilionBoard':
        this._drawPavilionBoard(s, t);
        break;
    }
    s.tex.needsUpdate = true;
  }

  // ZONE 01: Welcome & Services Overview + What Clients Value
  _drawReceptionBrand({ ctx, w, h }, t) {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#07111f');
    bg.addColorStop(1, '#0e1d33');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle header
    ctx.fillStyle = '#f4f1ea';
    ctx.font = '600 32px "Manrope", sans-serif';
    ctx.fillText('IVIRRAL TECHNOLOGIES', 34, 56);
    ctx.fillStyle = '#d9a46c';
    ctx.font = '400 12px "DM Mono", monospace';
    ctx.fillText('PRACTICAL DIGITAL ENGINEERING   ·   EST. NOVEMBER 2026', 36, 78);

    ctx.fillStyle = '#f58220';
    ctx.fillRect(36, 94, 84, 2.5);

    // 4 clean service overview tiles
    const services = [
      ['01', 'WEBSITES & UX', 'Responsive company sites, landing pages & storefronts.'],
      ['02', 'CUSTOM SOFTWARE', 'Web applications, portals, dashboards & API systems.'],
      ['03', 'AI & AUTOMATION', 'Practical assistants & connected daily workflows.'],
      ['04', 'CLOUD & SUPPORT', 'Deployment setup, updates, backups & care plans.'],
    ];
    services.forEach(([num, title, desc], idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 34 + col * 290;
      const y = 114 + row * 82;
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillRect(x, y, 276, 70);
      ctx.strokeStyle = idx === Math.floor(t * 0.45) % 4 ? 'rgba(245,130,32,0.72)' : 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(x, y, 276, 70);

      ctx.fillStyle = '#f58220';
      ctx.font = '500 11px "DM Mono", monospace';
      ctx.fillText(num, x + 14, y + 24);
      ctx.fillStyle = '#f4f1ea';
      ctx.font = '600 13px "Manrope", sans-serif';
      ctx.fillText(title, x + 40, y + 24);
      ctx.fillStyle = '#9fb2c8';
      ctx.font = '400 11px "Manrope", sans-serif';
      ctx.fillText(desc.slice(0, 42), x + 14, y + 48);
    });

    // Rotating "What Clients Value" strip
    const values = [
      'WHAT CLIENTS VALUE:  Clear communication before and during delivery.',
      'WHAT CLIENTS VALUE:  Practical engineering shaped around real workflows.',
      'WHAT CLIENTS VALUE:  Direct collaboration with the engineer building it.',
      'WHAT CLIENTS VALUE:  Dependable post-launch support and steady care.',
    ];
    const activeVal = values[Math.floor(t * 0.32) % values.length];
    ctx.fillStyle = 'rgba(245,130,32,0.12)';
    ctx.fillRect(34, 294, w - 68, 42);
    ctx.fillStyle = '#f4e3ce';
    ctx.font = '500 12px "DM Mono", monospace';
    ctx.fillText(activeVal, 50, 319);
  }

  // ZONE 02: Digital Experiences Wall (3 tracks: Websites, E-Commerce, Client Experience Highlights)
  _drawDesignSystem({ ctx, w, h }, t, mode) {
    ctx.fillStyle = mode === 1 ? '#12151c' : mode === 2 ? '#08121f' : '#141210';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(28, 22, w - 56, 36);
    ctx.fillStyle = '#f4f1ea';
    ctx.font = '500 12px "DM Mono", monospace';
    const headers = [
      '01 / BUSINESS WEBSITES & LANDING PAGES',
      '02 / E-COMMERCE & PRODUCT UX',
      '03 / CLIENT EXPERIENCE HIGHLIGHTS',
    ];
    ctx.fillText(headers[mode % 3], 44, 44);

    if (mode === 0) {
      // Desktop preview card
      ctx.fillStyle = '#1d1b18';
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.4;
      ctx.fillRect(34, 80, 390, 198);
      ctx.strokeRect(34, 80, 390, 198);
      ctx.fillStyle = '#f4f1ea';
      ctx.font = 'italic 36px "Instrument Serif", Georgia, serif';
      ctx.fillText('Clear Websites.', 56, 146);
      ctx.fillText('Built to Convert.', 56, 186);
      ctx.fillStyle = '#f58220';
      ctx.fillRect(56, 208, 118, 24);
      ctx.fillStyle = '#090e17';
      ctx.font = '600 10px "DM Mono", monospace';
      ctx.fillText('GET STARTED', 76, 224);

      // Mobile preview card
      ctx.fillStyle = '#1b1d22';
      ctx.fillRect(450, 80, 154, 198);
      ctx.strokeRect(450, 80, 154, 198);
      const pulse = 0.5 + 0.5 * Math.sin(t * 1.1);
      ctx.fillStyle = `rgba(67,139,232,${0.32 + pulse * 0.25})`;
      ctx.fillRect(466, 98, 122, 68);
      ctx.fillStyle = '#e8e4dc';
      ctx.fillRect(466, 180, 96, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      ctx.fillRect(466, 198, 120, 5);
      ctx.fillRect(466, 212, 92, 5);
      ctx.fillStyle = '#f58220';
      ctx.fillRect(466, 236, 120, 22);

      // Pillars strip
      ['FAST LOAD', 'MOBILE-FIRST', 'SEO READY', 'CLEAR CTAS'].forEach((label, idx) => {
        const px = 34 + idx * 145;
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(px, 298, 134, 36);
        ctx.fillStyle = '#d9a46c';
        ctx.font = '500 11px "DM Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(label, px + 67, 320);
      });
      ctx.textAlign = 'left';
    } else if (mode === 1) {
      // E-Commerce clean product cards
      ['CATALOG DISCOVERY', 'SIMPLE CHECKOUT', 'EASY ADMIN'].forEach((stepTitle, i) => {
        const bx = 34 + i * 195;
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(bx, 82, 182, 188);
        ctx.strokeStyle = i === Math.floor(t * 0.6) % 3 ? '#f58220' : 'rgba(255,255,255,0.14)';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(bx, 82, 182, 188);

        ctx.fillStyle = i === 1 ? 'rgba(245,130,32,0.28)' : 'rgba(67,139,232,0.24)';
        ctx.fillRect(bx + 14, 98, 154, 92);
        ctx.fillStyle = '#f4f1ea';
        ctx.font = '600 11px "DM Mono", monospace';
        ctx.fillText(stepTitle, bx + 14, 214);
        ctx.fillStyle = '#9bb0c7';
        ctx.font = '400 11px "Manrope", sans-serif';
        const copy = i === 0 ? 'Intuitive filters & layout' : i === 1 ? 'Fewer steps to order' : 'Manage orders smoothly';
        ctx.fillText(copy, bx + 14, 238);
      });

      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(34, 292, w - 68, 42);
      ctx.fillStyle = '#c8d6e8';
      ctx.font = '500 12px "DM Mono", monospace';
      ctx.fillText('RESPONSIVE STOREFRONTS  ·  CLEAR JOURNEYS  ·  SECURE PAYMENTS', 52, 317);
    } else {
      // Client Experience Priorities (honest commitment cards, no fake customer quotes)
      const cards = [
        ['CLEAR NAVIGATION', 'Every page makes the visitor’s next step obvious without visual clutter.'],
        ['THOUGHTFUL DESIGN', 'Balanced typography, contrast, and spacing crafted for desktop and mobile.'],
        ['DIRECT FEEDBACK', 'Review real progress together early so adjustments stay fast and simple.'],
      ];
      cards.forEach(([title, body], idx) => {
        const cy = 80 + idx * 80;
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(34, cy, w - 68, 66);
        ctx.strokeStyle = 'rgba(130,180,235,0.28)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(34, cy, w - 68, 66);

        // 5-star visual priority emblem
        ctx.fillStyle = '#f58220';
        ctx.font = '500 13px "Manrope", sans-serif';
        ctx.fillText('★ ★ ★ ★ ★', 52, cy + 28);
        ctx.fillStyle = '#f4f1ea';
        ctx.font = '600 13px "Manrope", sans-serif';
        ctx.fillText(title, 152, cy + 28);
        ctx.fillStyle = '#a8bdd4';
        ctx.font = '400 12px "Manrope", sans-serif';
        ctx.fillText(body, 52, cy + 50);
      });
    }
  }

  // ZONE 03 LEFT: Custom Software Capabilities & Delivery Checklist
  _drawCodeIde({ ctx, w, h }, t) {
    ctx.fillStyle = '#090e17';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#111a29';
    ctx.fillRect(0, 0, w, 40);
    ctx.fillStyle = '#f4f1ea';
    ctx.font = '500 13px "DM Mono", monospace';
    ctx.fillText('CUSTOM SOFTWARE DEVELOPMENT  ·  CAPABILITIES & PROCESS', 26, 25);

    // Left stack breakdown
    const builds = [
      ['WEB APPLICATIONS', 'Tailored around business logic'],
      ['ADMIN DASHBOARDS', 'Clear visibility & controls'],
      ['CLIENT PORTALS', 'Structured customer access'],
      ['API INTEGRATIONS', 'Payments, CRM & data sync'],
    ];
    builds.forEach(([title, sub], i) => {
      const y = 62 + i * 62;
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillRect(26, y, 276, 52);
      ctx.fillStyle = i % 2 === 0 ? '#438be8' : '#f58220';
      ctx.fillRect(26, y, 4, 52);
      ctx.fillStyle = '#edf3fa';
      ctx.font = '600 12px "DM Mono", monospace';
      ctx.fillText(title, 44, y + 23);
      ctx.fillStyle = '#9bb0c7';
      ctx.font = '400 11px "Manrope", sans-serif';
      ctx.fillText(sub, 44, y + 41);
    });

    // Right delivery workflow checklist
    ctx.fillStyle = '#0e1624';
    ctx.fillRect(322, 62, 292, 238);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.strokeRect(322, 62, 292, 238);
    ctx.fillStyle = '#d9a46c';
    ctx.font = '500 11px "DM Mono", monospace';
    ctx.fillText('DELIVERY CHECKLIST', 342, 92);

    const steps = [
      'Understand the business problem',
      'Define clear scope & architecture',
      'Clean iterative development',
      'Thorough QA & release prep',
    ];
    const active = Math.floor(t * 0.55) % steps.length;
    steps.forEach((step, idx) => {
      const sy = 126 + idx * 42;
      ctx.fillStyle = idx === active ? 'rgba(245,130,32,0.16)' : 'rgba(255,255,255,0.03)';
      ctx.fillRect(338, sy - 18, 260, 32);
      ctx.fillStyle = idx <= active ? '#73cfa2' : '#7388a2';
      ctx.font = '500 13px "DM Mono", monospace';
      ctx.fillText(idx <= active ? '✓' : '○', 350, sy + 2);
      ctx.fillStyle = idx === active ? '#f4f1ea' : '#b7c7d9';
      ctx.font = '400 12px "Manrope", sans-serif';
      ctx.fillText(step, 374, sy + 2);
    });

    ctx.fillStyle = '#8aa1bb';
    ctx.font = '400 11px "DM Mono", monospace';
    ctx.fillText('MAINTAINABLE CODE  ·  NO ONE-SIZE-FITS-ALL TEMPLATES', 26, h - 22);
  }

  // ZONE 03 RIGHT & SPRINT ROOM: Connected Business Operations Map
  _drawSprintBoard({ ctx, w, h }, t) {
    ctx.fillStyle = '#0b121e';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#f4f1ea';
    ctx.font = '500 13px "DM Mono", monospace';
    ctx.fillText('CONNECTED BUSINESS OPERATIONS  ·  SYSTEM FLOW', 28, 36);

    const nodes = [
      { x: 96, y: 120, l: 'WEBSITE' },
      { x: 256, y: 86, l: 'WEB APP' },
      { x: 256, y: 186, l: 'ADMIN PANEL' },
      { x: 422, y: 136, l: 'PAYMENTS & CRM' },
      { x: 548, y: 92, l: 'AUTOMATIONS' },
      { x: 548, y: 196, l: 'BACKUPS' },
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

      const p = (t * 0.38 + i * 0.19) % 1;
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
      ctx.fillRect(n.x - 56, n.y - 20, 112, 40);
      ctx.strokeRect(n.x - 56, n.y - 20, 112, 40);
      ctx.fillStyle = '#dde6f0';
      ctx.font = '500 9.5px "DM Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(n.l, n.x, n.y + 4);
    });
    ctx.textAlign = 'left';

    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(28, 266, w - 56, 62);
    ctx.fillStyle = '#f4f1ea';
    ctx.font = '500 12px "DM Mono", monospace';
    ctx.fillText('SHAPED AROUND YOUR WORKFLOW', 48, 294);
    ctx.fillStyle = '#9bb0c7';
    ctx.font = '400 11px "Manrope", sans-serif';
    ctx.fillText('Connecting customer experiences, internal operations, and daily tools.', 48, 314);
  }

  // ZONE 04: Practical AI & Automation Use-Case Boards (clearly labeled visual demo)
  _drawAiTelemetry({ ctx, w, h }, t, aiMode) {
    const isData = aiMode === 'training';
    const isWorkflow = aiMode === 'multi-agent';
    const accent = isData ? '#f58220' : isWorkflow ? '#63b4ff' : '#438be8';

    ctx.fillStyle = '#060c18';
    ctx.fillRect(0, 0, w, h);

    const header = isData
      ? 'STRUCTURED BUSINESS INFORMATION  ·  DATA PREP'
      : isWorkflow
        ? 'CONNECTED WORKFLOW AUTOMATION  ·  EXAMPLE FLOW'
        : 'AI CUSTOMER & TEAM ASSISTANTS  ·  USE CASES';

    ctx.fillStyle = '#f4f1ea';
    ctx.font = '500 12px "DM Mono", monospace';
    ctx.fillText(header, 28, 36);
    ctx.fillStyle = accent;
    ctx.fillRect(28, 46, 92, 2);

    if (!isWorkflow && !isData) {
      // Assistants mode
      const items = [
        ['LEAD & FAQ ASSISTANCE', 'Helpful instant answers for common customer questions.'],
        ['DOCUMENT SUMMARIES', 'Turn long notes and PDFs into concise team briefings.'],
        ['INTERNAL SEARCH', 'Find company SOPs, policies, and project notes quickly.'],
      ];
      items.forEach(([title, body], idx) => {
        const y = 76 + idx * 66;
        ctx.fillStyle = 'rgba(255,255,255,0.045)';
        ctx.fillRect(28, y, w - 56, 54);
        ctx.fillStyle = idx === Math.floor(t * 0.6) % 3 ? '#f58220' : '#438be8';
        ctx.fillRect(28, y, 5, 54);
        ctx.fillStyle = '#f4f1ea';
        ctx.font = '600 12px "DM Mono", monospace';
        ctx.fillText(title, 48, y + 23);
        ctx.fillStyle = '#9bb2cc';
        ctx.font = '400 12px "Manrope", sans-serif';
        ctx.fillText(body, 48, y + 43);
      });
    } else if (isWorkflow) {
      // Animated step-by-step workflow chain
      const chain = ['CUSTOMER\nINQUIRY', 'AUTO\nCATEGORIZE', 'CRM\nUPDATE', 'TEAM\nALERT'];
      const activeIdx = Math.floor(t * 0.9) % chain.length;
      chain.forEach((lbl, i) => {
        const bx = 30 + i * 150;
        ctx.fillStyle = i === activeIdx ? 'rgba(67,139,232,0.28)' : 'rgba(255,255,255,0.05)';
        ctx.strokeStyle = i === activeIdx ? '#f58220' : 'rgba(130,180,235,0.35)';
        ctx.lineWidth = 1.6;
        ctx.fillRect(bx, 110, 128, 108);
        ctx.strokeRect(bx, 110, 128, 108);
        const lines = lbl.split('\n');
        ctx.fillStyle = '#f4f1ea';
        ctx.font = '600 12px "DM Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(lines[0], bx + 64, 158);
        ctx.fillText(lines[1], bx + 64, 178);
        if (i < chain.length - 1) {
          ctx.fillStyle = '#f58220';
          ctx.fillText('→', bx + 139, 168);
        }
      });
      ctx.textAlign = 'left';
    } else {
      // Data Prep extraction flow
      const cols = [
        ['FORMS & INVOICES', ['Raw emails', 'PDF attachments', 'Sheet exports']],
        ['CLEAN RECORDS', ['Validated fields', 'Tagged categories', 'Duplicate check']],
        ['TEAM DASHBOARD', ['Searchable view', 'Export ready', 'Weekly summary']],
      ];
      cols.forEach(([title, rows], ci) => {
        const cx = 28 + ci * 198;
        ctx.fillStyle = 'rgba(255,255,255,0.045)';
        ctx.fillRect(cx, 78, 186, 186);
        ctx.strokeStyle = ci === Math.floor(t * 0.7) % 3 ? '#f58220' : 'rgba(255,255,255,0.14)';
        ctx.strokeRect(cx, 78, 186, 186);
        ctx.fillStyle = ci === 2 ? '#73cfa2' : '#d9a46c';
        ctx.font = '600 11px "DM Mono", monospace';
        ctx.fillText(title, cx + 14, 104);
        rows.forEach((r, ri) => {
          ctx.fillStyle = 'rgba(255,255,255,0.05)';
          ctx.fillRect(cx + 14, 122 + ri * 42, 158, 30);
          ctx.fillStyle = '#dce6f2';
          ctx.font = '400 11.5px "Manrope", sans-serif';
          ctx.fillText(r, cx + 26, 141 + ri * 42);
        });
      });
    }

    // Clear honest demo footer
    ctx.fillStyle = 'rgba(245,130,32,0.12)';
    ctx.fillRect(28, 292, w - 56, 42);
    ctx.fillStyle = '#f4dfbe';
    ctx.font = '500 11px "DM Mono", monospace';
    ctx.fillText('ILLUSTRATIVE WORKFLOW DEMO  ·  RECOMMENDED WHERE AI GENUINELY HELPS', 42, 317);
  }

  // ZONE 05: Launch Readiness & Ongoing Care Board
  _drawCloudMetrics({ ctx, w, h }, t) {
    ctx.fillStyle = '#070f1c';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#f4f1ea';
    ctx.font = '500 13px "DM Mono", monospace';
    ctx.fillText('LAUNCH READINESS & ONGOING CARE', 28, 36);

    // Left: Deployment & Cloud Checklist
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(28, 56, 308, 224);
    ctx.fillStyle = '#d9a46c';
    ctx.font = '500 11px "DM Mono", monospace';
    ctx.fillText('DEPLOYMENT & CLOUD SETUP', 44, 82);

    const checks = [
      'Hosting & cloud configuration',
      'Domain & HTTPS security setup',
      'Automated backup planning',
      'Release & rollback workflow',
      'Ongoing updates & bug fixes',
    ];
    const hi = Math.floor(t * 0.5) % checks.length;
    checks.forEach((item, idx) => {
      const y = 114 + idx * 32;
      ctx.fillStyle = idx === hi ? '#73cfa2' : '#5da0f0';
      ctx.font = '500 12px "DM Mono", monospace';
      ctx.fillText('✓', 44, y);
      ctx.fillStyle = idx === hi ? '#f4f1ea' : '#bdd0e3';
      ctx.font = '400 12px "Manrope", sans-serif';
      ctx.fillText(item, 66, y);
    });

    // Right: Post-Launch Care Pillars
    const pillars = [
      ['STABILITY CHECKS', 'Keep production healthy'],
      ['UPDATES', 'Dependencies & security'],
      ['TROUBLESHOOTING', 'Responsive issue fixing'],
      ['IMPROVEMENTS', 'Steady feature iteration'],
    ];
    pillars.forEach(([title, sub], idx) => {
      const py = 56 + idx * 58;
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillRect(354, py, 258, 50);
      ctx.fillStyle = idx === 0 ? '#f58220' : '#438be8';
      ctx.fillRect(354, py, 4, 50);
      ctx.fillStyle = '#edf3fa';
      ctx.font = '600 11px "DM Mono", monospace';
      ctx.fillText(title, 370, py + 22);
      ctx.fillStyle = '#9bb2cc';
      ctx.font = '400 11px "Manrope", sans-serif';
      ctx.fillText(sub, 370, py + 39);
    });

    ctx.fillStyle = 'rgba(67,139,232,0.14)';
    ctx.fillRect(28, 296, w - 56, 40);
    ctx.fillStyle = '#c8dff8';
    ctx.font = '500 11px "DM Mono", monospace';
    ctx.fillText('SCOPE & SERVICE LEVELS AGREED PER PROJECT', 44, 320);
  }

  // ZONE 06: Sky Pavilion Partnership Steps & Direct Contact Board
  _drawPavilionBoard({ ctx, w, h }, t) {
    ctx.fillStyle = '#0a1220';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#f4f1ea';
    ctx.font = '500 13px "DM Mono", monospace';
    ctx.fillText('HOW WE START YOUR PROJECT', 30, 42);
    ctx.fillStyle = '#f58220';
    ctx.fillRect(30, 52, 86, 2.5);

    const steps = [
      ['01', 'SHARE YOUR GOAL', 'Tell us what you want to build or improve.'],
      ['02', 'REVIEW SCOPE', 'Align on priorities, features & practical plan.'],
      ['03', 'BUILD TOGETHER', 'Clear iterative progress & early feedback.'],
      ['04', 'LAUNCH & CARE', 'Smooth release and optional ongoing support.'],
    ];
    const active = Math.floor(t * 0.45) % steps.length;
    steps.forEach(([num, title, desc], idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 30 + col * 296;
      const y = 76 + row * 94;
      ctx.fillStyle = idx === active ? 'rgba(245,130,32,0.12)' : 'rgba(255,255,255,0.045)';
      ctx.strokeStyle = idx === active ? 'rgba(245,130,32,0.7)' : 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1.2;
      ctx.fillRect(x, y, 282, 80);
      ctx.strokeRect(x, y, 282, 80);
      ctx.fillStyle = '#f58220';
      ctx.font = '500 12px "DM Mono", monospace';
      ctx.fillText(num, x + 16, y + 28);
      ctx.fillStyle = '#f4f1ea';
      ctx.font = '600 13px "Manrope", sans-serif';
      ctx.fillText(title, x + 46, y + 28);
      ctx.fillStyle = '#a4b7cc';
      ctx.font = '400 11.5px "Manrope", sans-serif';
      ctx.fillText(desc, x + 16, y + 54);
    });

    // Direct contact panel
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(30, 274, w - 60, 62);
    ctx.fillStyle = '#d9a46c';
    ctx.font = '500 11px "DM Mono", monospace';
    ctx.fillText('DIRECT CONTACT', 48, 297);
    ctx.fillStyle = '#f4f1ea';
    ctx.font = '500 13px "Manrope", sans-serif';
    ctx.fillText('ivirraltechnologies@gmail.com   ·   Instagram @ivirraltechnologies', 48, 320);
  }

  dispose() {
    Object.values(this.screens).forEach((s) => s.tex.dispose());
  }
}
