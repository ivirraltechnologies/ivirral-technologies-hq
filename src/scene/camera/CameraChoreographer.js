import * as THREE from 'three';
import { ZONES } from '../../data/headquartersData.js';

export class CameraChoreographer {
  constructor(camera) {
    this.camera = camera;

    // 24 architectural camera waypoints opening on full exterior campus -> all 6 connected rooms
    const posPoints = [
      new THREE.Vector3(10.5, 8.8, 49.0),   // 00: Wide elevated establishing view of full building & campus (stopT = 0.0)
      new THREE.Vector3(4.6, 4.6, 30.0),    // 01: Gliding down landscaped arrival promenade past monument pylon
      new THREE.Vector3(0.8, 2.5, 13.0),    // 02: Approaching reflecting pools as glass doors slide open
      new THREE.Vector3(0.5, 2.55, -1.8),   // 03: Entering double-height Atrium framing reception & orbital core
      new THREE.Vector3(0.2, 2.15, -15.6),  // 04: Portal 01->02
      new THREE.Vector3(-0.3, 2.35, -21.5), // 05: Entering Digital Experiences studio
      new THREE.Vector3(1.1, 2.35, -27.8),  // 06: Showcase web/UX wall + moss wall + mezzanine
      new THREE.Vector3(0.9, 2.2, -36.8),   // 07: Under white oak canopy toward Software Development
      new THREE.Vector3(0.0, 2.05, -43.8),  // 08: Portal 02->03
      new THREE.Vector3(-0.4, 2.0, -49.5),  // 09: Engineering bays left & right
      new THREE.Vector3(0.5, 2.05, -56.2),  // 10: Web apps plinth & glass sprint room
      new THREE.Vector3(0.2, 1.98, -65.5),  // 11: Approaching AI & Automation optical airlock
      new THREE.Vector3(0.0, 1.98, -73.0),  // 12: Optical airlock vestibule (03->04)
      new THREE.Vector3(0.4, 2.55, -80.2),  // 13: Grand octagonal dome & AI workflow core reveal
      new THREE.Vector3(2.9, 2.25, -86.6),  // 14: Curving clear between core & automation arm
      new THREE.Vector3(2.7, 2.1, -91.2),   // 15: Clearing core right flank
      new THREE.Vector3(0.5, 2.0, -97.4),   // 16: Re-centering toward Cloud & Support
      new THREE.Vector3(0.0, 1.95, -102.2), // 17: Portal 04->05 glass skywalk entry
      new THREE.Vector3(0.5, 2.1, -110.2),  // 18: Server monolith gallery & fiber-optic trench
      new THREE.Vector3(1.72, 2.18, -115.6),// 19: Concept cloud network hologram showcase
      new THREE.Vector3(1.78, 2.05, -121.8),// 20: Clearing edge globe cleanly
      new THREE.Vector3(0.0, 1.95, -129.6), // 21: Portal 05->06 ramp base
      new THREE.Vector3(0.4, 2.95, -135.2), // 22: Ascending gallery ramp
      new THREE.Vector3(2.3, 3.85, -142.2), // 23: Final Sky Pavilion vista overlooking skyline
    ];

    const lookPoints = [
      new THREE.Vector3(-5.0, 7.6, 0.0),    // 00: Frame entire 60m building in center-right (leaves lower-left card clear)
      new THREE.Vector3(-1.4, 5.2, 0.0),
      new THREE.Vector3(-0.4, 3.0, -3.5),
      new THREE.Vector3(-0.8, 3.2, -9.5),
      new THREE.Vector3(-0.2, 2.25, -24.0),
      new THREE.Vector3(-2.6, 2.1, -30.5),
      new THREE.Vector3(-1.4, 2.25, -33.5),
      new THREE.Vector3(0.0, 2.0, -47.0),
      new THREE.Vector3(0.0, 1.9, -52.5),
      new THREE.Vector3(-1.4, 1.65, -58.0),
      new THREE.Vector3(0.8, 1.8, -62.5),
      new THREE.Vector3(0.0, 2.0, -76.0),
      new THREE.Vector3(0.0, 2.95, -88.0),
      new THREE.Vector3(0.0, 3.1, -88.0),
      new THREE.Vector3(0.2, 2.8, -88.4),
      new THREE.Vector3(0.0, 2.0, -102.0),
      new THREE.Vector3(0.0, 1.85, -106.0),
      new THREE.Vector3(0.0, 1.85, -116.0),
      new THREE.Vector3(-0.8, 2.2, -119.5),
      new THREE.Vector3(-0.8, 2.25, -120.2),
      new THREE.Vector3(0.0, 1.9, -130.0),
      new THREE.Vector3(0.0, 2.6, -138.0),
      new THREE.Vector3(0.0, 3.1, -148.5),
      new THREE.Vector3(-0.3, 3.1, -158.0),
    ];

    this.positionCurve = new THREE.CatmullRomCurve3(posPoints, false, 'centripetal', 0.45);
    this.lookAtCurve = new THREE.CatmullRomCurve3(lookPoints, false, 'centripetal', 0.45);

    this.currentT = 0.0;
    this.targetT = 0.0;
    this.autoTour = false;
    this.autoSpeed = 0.0135;

    this.mouseX = 0;
    this.mouseY = 0;
    this.smoothMouseX = 0;
    this.smoothMouseY = 0;

    // Hotspot close-up blend state
    this.activeHotspot = null;
    this.focusBlend = 0;
    this._focusCam = new THREE.Vector3();
    this._focusTarget = new THREE.Vector3();

    // Scratch math objects
    this._splinePos = new THREE.Vector3();
    this._splineLook = new THREE.Vector3();
    this._finalPos = new THREE.Vector3();
    this._finalLook = new THREE.Vector3();
    this._projVec = new THREE.Vector3();
    this._camDir = new THREE.Vector3();
    this._toAnchor = new THREE.Vector3();
    this._currentFov = 45;

    // Position immediately at start
    this.update(0.016, 0);
  }

  setTargetProgress(t) {
    this.targetT = THREE.MathUtils.clamp(t, 0, 1);
  }

  nudgeProgress(deltaT) {
    this.autoTour = false;
    this.targetT = THREE.MathUtils.clamp(this.targetT + deltaT, 0, 1);
  }

  goToZone(index) {
    const zone = ZONES[index];
    if (!zone) return;
    this.activeHotspot = null;
    this.targetT = zone.stopT;
  }

  focusHotspot(hotspot) {
    if (!hotspot) {
      this.activeHotspot = null;
      return;
    }
    this.autoTour = false;
    this.activeHotspot = hotspot;
    this._focusCam.set(...hotspot.focusCam);
    this._focusTarget.set(...hotspot.focusTarget);
  }

  setMouseNormalized(nx, ny) {
    this.mouseX = THREE.MathUtils.clamp(nx, -1, 1);
    this.mouseY = THREE.MathUtils.clamp(ny, -1, 1);
  }

  setAutoTour(enabled) {
    this.autoTour = Boolean(enabled);
    if (this.autoTour && this.targetT >= 0.995) {
      this.targetT = 0;
    }
  }

  getActiveZoneIndex() {
    for (let i = 0; i < ZONES.length; i++) {
      const [s, e] = ZONES[i].tRange;
      if (this.currentT >= s && (this.currentT < e || i === ZONES.length - 1)) {
        return i;
      }
    }
    return 0;
  }

  update(delta, elapsed) {
    const dt = Math.min(delta, 0.18);

    if (this.autoTour && !this.activeHotspot) {
      this.targetT += this.autoSpeed * dt;
      if (this.targetT >= 1.0) {
        this.targetT = 1.0;
        this.autoTour = false;
      }
    }

    // Frame-rate independent damped glide along architectural spline
    const damp = 1 - Math.exp(-dt * 4.2);
    this.currentT += (this.targetT - this.currentT) * damp;

    const mDamp = 1 - Math.exp(-dt * 5.0);
    this.smoothMouseX += (this.mouseX - this.smoothMouseX) * mDamp;
    this.smoothMouseY += (this.mouseY - this.smoothMouseY) * mDamp;

    this.positionCurve.getPointAt(this.currentT, this._splinePos);
    this.lookAtCurve.getPointAt(this.currentT, this._splineLook);

    // Subtle cinema Steadicam breathing & mouse parallax
    const breathX = Math.sin(elapsed * 0.42) * 0.035;
    const breathY = Math.cos(elapsed * 0.56) * 0.025;
    this._splinePos.x += this.smoothMouseX * 0.34 + breathX;
    this._splinePos.y += -this.smoothMouseY * 0.16 + breathY;
    this._splineLook.x += this.smoothMouseX * 0.55;
    this._splineLook.y += -this.smoothMouseY * 0.28;

    // Smooth blend into hotspot focus orbit view
    const targetBlend = this.activeHotspot ? 1 : 0;
    this.focusBlend += (targetBlend - this.focusBlend) * (1 - Math.exp(-dt * 4.6));

    if (this.focusBlend > 0.001) {
      const orbitPos = this._focusCam.clone();
      orbitPos.x += this.smoothMouseX * 0.48;
      orbitPos.y += -this.smoothMouseY * 0.22;
      this._finalPos.copy(this._splinePos).lerp(orbitPos, this.focusBlend);
      this._finalLook.copy(this._splineLook).lerp(this._focusTarget, this.focusBlend);
    } else {
      this._finalPos.copy(this._splinePos);
      this._finalLook.copy(this._splineLook);
    }

    this.camera.position.copy(this._finalPos);
    this.camera.lookAt(this._finalLook);

    // Subtle dynamic cinema FOV (wider in Atrium/Pavilion, intimate in Studio/AI Lab)
    const zoneIdx = this.getActiveZoneIndex();
    const targetFov =
      this.focusBlend > 0.2
        ? 39
        : this.currentT < 0.07
          ? 48
          : zoneIdx === 0 || zoneIdx === 5
            ? 45
            : zoneIdx === 2 || zoneIdx === 3
              ? 40
              : 43;
    if (Math.abs(targetFov - this._currentFov) > 0.02) {
      this._currentFov += (targetFov - this._currentFov) * (1 - Math.exp(-dt * 3.0));
      this.camera.fov = this._currentFov;
      this.camera.updateProjectionMatrix();
    }

    return this.currentT;
  }

  projectHotspots(hotspots, activeZoneId, width, height) {
    this.camera.getWorldDirection(this._camDir);
    const out = [];
    for (let i = 0; i < hotspots.length; i++) {
      const h = hotspots[i];
      if (h.zoneId !== activeZoneId && this.activeHotspot?.id !== h.id) continue;

      this._projVec.set(h.anchor[0], h.anchor[1], h.anchor[2]);
      this._toAnchor.subVectors(this._projVec, this.camera.position);
      const dist = this._toAnchor.length();
      if (dist > 68 || dist < 1.2) continue;
      if (this._toAnchor.normalize().dot(this._camDir) < 0.22) continue;

      this._projVec.project(this.camera);
      if (this._projVec.z < -1 || this._projVec.z > 1) continue;

      const x = (this._projVec.x * 0.5 + 0.5) * width;
      const y = (-this._projVec.y * 0.5 + 0.5) * height;
      if (x < 36 || x > width - 36 || y < 60 || y > height - 76) continue;

      out.push({
        id: h.id,
        label: h.label,
        category: h.category,
        x,
        y,
        dist,
        isFocused: this.activeHotspot?.id === h.id,
      });
    }
    return out;
  }
}
