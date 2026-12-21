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

function drawBadge(ctx, x, y, text, color = '#f58220') {
  ctx.font = '500 10px "DM Mono", monospace';
  const tw = ctx.measureText(text).width + 20;
  ctx.fillStyle = 'rgba(245, 130, 32, 0.16)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.fillRect(x, y, tw, 22);
  ctx.strokeRect(x, y, tw, 22);
  ctx.fillStyle = '#ffe1be';
  ctx.fillText(text, x + 10, y + 14.5);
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

    this.keys.forEach((key) => this._drawScreen(key, 0, {}));
  }

  getTexture(name) {
    return this.screens[name].tex;
  }

  update(elapsed, state = {}) {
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

  // ZONE 01: Flagship Welcome & Interactive UI Showcase Strip
  _drawReceptionBrand({ ctx, w, h }, t) {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#07111f');
    bg.addColorStop(1, '#0e1d33');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#f4f1ea';
    ctx.font = '600 30px "Manrope", sans-serif';
    ctx.fillText('IVIRRAL TECHNOLOGIES', 32, 52);
    ctx.fillStyle = '#d9a46c';
    ctx.font = '400 11px "DM Mono", monospace';
    ctx.fillText('WEBSITES · DASHBOARDS · LOGIN PORTALS · AUTOMATION · CLOUD', 34, 74);
    drawBadge(ctx, w - 208, 28, 'CLICK TO OPEN DEMO ↗');

    const demos = [
      ['STOREFRONT', 'Catalogs & checkout', '#438be8'],
      ['DASHBOARD', 'Live KPIs & tables', '#f58220'],
      ['LOGIN PORTAL', 'Secure role access', '#73cfa2'],
      ['SMART FORMS', 'Guided scope capture', '#d9a46c'],
    ];
    const active = Math.floor(t * 0.65) % demos.length;
    demos.forEach(([title, sub, col], idx) => {
      const colI = idx % 2;
      const rowI = Math.floor(idx / 2);
      const x = 32 + colI * 294;
      const y = 104 + rowI * 88;
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillRect(x, y, 280, 76);
      ctx.strokeStyle = idx === active ? col : 'rgba(255,255,255,0.12)';
      ctx.lineWidth = idx === active ? 1.8 : 1;
      ctx.strokeRect(x, y, 280, 76);
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 5, 76);
      ctx.fillStyle = '#f4f1ea';
      ctx.font = '600 14px "Manrope", sans-serif';
      ctx.fillText(title, x + 20, y + 32);
      ctx.fillStyle = '#9db2c8';
      ctx.font = '400 12px "Manrope", sans-serif';
      ctx.fillText(sub, x + 20, y + 54);
    });

    ctx.fillStyle = 'rgba(245,130,32,0.12)';
    ctx.fillRect(32, 294, w - 64, 42);
    ctx.fillStyle = '#f4e3ce';
    ctx.font = '500 11px "DM Mono", monospace';
    ctx.fillText('DIRECT ENGINEERING  ·  BUILT TO SCALE  ·  CLICK ANY BOARD FOR LIVE DEMOS', 48, 319);
  }

  // ZONE 02: E-Commerce Storefront & Responsive Website Preview
  _drawDesignSystem({ ctx, w, h }, t, mode) {
    ctx.fillStyle = mode === 1 ? '#10141c' : mode === 2 ? '#08121f' : '#141210';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255,255,255,0.055)';
    ctx.fillRect(0, 0, w, 44);
    ctx.fillStyle = '#f4f1ea';
    ctx.font = '500 11.5px "DM Mono", monospace';
    const titles = [
      'LIVE UI PREVIEW  ·  BUSINESS WEBSITE',
      'LIVE UI PREVIEW  ·  STOREFRONT & CART',
      'LIVE UI PREVIEW  ·  CLIENT PRIORITIES',
    ];
    ctx.fillText(titles[mode % 3], 28, 26);
    drawBadge(ctx, w - 188, 11, 'OPEN STOREFRONT ↗');

    if (mode === 1) {
      // Mini cart + 2 product cards
      [0, 1].forEach((i) => {
        const x = 28 + i * 194;
        ctx.fillStyle = 'rgba(255,255,255,0.045)';
        ctx.fillRect(x, 66, 180, 212);
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.strokeRect(x, 66, 180, 212);
        ctx.fillStyle = i === 0 ? '#2b2018' : '#172336';
        ctx.fillRect(x + 12, 78, 156, 98);
        ctx.fillStyle = '#f4f1ea';
        ctx.font = '600 13px "Manrope", sans-serif';
        ctx.fillText(i === 0 ? 'Studio Lamp' : 'Desk Stand', x + 14, 198);
        ctx.fillStyle = '#f58220';
        ctx.font = '600 12px "DM Mono", monospace';
        ctx.fillText(i === 0 ? '$129' : '$89', x + 14, 222);
        ctx.fillStyle = 'rgba(245,130,32,0.22)';
        ctx.fillRect(x + 14, 238, 152, 26);
        ctx.fillStyle = '#ffe3c4';
        ctx.font = '500 10px "DM Mono", monospace';
        ctx.fillText('+ ADD TO CART', x + 46, 255);
      });

      // Right mini cart checkout
      ctx.fillStyle = '#0e1726';
      ctx.strokeStyle = 'rgba(245,130,32,0.45)';
      ctx.fillRect(422, 66, 190, 212);
      ctx.strokeRect(422, 66, 190, 212);
      ctx.fillStyle = '#d9a46c';
      ctx.font = '500 11px "DM Mono", monospace';
      ctx.fillText('CART (2 ITEMS)', 440, 94);
      ctx.fillStyle = '#dde6f2';
      ctx.font = '400 12px "Manrope", sans-serif';
      ctx.fillText('Studio Lamp   $129', 440, 128);
      ctx.fillText('Desk Stand      $89', 440, 156);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(440, 178, 154, 1);
      ctx.fillStyle = '#f4f1ea';
      ctx.font = '600 14px "Manrope", sans-serif';
      ctx.fillText('Total  $218', 440, 206);
      ctx.fillStyle = '#f58220';
      ctx.fillRect(440, 228, 154, 30);
      ctx.fillStyle = '#07111f';
      ctx.font = '600 10.5px "DM Mono", monospace';
      ctx.fillText('DEMO CHECKOUT', 470, 247);
    } else if (mode === 2) {
      const cards = [
        ['CLEAR CONVERSION PATHS', 'Turn visitors into enquiries with unmistakable calls to action.'],
        ['MOBILE-FIRST SPEED', 'Fast, fluid browsing across phones, tablets, and desktops.'],
        ['BRAND-ALIGNED POLISH', 'Custom typography, spacing, and color craft built to last.'],
      ];
      cards.forEach(([title, body], idx) => {
        const y = 68 + idx * 80;
        ctx.fillStyle = 'rgba(255,255,255,0.045)';
        ctx.fillRect(28, y, w - 56, 66);
        ctx.fillStyle = '#f58220';
        ctx.fillRect(28, y, 4, 66);
        ctx.fillStyle = '#f4f1ea';
        ctx.font = '600 13px "Manrope", sans-serif';
        ctx.fillText(title, 48, y + 26);
        ctx.fillStyle = '#a4b8cf';
        ctx.font = '400 12px "Manrope", sans-serif';
        ctx.fillText(body, 48, y + 48);
      });
    } else {
      // Responsive Desktop + Mobile hero preview
      ctx.fillStyle = '#1c1916';
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(28, 66, 398, 214);
      ctx.strokeRect(28, 66, 398, 214);
      ctx.fillStyle = '#f4f1ea';
      ctx.font = 'italic 36px "Instrument Serif", Georgia, serif';
      ctx.fillText('Websites That', 52, 134);
      ctx.fillText('Move Business.', 52, 174);
      ctx.fillStyle = '#f58220';
      ctx.fillRect(52, 200, 126, 28);
      ctx.fillStyle = '#090e17';
      ctx.font = '600 10.5px "DM Mono", monospace';
      ctx.fillText('EXPLORE SHOP', 72, 218);

      ctx.fillStyle = '#181c22';
      ctx.fillRect(452, 66, 160, 214);
      ctx.strokeRect(452, 66, 160, 214);
      const glow = 0.5 + 0.5 * Math.sin(t * 1.1);
      ctx.fillStyle = `rgba(67,139,232,${0.3 + glow * 0.25})`;
      ctx.fillRect(468, 86, 128, 72);
      ctx.fillStyle = '#f4f1ea';
      ctx.fillRect(468, 176, 98, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      ctx.fillRect(468, 196, 124, 5);
      ctx.fillRect(468, 212, 92, 5);
      ctx.fillStyle = '#f58220';
      ctx.fillRect(468, 238, 128, 24);
    }

    ctx.fillStyle = '#8fa6bf';
    ctx.font = '400 11px "DM Mono", monospace';
    ctx.fillText('FAST LOAD  ·  RESPONSIVE DESIGN  ·  CART & CHECKOUT  ·  CLICK TO TRY', 28, h - 22);
  }

  // ZONE 03 LEFT: Secure Role-Based Login Portal & Smart Form UI Preview
  _drawCodeIde({ ctx, w, h }, t) {
    ctx.fillStyle = '#090f19';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#111a29';
    ctx.fillRect(0, 0, w, 42);
    ctx.fillStyle = '#f4f1ea';
    ctx.font = '500 11.5px "DM Mono", monospace';
    ctx.fillText('LIVE UI PREVIEW  ·  LOGIN PORTAL & SMART FORMS', 26, 25);
    drawBadge(ctx, w - 166, 10, 'OPEN PORTAL ↗');

    // Left: Role Login Mockup
    ctx.fillStyle = '#0f1827';
    ctx.strokeStyle = 'rgba(130,180,235,0.35)';
    ctx.fillRect(26, 62, 286, 242);
    ctx.strokeRect(26, 62, 286, 242);
    ctx.fillStyle = '#f4f1ea';
    ctx.font = '600 15px "Manrope", sans-serif';
    ctx.fillText('Client & Team Sign In', 46, 98);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(46, 122, 246, 32);
    ctx.fillRect(46, 170, 246, 32);
    ctx.fillStyle = '#9bb2cc';
    ctx.font = '400 11px "DM Mono", monospace';
    ctx.fillText('owner@company.example', 58, 142);
    ctx.fillText('••••••••••••', 58, 190);
    ctx.fillStyle = '#f58220';
    ctx.fillRect(46, 222, 246, 34);
    ctx.fillStyle = '#07111f';
    ctx.font = '600 11px "DM Mono", monospace';
    ctx.fillText('ENTER ROLE PORTAL →', 100, 243);
    ctx.fillStyle = '#7cc9a0';
    ctx.font = '400 10px "DM Mono", monospace';
    ctx.fillText('● OWNER  ● OPS LEAD  ● CLIENT', 46, 282);

    // Right: Multi-Step Smart Form Mockup
    ctx.fillStyle = '#0f1827';
    ctx.strokeStyle = 'rgba(245,130,32,0.4)';
    ctx.fillRect(328, 62, 286, 242);
    ctx.strokeRect(328, 62, 286, 242);
    ctx.fillStyle = '#d9a46c';
    ctx.font = '500 11px "DM Mono", monospace';
    const stepOn = (Math.floor(t * 0.6) % 3) + 1;
    ctx.fillText(`MULTI-STEP FORM  ·  STEP 0${stepOn}/03`, 348, 92);

    const fields = ['Business Profile', 'Capabilities & APIs', 'Scope Summary'];
    fields.forEach((f, idx) => {
      const y = 118 + idx * 46;
      const active = idx + 1 === stepOn;
      ctx.fillStyle = active ? 'rgba(245,130,32,0.16)' : 'rgba(255,255,255,0.04)';
      ctx.fillRect(348, y, 246, 34);
      ctx.fillStyle = active ? '#f58220' : '#73cfa2';
      ctx.fillText(active ? '●' : '✓', 360, y + 21);
      ctx.fillStyle = '#edf3fa';
      ctx.font = '400 12px "Manrope", sans-serif';
      ctx.fillText(f, 382, y + 21);
      ctx.font = '500 11px "DM Mono", monospace';
    });

    ctx.fillStyle = '#438be8';
    ctx.fillRect(348, 260, 246, 26);
    ctx.fillStyle = '#ffffff';
    ctx.font = '500 10px "DM Mono", monospace';
    ctx.fillText('VALIDATED SUBMISSION FLOW', 392, 277);

    ctx.fillStyle = '#8aa1bb';
    ctx.font = '400 10.5px "DM Mono", monospace';
    ctx.fillText('ROLE-BASED ACCESS  ·  PASSWORD TOGGLE  ·  MAGIC LINK  ·  SMART FORMS', 26, h - 22);
  }

  // ZONE 03 RIGHT & SPRINT ROOM: Live Business Operations Dashboard UI Preview
  _drawSprintBoard({ ctx, w, h }, t) {
    ctx.fillStyle = '#09111d';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#111b2c';
    ctx.fillRect(0, 0, w, 42);
    ctx.fillStyle = '#f4f1ea';
    ctx.font = '500 11.5px "DM Mono", monospace';
    ctx.fillText('LIVE UI PREVIEW  ·  OPERATIONS DASHBOARD', 26, 25);
    drawBadge(ctx, w - 186, 10, 'OPEN DASHBOARD ↗');

    // 4 KPI Cards
    const kpis = [
      ['TOTAL', '05', '#f4f1ea'],
      ['ACTIVE', '02', '#63b4ff'],
      ['REVIEW', '02', '#f58220'],
      ['DONE', '01', '#73cfa2'],
    ];
    kpis.forEach(([lbl, val, col], idx) => {
      const kx = 26 + idx * 149;
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillRect(kx, 58, 138, 60);
      ctx.fillStyle = '#8ea6c2';
      ctx.font = '500 10px "DM Mono", monospace';
      ctx.fillText(lbl, kx + 14, 79);
      ctx.fillStyle = col;
      ctx.font = '600 24px "Manrope", sans-serif';
      ctx.fillText(val, kx + 14, 107);
    });

    // Left: Status Table
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    ctx.fillRect(26, 132, 356, 174);
    const rows = [
      ['Client Portal', 'ACTIVE', '#438be8'],
      ['Storefront UX', 'REVIEW', '#f58220'],
      ['Lead Routing', 'DONE', '#73cfa2'],
      ['Cloud Backups', 'ACTIVE', '#438be8'],
    ];
    rows.forEach(([name, st, col], i) => {
      const ry = 158 + i * 36;
      ctx.fillStyle = '#e6edf6';
      ctx.font = '500 12px "Manrope", sans-serif';
      ctx.fillText(name, 42, ry + 10);
      ctx.fillStyle = col;
      ctx.fillRect(284, ry - 4, 78, 22);
      ctx.fillStyle = '#07111f';
      ctx.font = '600 9.5px "DM Mono", monospace';
      ctx.fillText(st, 300, ry + 10);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(38, ry + 24, 332, 1);
    });

    // Right: Animated Bar Chart
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    ctx.fillRect(398, 132, 216, 174);
    [42, 68, 56, 86, 74, 96].forEach((base, i) => {
      const bh = base + Math.sin(t * 1.4 + i) * 14;
      const bx = 414 + i * 32;
      ctx.fillStyle = i === 5 ? '#f58220' : '#438be8';
      ctx.fillRect(bx, 286 - bh, 20, bh);
    });

    ctx.fillStyle = '#8fa6bf';
    ctx.font = '400 10.5px "DM Mono", monospace';
    ctx.fillText('CLICKABLE STATUS UPDATES  ·  SEARCH & FILTERS  ·  LIVE ADD ROW', 26, h - 22);
  }

  // ZONE 04: AI Assistant Chat & 5-Step Automation Runner Preview
  _drawAiTelemetry({ ctx, w, h }, t, aiMode) {
    const isWf = aiMode === 'multi-agent';
    ctx.fillStyle = '#070e1b';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#101a2c';
    ctx.fillRect(0, 0, w, 42);
    ctx.fillStyle = '#f4f1ea';
    ctx.font = '500 11.5px "DM Mono", monospace';
    ctx.fillText(isWf ? 'LIVE UI PREVIEW  ·  WORKFLOW RUNNER' : 'LIVE UI PREVIEW  ·  AI ASSISTANT', 26, 25);
    drawBadge(ctx, w - 166, 10, 'OPEN AI DEMO ↗');

    if (isWf) {
      const wf = ['ENQUIRY', 'CLASSIFY', 'CRM SYNC', 'REPLY', 'ALERT'];
      const active = Math.floor(t * 1.0) % wf.length;
      wf.forEach((lbl, i) => {
        const bx = 26 + i * 120;
        ctx.fillStyle = i === active ? 'rgba(245,130,32,0.22)' : 'rgba(67,139,232,0.12)';
        ctx.strokeStyle = i === active ? '#f58220' : 'rgba(130,180,235,0.4)';
        ctx.fillRect(bx, 118, 104, 110);
        ctx.strokeRect(bx, 118, 104, 110);
        ctx.fillStyle = '#f4f1ea';
        ctx.font = '600 11px "DM Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(lbl, bx + 52, 178);
        if (i < wf.length - 1) {
          ctx.fillStyle = '#f58220';
          ctx.fillText('→', bx + 112, 178);
        }
      });
      ctx.textAlign = 'left';
    } else {
      // Chat bubbles preview
      ctx.fillStyle = 'rgba(245,130,32,0.18)';
      ctx.fillRect(216, 72, 396, 48);
      ctx.fillStyle = '#f4f1ea';
      ctx.font = '400 12.5px "Manrope", sans-serif';
      ctx.fillText('How can we automate customer enquiries?', 236, 101);

      ctx.fillStyle = 'rgba(67,139,232,0.16)';
      ctx.fillRect(26, 138, 490, 126);
      ctx.fillStyle = '#dbeafa';
      ctx.fillText('1. Capture structured fields in a smart web form.', 46, 170);
      ctx.fillText('2. Route & tag leads directly into your CRM.', 46, 198);
      ctx.fillText('3. Send instant reply & alert the team.', 46, 226);

      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(26, 280, 502, 32);
      ctx.fillStyle = '#f58220';
      ctx.fillRect(540, 280, 74, 32);
      ctx.fillStyle = '#07111f';
      ctx.font = '600 10.5px "DM Mono", monospace';
      ctx.fillText('SEND', 562, 300);
    }

    ctx.fillStyle = '#9db4cc';
    ctx.font = '400 10.5px "DM Mono", monospace';
    ctx.fillText('STREAMING ANSWERS  ·  AUTOMATION PIPELINES  ·  CLICK TO TRY', 26, h - 22);
  }

  // ZONE 05: Cloud Deployment Console Preview
  _drawCloudMetrics({ ctx, w, h }, t) {
    ctx.fillStyle = '#060c17';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#0e1726';
    ctx.fillRect(0, 0, w, 42);
    ctx.fillStyle = '#f4f1ea';
    ctx.font = '500 11.5px "DM Mono", monospace';
    ctx.fillText('LIVE UI PREVIEW  ·  CLOUD DEPLOY CONSOLE', 26, 25);
    drawBadge(ctx, w - 186, 10, 'OPEN CONSOLE ↗');

    const stages = ['CHECKS', 'BUILD', 'SSL', 'RELEASE', 'BACKUP'];
    const act = Math.floor(t * 0.9) % stages.length;
    stages.forEach((st, i) => {
      const sx = 26 + i * 120;
      ctx.fillStyle = i <= act ? 'rgba(115,207,162,0.16)' : 'rgba(255,255,255,0.04)';
      ctx.strokeStyle = i === act ? '#f58220' : i < act ? '#73cfa2' : 'rgba(255,255,255,0.14)';
      ctx.fillRect(sx, 62, 106, 54);
      ctx.strokeRect(sx, 62, 106, 54);
      ctx.fillStyle = '#f4f1ea';
      ctx.font = '600 10.5px "DM Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(st, sx + 53, 93);
    });
    ctx.textAlign = 'left';

    ctx.fillStyle = '#040810';
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(26, 134, w - 52, 174);
    ctx.strokeRect(26, 134, w - 52, 174);
    ctx.font = '400 12px "DM Mono", monospace';
    ctx.fillStyle = '#84deb0';
    ctx.fillText('[ok] Schema & code validation passed.', 44, 170);
    ctx.fillText('[ok] Production bundle optimized cleanly.', 44, 200);
    ctx.fillText('[ok] HTTPS certificate & security headers verified.', 44, 230);
    ctx.fillStyle = '#f5b378';
    ctx.fillText('[info] Zero-downtime release & backup check ready.', 44, 260);
    ctx.fillStyle = '#9acbff';
    ctx.fillText('ENVIRONMENT: PRODUCTION   ·   BACKUPS: DAILY', 44, 290);

    ctx.fillStyle = '#8fa6bf';
    ctx.font = '400 10.5px "DM Mono", monospace';
    ctx.fillText('PRODUCTION & STAGING SWITCHER  ·  BACKUP SCHEDULES  ·  CLICK TO RUN', 26, h - 22);
  }

  // ZONE 06: Interactive Project Scope Planner & Direct Contact
  _drawPavilionBoard({ ctx, w, h }, t) {
    ctx.fillStyle = '#0a1220';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#111b2c';
    ctx.fillRect(0, 0, w, 42);
    ctx.fillStyle = '#f4f1ea';
    ctx.font = '500 11.5px "DM Mono", monospace';
    ctx.fillText('LIVE UI PREVIEW  ·  PROJECT SCOPE BUILDER', 28, 25);
    drawBadge(ctx, w - 178, 10, 'OPEN BUILDER ↗');

    const steps = [
      ['01', 'BUSINESS GOAL', 'Pick website, store, app, or automation.'],
      ['02', 'CAPABILITIES', 'Choose login, dashboard, payments & AI.'],
      ['03', 'CLEAR SCOPE', 'Generate your structured project summary.'],
      ['04', 'DIRECT LAUNCH', 'Send straight to the engineer building it.'],
    ];
    const active = Math.floor(t * 0.55) % steps.length;
    steps.forEach(([num, title, desc], idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 28 + col * 298;
      const y = 66 + row * 96;
      ctx.fillStyle = idx === active ? 'rgba(245,130,32,0.12)' : 'rgba(255,255,255,0.045)';
      ctx.strokeStyle = idx === active ? 'rgba(245,130,32,0.72)' : 'rgba(255,255,255,0.14)';
      ctx.fillRect(x, y, 286, 82);
      ctx.strokeRect(x, y, 286, 82);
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

    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(28, 272, w - 56, 60);
    ctx.fillStyle = '#d9a46c';
    ctx.font = '500 10.5px "DM Mono", monospace';
    ctx.fillText('DIRECT CONTACT', 46, 294);
    ctx.fillStyle = '#f4f1ea';
    ctx.font = '500 13px "Manrope", sans-serif';
    ctx.fillText('ivirraltechnologies@gmail.com   ·   Instagram @ivirraltechnologies', 46, 316);
  }

  dispose() {
    Object.values(this.screens).forEach((s) => s.tex.dispose());
  }
}
