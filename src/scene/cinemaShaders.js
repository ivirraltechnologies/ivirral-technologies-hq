export const CINEMA_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const CINEMA_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D uTexA;
  uniform sampler2D uDepthA;
  uniform sampler2D uTexB;
  uniform sampler2D uDepthB;

  uniform float uBlend;
  uniform float uHasB;
  uniform float uZoomA;
  uniform float uZoomB;
  uniform vec2 uPanA;
  uniform vec2 uPanB;
  uniform vec2 uVpA;
  uniform vec2 uVpB;
  uniform vec2 uMouse;
  uniform vec2 uBreath;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform float uImgAspect;
  uniform float uLightMode;      // 0 = daylight, 1 = golden, 2 = midnight
  uniform vec2 uLightDirA;       // bottom-up UV space
  uniform vec2 uLightDirB;
  uniform float uTransitionDir;  // +1 forward, -1 backward

  varying vec2 vUv;

  vec2 getCoverUv(vec2 screenUv, float viewAspect, float imgAspect) {
    vec2 s = vec2(1.0);
    if (viewAspect > imgAspect) {
      s.y = imgAspect / viewAspect;
    } else {
      s.x = viewAspect / imgAspect;
    }
    return (screenUv - 0.5) * s + 0.5;
  }

  vec2 computeBaseUv(vec2 screenUv, float viewAspect, float zoom, vec2 pan) {
    vec2 cov = getCoverUv(screenUv, viewAspect, uImgAspect);
    return (cov - 0.5) / max(1.0, zoom) + pan;
  }

  // 3-tap iterative parallax mapping for liquid-smooth 3D architectural depth
  vec2 parallaxUv(sampler2D depthTex, vec2 baseUv, vec2 shift) {
    vec2 uv = clamp(baseUv, vec2(0.002), vec2(0.998));
    float d0 = texture2D(depthTex, uv).r;
    uv = clamp(baseUv - shift * (d0 - 0.35), vec2(0.002), vec2(0.998));
    float d1 = texture2D(depthTex, uv).r;
    uv = clamp(baseUv - shift * (d1 - 0.35), vec2(0.002), vec2(0.998));
    float d2 = texture2D(depthTex, uv).r;
    return clamp(baseUv - shift * (mix(d1, d2, 0.5) - 0.35), vec2(0.002), vec2(0.998));
  }

  vec3 sampleWithMicroBlur(sampler2D tex, vec2 uv, vec2 vp, float blurAmt) {
    if (blurAmt < 0.0005) {
      return texture2D(tex, uv).rgb;
    }
    vec2 dir = (uv - vp) * blurAmt;
    vec3 c = texture2D(tex, clamp(uv, vec2(0.002), vec2(0.998))).rgb * 0.52;
    c += texture2D(tex, clamp(uv + dir, vec2(0.002), vec2(0.998))).rgb * 0.24;
    c += texture2D(tex, clamp(uv - dir, vec2(0.002), vec2(0.998))).rgb * 0.24;
    return c;
  }

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  vec3 applyLightingGrade(vec3 col, vec2 screenUv, vec2 lightDir) {
    float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
    float distLight = length((screenUv - lightDir) * vec2(1.0, 0.85));

    if (uLightMode < 0.5) {
      // Daylight: pure editorial architectural photography clarity
      col = mix(col, pow(max(col, vec3(0.0)), vec3(0.985)) * 1.02, 0.4);
      float softSun = exp(-distLight * 2.1) * 0.055;
      col += vec3(1.0, 0.96, 0.90) * softSun;
    } else if (uLightMode < 1.5) {
      // Golden Hour: warm amber directional sunlight & gentle filmic lift
      vec3 warmTint = vec3(1.09, 0.985, 0.845);
      col = col * warmTint;
      col = mix(col, col + vec3(0.055, 0.024, -0.015) * (1.0 - luma * 0.4), 0.72);
      float sunWash = exp(-distLight * 1.55) * 0.18;
      // Subtle diagonal architectural light shaft
      float shaft = smoothstep(0.55, 0.0, abs((screenUv.x - lightDir.x) * 0.8 + (screenUv.y - lightDir.y) * 0.55));
      col += vec3(1.0, 0.74, 0.42) * (sunWash + shaft * 0.045);
    } else {
      // Evening Studio: refined dusk slate shadows while protecting warm interiors & UI screens
      vec3 coolShadow = col * vec3(0.52, 0.62, 0.82);
      vec3 warmHighlight = col * vec3(1.06, 0.95, 0.86);
      float mask = smoothstep(0.32, 0.76, luma);
      col = mix(coolShadow, warmHighlight, mask);
      col *= 0.84;
      float windowGlow = exp(-distLight * 2.4) * 0.09;
      col += vec3(0.32, 0.48, 0.76) * windowGlow * (1.0 - mask * 0.6);
    }

    return col;
  }

  void main() {
    float viewAspect = uResolution.x / max(1.0, uResolution.y);
    // Smooth cubic ease for cinematic architectural doorway transition
    float t = clamp(uBlend, 0.0, 1.0);
    float ease = t * t * (3.0 - 2.0 * t);

    // Subtle parallax vector (in image UV space, calibrated to stay inside zoom margin)
    vec2 parallaxShift = (vec2(uMouse.x, -uMouse.y) * 0.018) + uBreath;

    // Room A pushes gently forward toward vanishing point during transition
    float transPushA = ease * 0.11 * uTransitionDir;
    vec2 panA = mix(uPanA, uVpA, ease * 0.22);
    vec2 baseUvA = computeBaseUv(vUv, viewAspect, uZoomA + transPushA, panA);
    vec2 uvA = parallaxUv(uDepthA, baseUvA, parallaxShift);
    float blurA = sin(ease * 3.14159265) * 0.022;
    vec3 colA = sampleWithMicroBlur(uTexA, uvA, uVpA, blurA);

    vec3 color = colA;
    vec2 lightDir = uLightDirA;

    if (uHasB > 0.5 && ease > 0.001) {
      float transPullB = (1.0 - ease) * 0.075 * (-uTransitionDir);
      vec2 panB = mix(uVpB, uPanB, 0.78 + ease * 0.22);
      vec2 baseUvB = computeBaseUv(vUv, viewAspect, max(1.04, uZoomB + transPullB), panB);
      vec2 uvB = parallaxUv(uDepthB, baseUvB, parallaxShift);
      float blurB = sin(ease * 3.14159265) * 0.018;
      vec3 colB = sampleWithMicroBlur(uTexB, uvB, uVpB, blurB);
      color = mix(colA, colB, ease);
      lightDir = mix(uLightDirA, uLightDirB, ease);

      // Delicate warm doorway aperture glow bridging connected spaces
      float portalGlow = sin(ease * 3.14159265) * 0.11;
      vec3 glowCol = uLightMode > 1.5 ? vec3(0.45, 0.62, 0.85) : vec3(1.0, 0.93, 0.82);
      color += glowCol * portalGlow;
    }

    // Apply live lighting mood grade
    color = applyLightingGrade(color, vUv, lightDir);

    // Subtle optical lens vignette for museum-grade framing
    vec2 c = vUv - 0.5;
    float vig = smoothstep(0.92, 0.34, length(c));
    float vigAmt = uLightMode > 1.5 ? 0.26 : uLightMode > 0.5 ? 0.19 : 0.13;
    color *= mix(1.0 - vigAmt, 1.0, vig);

    // Delicate organic 35mm film grain (prevents sky banding)
    float grain = (hash12(vUv * uResolution + fract(uTime * 11.7)) - 0.5) * 0.011;
    color += grain;

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`;
