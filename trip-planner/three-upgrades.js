import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/* ==========================================================================
   TripPlanner — Modular 3D Upgrade Pipeline (Three.js 0.187.0)
   1. Cached Procedural PBR Maps (Stone, Metal, Wood, Terrain, Skyline, Earth)
   2. PMREM Studio IBL Environment
   3. Custom GLSL Stylized Turquoise Water & Waterfall Shaders
   4. Selective Soft Bloom Post-Processing (Opaque + Transparent Alpha-Safe)
   ========================================================================== */

let cachedPbrTextures = null;

function makeDeterministicHash(seed) {
  let s = seed | 0;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) % 100000) / 100000;
  };
}

function makeNoiseCanvasTexture(size, drawFn, colorSpace = THREE.NoColorSpace, repeat = 1) {
  const cvs = document.createElement('canvas');
  cvs.width = size;
  cvs.height = size;
  const ctx = cvs.getContext('2d');
  drawFn(ctx, size, size);
  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = colorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (repeat !== 1) tex.repeat.set(repeat, repeat);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates shared procedural PBR surface maps (roughness, bump, skyscraper windows).
 */
export function getSharedPbrTextures() {
  if (cachedPbrTextures) return cachedPbrTextures;

  const stoneBump = makeNoiseCanvasTexture(256, (ctx, w, h) => {
    const rnd = makeDeterministicHash(42);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) {
      const v = Math.floor(90 + rnd() * 90);
      ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      ctx.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 8, 2 + rnd() * 6);
    }
    ctx.strokeStyle = 'rgba(40,40,40,0.22)';
    ctx.lineWidth = 1;
    for (let y = 16; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }, THREE.NoColorSpace, 2);

  const stoneRoughness = makeNoiseCanvasTexture(256, (ctx, w, h) => {
    const rnd = makeDeterministicHash(108);
    ctx.fillStyle = '#b8b8b8';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) {
      const v = Math.floor(140 + rnd() * 95);
      ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      ctx.fillRect(rnd() * w, rnd() * h, 3 + rnd() * 10, 3 + rnd() * 8);
    }
  }, THREE.NoColorSpace, 2);

  const metalRoughness = makeNoiseCanvasTexture(256, (ctx, w, h) => {
    const rnd = makeDeterministicHash(777);
    ctx.fillStyle = '#484848';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const v = Math.floor(42 + rnd() * 48);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, w, 1);
    }
  }, THREE.NoColorSpace, 2);

  const woodRoughness = makeNoiseCanvasTexture(256, (ctx, w, h) => {
    const rnd = makeDeterministicHash(314);
    ctx.fillStyle = '#b0b0b0';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      const v = Math.floor(135 + Math.sin(y * 0.14) * 35 + rnd() * 40);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, w, 2);
    }
  });

  const terrainBump = makeNoiseCanvasTexture(256, (ctx, w, h) => {
    const rnd = makeDeterministicHash(991);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2200; i++) {
      const v = Math.floor(70 + rnd() * 125);
      ctx.fillStyle = `rgba(${v},${v},${v},0.3)`;
      ctx.beginPath();
      ctx.arc(rnd() * w, rnd() * h, 1 + rnd() * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }, THREE.NoColorSpace, 4);

  const skylineWindowsEmissive = makeNoiseCanvasTexture(256, (ctx, w, h) => {
    const rnd = makeDeterministicHash(512);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);
    const cols = 10;
    const rows = 20;
    const cw = w / cols;
    const ch = h / rows;
    for (let r = 1; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        if (rnd() > 0.34) {
          ctx.fillStyle = rnd() > 0.72 ? '#fef08a' : rnd() > 0.4 ? '#38bdf8' : '#a5f3fc';
          ctx.fillRect(c * cw + 3, r * ch + 3, cw - 6, ch - 5);
        }
      }
    }
  }, THREE.SRGBColorSpace, 1);

  cachedPbrTextures = {
    stoneBump,
    stoneRoughness,
    metalRoughness,
    woodRoughness,
    terrainBump,
    skylineWindowsEmissive,
  };
  return cachedPbrTextures;
}

/**
 * Creates paired PBR textures (albedo, height bump, ocean/land roughness, HDR night lights)
 * for the interactive 3D Earth Globe aligned with SphereGeometry UVs.
 */
export function createEarthSurfaceMaps(destinations, continentPolygons) {
  const W = 2048;
  const H = 1024;

  const albedoCvs = document.createElement('canvas');
  albedoCvs.width = W;
  albedoCvs.height = H;
  const ctx = albedoCvs.getContext('2d');

  const bumpCvs = document.createElement('canvas');
  bumpCvs.width = 1024;
  bumpCvs.height = 512;
  const bCtx = bumpCvs.getContext('2d');

  const roughCvs = document.createElement('canvas');
  roughCvs.width = 1024;
  roughCvs.height = 512;
  const rCtx = roughCvs.getContext('2d');

  const nightCvs = document.createElement('canvas');
  nightCvs.width = 1024;
  nightCvs.height = 512;
  const nCtx = nightCvs.getContext('2d');

  // Deep ocean gradient (glossy ocean roughness ~ 0.18 -> #2e2e2e)
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, H);
  oceanGrad.addColorStop(0, '#071535');
  oceanGrad.addColorStop(0.5, '#061a3d');
  oceanGrad.addColorStop(1, '#071535');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, W, H);

  bCtx.fillStyle = '#181818';
  bCtx.fillRect(0, 0, 1024, 512);

  rCtx.fillStyle = '#363636'; // Glossy specular water (~0.21 roughness)
  rCtx.fillRect(0, 0, 1024, 512);

  nCtx.fillStyle = '#000000';
  nCtx.fillRect(0, 0, 1024, 512);

  // Subtle lat/lon navigation grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  for (let lon = -180; lon <= 180; lon += 15) {
    const x = ((lon + 180) / 360) * W;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * H;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Tech dot-matrix fill pattern
  const patternCanvas = document.createElement('canvas');
  patternCanvas.width = 10;
  patternCanvas.height = 10;
  const pCtx = patternCanvas.getContext('2d');
  pCtx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  pCtx.beginPath();
  pCtx.arc(5, 5, 1.15, 0, Math.PI * 2);
  pCtx.fill();
  const dotPattern = ctx.createPattern(patternCanvas, 'repeat');

  const toXY = ([lon, lat], w = W, h = H) => [((lon + 180) / 360) * w, ((90 - lat) / 180) * h];

  continentPolygons.forEach((poly, idx) => {
    // Albedo fill + glow rim
    ctx.save();
    ctx.beginPath();
    poly.forEach((pt, i) => {
      const [x, y] = toXY(pt, W, H);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();

    if (idx === 0) {
      const indGrad = ctx.createLinearGradient(0, H * 0.25, 0, H * 0.55);
      indGrad.addColorStop(0, '#1e3a8a');
      indGrad.addColorStop(1, '#0e7490');
      ctx.fillStyle = indGrad;
      ctx.shadowColor = 'rgba(56, 189, 248, 0.72)';
      ctx.shadowBlur = 18;
      ctx.fill();
      if (dotPattern) {
        ctx.fillStyle = dotPattern;
        ctx.fill();
      }
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    } else {
      ctx.fillStyle = '#122a54';
      ctx.fill();
      if (dotPattern) {
        ctx.fillStyle = dotPattern;
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.restore();

    // Bump heightmap (elevated continents) & matte continent roughness (~0.84 -> #d6d6d6)
    [bCtx, rCtx].forEach((tCtx, isRough) => {
      tCtx.save();
      tCtx.beginPath();
      poly.forEach((pt, i) => {
        const [x, y] = toXY(pt, 1024, 512);
        if (i === 0) tCtx.moveTo(x, y);
        else tCtx.lineTo(x, y);
      });
      tCtx.closePath();
      tCtx.fillStyle = isRough ? '#d6d6d6' : idx === 0 ? '#a8a8a8' : '#8e8e8e';
      tCtx.fill();
      tCtx.strokeStyle = isRough ? '#949494' : '#c8c8c8';
      tCtx.lineWidth = 2;
      tCtx.stroke();
      tCtx.restore();
    });
  });

  // Procedural topographic mountain grain on bump map & night-lights emissive clusters
  const rnd = makeDeterministicHash(2026);
  for (let i = 0; i < 600; i++) {
    const cx = rnd() * 1024;
    const cy = 64 + rnd() * 384;
    bCtx.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.08})`;
    bCtx.beginPath();
    bCtx.arc(cx, cy, 2 + rnd() * 7, 0, Math.PI * 2);
    bCtx.fill();
  }

  Object.values(destinations).forEach((d) => {
    const [x, y] = toXY([d.lon, d.lat], W, H);
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 12);
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.95)');
    glow.addColorStop(0.45, 'rgba(56, 189, 248, 0.45)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();

    // Emissive city light cluster for night glow + Bloom
    const [nx, ny] = toXY([d.lon, d.lat], 1024, 512);
    const nGlow = nCtx.createRadialGradient(nx, ny, 0, nx, ny, 9);
    nGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
    nGlow.addColorStop(0.45, 'rgba(56, 189, 248, 0.52)');
    nGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    nCtx.fillStyle = nGlow;
    nCtx.beginPath();
    nCtx.arc(nx, ny, 9, 0, Math.PI * 2);
    nCtx.fill();
  });

  const map = new THREE.CanvasTexture(albedoCvs);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCvs);
  bumpMap.colorSpace = THREE.NoColorSpace;

  const roughnessMap = new THREE.CanvasTexture(roughCvs);
  roughnessMap.colorSpace = THREE.NoColorSpace;

  const emissiveMap = new THREE.CanvasTexture(nightCvs);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;

  return { map, bumpMap, roughnessMap, emissiveMap };
}

/**
 * Generates and applies an IBL RoomEnvironment to a scene via PMREMGenerator.
 */
export function applyStudioPbrEnvironment(renderer, scene, intensity = 0.65) {
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = intensity;
    roomEnv.dispose();
    pmrem.dispose();
    return envRT;
  } catch {
    return null;
  }
}

/**
 * Creates a stylized turquoise GLSL Water ShaderMaterial with animated multi-octave
 * Gerstner/sine waves, Fresnel sky reflection, sun specular sparkles, and wave crest foam.
 */
export function createStylizedWaterMaterial(opts = {}) {
  const {
    deepColor = 0x0369a1,
    shallowColor = 0x22d3ee,
    foamColor = 0xe0f2fe,
    sunDir = new THREE.Vector3(0.6, 0.72, 0.35),
    opacity = 0.86,
    waveScale = 1.0,
    isOceanGlobeShell = false,
  } = opts;

  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: !isOceanGlobeShell,
    uniforms: {
      uTime: { value: 0 },
      uDeepColor: { value: new THREE.Color(deepColor) },
      uShallowColor: { value: new THREE.Color(shallowColor) },
      uFoamColor: { value: new THREE.Color(foamColor) },
      uSunDir: { value: sunDir.clone().normalize() },
      uOpacity: { value: opacity },
      uWaveScale: { value: waveScale },
      uFogColor: { value: new THREE.Color(0x071026) },
      uFogDensity: { value: isOceanGlobeShell ? 0.0 : 0.015 },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uWaveScale;
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying float vWaveCrest;

      void main() {
        vec3 pos = position;
        float t = uTime;
        float amp = 0.065 * uWaveScale;

        // Multi-directional stylized wave displacement (plane is XY before -90deg X rotation, so displace local Z)
        float w1 = sin(pos.x * 0.75 + t * 1.9) * cos(pos.y * 0.55 + t * 1.4);
        float w2 = sin((pos.x * 0.65 - pos.y * 0.85) * 1.45 - t * 2.5) * 0.45;
        float w3 = cos(pos.y * 2.1 + t * 3.1) * 0.22;
        float disp = (w1 + w2 + w3) * amp;
        pos.z += disp;
        vWaveCrest = clamp((w1 + w2 + 0.5) * 0.55, 0.0, 1.0);

        // Analytical surface partial derivatives in local space
        float dx = (0.75 * cos(pos.x * 0.75 + t * 1.9) * cos(pos.y * 0.55 + t * 1.4)
                   + 0.65 * 1.45 * 0.45 * cos((pos.x * 0.65 - pos.y * 0.85) * 1.45 - t * 2.5)) * amp;
        float dy = (-0.55 * sin(pos.x * 0.75 + t * 1.9) * sin(pos.y * 0.55 + t * 1.4)
                   - 0.85 * 1.45 * 0.45 * cos((pos.x * 0.65 - pos.y * 0.85) * 1.45 - t * 2.5)
                   - 2.1 * 0.22 * sin(pos.y * 2.1 + t * 3.1)) * amp;
        vec3 localN = normalize(vec3(-dx, -dy, 1.0));

        vec4 worldPos = modelMatrix * vec4(pos, 1.0);
        vWorldPos = worldPos.xyz;
        vNormal = normalize(mat3(modelMatrix) * localN);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform vec3 uFoamColor;
      uniform vec3 uSunDir;
      uniform float uOpacity;
      uniform vec3 uFogColor;
      uniform float uFogDensity;

      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying float vWaveCrest;

      void main() {
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);
        vec3 N = normalize(vNormal);

        // High-frequency animated surface shimmer normal
        float rippleA = sin(vWorldPos.x * 3.4 + uTime * 2.6) * cos(vWorldPos.z * 3.1 - uTime * 2.2);
        float rippleB = cos(vWorldPos.x * 5.2 - vWorldPos.z * 4.6 + uTime * 3.3);
        N = normalize(N + vec3(rippleA * 0.08, 0.0, rippleB * 0.08));

        // Base stylized turquoise gradient
        vec3 waterCol = mix(uDeepColor, uShallowColor, clamp(vWaveCrest * 0.85 + rippleA * 0.15, 0.0, 1.0));

        // Fresnel sky reflection
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        vec3 skyReflect = vec3(0.45, 0.85, 0.98);
        waterCol = mix(waterCol, skyReflect, clamp(fresnel * 0.65, 0.0, 0.72));

        // Caustic shimmer bands + crest foam
        float caustic = pow(max(0.0, sin(vWorldPos.x * 2.2 + vWorldPos.z * 1.9 + uTime * 2.2) * cos(vWorldPos.z * 2.6 - uTime * 1.7)), 4.0);
        waterCol += uShallowColor * caustic * 0.28;

        float foamMask = smoothstep(0.76, 0.98, vWaveCrest + rippleA * 0.12);
        waterCol = mix(waterCol, uFoamColor, foamMask * 0.45);

        // Sun specular glitter highlight
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 84.0);
        waterCol += vec3(1.0, 0.97, 0.88) * spec * 1.15;

        // Exponential depth fog match
        float dist = length(cameraPosition - vWorldPos);
        float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * dist * dist);
        waterCol = mix(waterCol, uFogColor, clamp(fogFactor, 0.0, 0.85));

        float outAlpha = clamp(uOpacity + fresnel * 0.12 + spec * 0.25, 0.0, 0.97);
        gl_FragColor = vec4(waterCol, outAlpha);
      }
    `,
  });
}

/**
 * Creates a cascading animated GLSL waterfall curtain ShaderMaterial.
 */
export function createWaterfallCurtainMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        float flow1 = sin(vUv.x * 22.0 + sin(vUv.y * 8.0 + uTime * 5.0)) * 0.5 + 0.5;
        float streak = fract(vUv.y * 3.5 + uTime * 1.85 + flow1 * 0.25);
        float foamBand = smoothstep(0.25, 0.85, sin(vUv.y * 16.0 + uTime * 9.0) * 0.5 + 0.5);
        vec3 base = mix(vec3(0.08, 0.72, 0.92), vec3(0.88, 0.97, 1.0), smoothstep(0.35, 0.95, flow1 * 0.65 + (1.0 - streak) * 0.45));
        float splashBoost = smoothstep(0.24, 0.0, vUv.y);
        vec3 col = mix(base, vec3(1.18, 1.24, 1.32), clamp(foamBand * 0.4 + splashBoost * 0.85, 0.0, 1.0));
        float edgeFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
        gl_FragColor = vec4(col, clamp((0.68 + splashBoost * 0.3) * edgeFade, 0.0, 0.94));
      }
    `,
  });
}

/**
 * Builds an EffectComposer + Selective UnrealBloomPass pipeline.
 * When transparentBackground=true, preserves exact RGBA background transparency outside meshes and bloom halos.
 */
export function createSelectiveBloomPipeline(renderer, scene, camera, options = {}) {
  const {
    strength = 0.42,
    radius = 0.44,
    threshold = 1.12,
    transparentBackground = false,
  } = options;

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const size = new THREE.Vector2();
  renderer.getSize(size);
  const w = Math.max(2, Math.floor(size.x));
  const h = Math.max(2, Math.floor(size.y));

  if (!transparentBackground) {
    const rt = new THREE.WebGLRenderTarget(w, h, {
      type: THREE.HalfFloatType,
      samples: 2,
    });
    const composer = new EffectComposer(renderer, rt);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), strength, radius, threshold);
    const outputPass = new OutputPass();

    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);

    return {
      composer,
      bloomPass,
      setSize(nw, nh) {
        const cw = Math.max(2, Math.floor(nw));
        const ch = Math.max(2, Math.floor(nh));
        composer.setSize(cw, ch);
        bloomPass.setSize(cw, ch);
      },
      render() {
        composer.render();
      },
    };
  }

  // Transparent-alpha-preserving Bloom pipeline (Hero 3D Earth Globe over CSS Cosmic Gradient)
  const dpr = renderer.getPixelRatio();
  const rw = Math.max(2, Math.floor(w * dpr));
  const rh = Math.max(2, Math.floor(h * dpr));
  const rawRT = new THREE.WebGLRenderTarget(rw, rh, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
  });
  const composerRT = new THREE.WebGLRenderTarget(rw, rh, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
  });

  const composer = new EffectComposer(renderer, composerRT);
  const rawCopyPass = new ShaderPass({
    uniforms: {
      tDiffuse: { value: rawRT.texture },
      tRaw: { value: rawRT.texture },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tRaw;
      varying vec2 vUv;
      void main() {
        gl_FragColor = texture2D(tRaw, vUv);
      }
    `,
  });

  rawCopyPass.clear = true;
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), strength, radius, threshold);

  const alphaPreservePass = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      tRaw: { value: rawRT.texture },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform sampler2D tRaw;
      varying vec2 vUv;
      void main() {
        vec4 baseTex = texture2D(tRaw, vUv);
        vec4 bloomed = texture2D(tDiffuse, vUv);
        float rawPeak = max(max(baseTex.r, baseTex.g), baseTex.b);
        float bloomPeak = max(max(bloomed.r, bloomed.g), bloomed.b);
        float deltaGlow = max(0.0, bloomPeak - rawPeak);
        float haloAlpha = smoothstep(0.02, 0.28, deltaGlow) * 0.88;
        float outAlpha = clamp(max(baseTex.a, haloAlpha), 0.0, 1.0);
        gl_FragColor = vec4(bloomed.rgb, outAlpha);
      }
    `,
  });
  alphaPreservePass.clear = true;
  alphaPreservePass.material.transparent = false;

  const outputPass = new OutputPass();

  composer.addPass(rawCopyPass);
  composer.addPass(bloomPass);
  composer.addPass(alphaPreservePass);
  composer.addPass(outputPass);

  return {
    composer,
    bloomPass,
    setSize(nw, nh) {
      const cw = Math.max(2, Math.floor(nw));
      const ch = Math.max(2, Math.floor(nh));
      const curDpr = renderer.getPixelRatio();
      rawRT.setSize(Math.max(2, Math.floor(cw * curDpr)), Math.max(2, Math.floor(ch * curDpr)));
      rawCopyPass.uniforms.tRaw.value = rawRT.texture;
      alphaPreservePass.uniforms.tRaw.value = rawRT.texture;
      composer.setSize(cw, ch);
      bloomPass.setSize(cw, ch);
    },
    render() {
      rawCopyPass.uniforms.tRaw.value = rawRT.texture;
      alphaPreservePass.uniforms.tRaw.value = rawRT.texture;
      const prevTarget = renderer.getRenderTarget();
      const prevAlpha = renderer.getClearAlpha();
      renderer.setClearColor(0x000000, 0);
      renderer.setRenderTarget(rawRT);
      renderer.clear(true, true, true);
      renderer.render(scene, camera);
      renderer.setRenderTarget(prevTarget);
      renderer.setClearAlpha(prevAlpha);
      composer.render();
    },
  };
}

/**
 * Contextual GPU particle system supporting alpine snow, waterfall mist spray,
 * temple/desert embers, serene coastal fireflies, and city twilight bokeh.
 */
export function createContextualAtmosphereSystem(scene, glowSpriteTex, count = 220) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 2);

  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 32;
    pos[i * 3 + 1] = Math.random() * 14 + 0.5;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 32;
    col[i * 3] = 1;
    col[i * 3 + 1] = 1;
    col[i * 3 + 2] = 1;
    seeds[i * 2] = Math.random() * Math.PI * 2;
    seeds[i * 2 + 1] = 0.65 + Math.random() * 0.7;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.28,
    map: glowSpriteTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  let mode = 'alpine';
  const cTmp = new THREE.Color();

  function setMode(landmarkType) {
    mode = landmarkType || 'plain';
    const cArr = geo.attributes.color.array;
    const pArr = geo.attributes.position.array;

    const paletteByMode = {
      alpine: [0xf8fafc, 0xbae6fd, 0xe0f2fe],
      hilltown: [0xe0f2fe, 0xa7f3d0, 0xf8fafc],
      waterfall: [0xe0f2fe, 0x67e8f9, 0xf8fafc],
      temple: [0xfbbf24, 0xf97316, 0xfef08a],
      desert: [0xfb923c, 0xfbbf24, 0xfef08a],
      palace: [0xfde047, 0xf4a261, 0xfbbf24],
      coastal: [0x22d3ee, 0xfef08a, 0x38bdf8],
      lake: [0x34d399, 0xfef08a, 0x22d3ee],
      riverfront: [0x38bdf8, 0xfbbf24, 0x818cf8],
      jungle: [0xa3e635, 0xfef08a, 0x34d399],
      skyline: [0x38bdf8, 0xa855f7, 0x22d3ee],
      eiffel: [0xfef08a, 0xf472b6, 0x38bdf8],
      london: [0x38bdf8, 0xfef08a, 0x818cf8],
      monument: [0xfef3c7, 0x38bdf8, 0xfbbf24],
      plain: [0xa7f3d0, 0xfef08a, 0x38bdf8],
    };
    const pal = paletteByMode[mode] || paletteByMode.plain;

    for (let i = 0; i < count; i++) {
      cTmp.setHex(pal[i % pal.length]);
      const boost = mode === 'temple' || mode === 'desert' || mode === 'waterfall' ? 1.25 : 1.0;
      cArr[i * 3] = cTmp.r * boost;
      cArr[i * 3 + 1] = cTmp.g * boost;
      cArr[i * 3 + 2] = cTmp.b * boost;

      if (mode === 'waterfall') {
        pArr[i * 3] = (Math.random() - 0.5) * 9.5;
        pArr[i * 3 + 1] = Math.random() * 5.2 + 0.3;
        pArr[i * 3 + 2] = (Math.random() - 0.5) * 5.5 + 0.8;
      }
    }
    geo.attributes.color.needsUpdate = true;
    geo.attributes.position.needsUpdate = true;
    mat.size = mode === 'waterfall' ? 0.36 : mode === 'temple' || mode === 'desert' ? 0.26 : 0.24;
  }

  function update(dt, t) {
    if (!points.visible) return;
    const pArr = geo.attributes.position.array;
    const step = Math.min(0.05, dt || 0.016);

    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const ph = seeds[i * 2];
      const sp = seeds[i * 2 + 1];

      if (mode === 'alpine' || mode === 'hilltown') {
        pArr[ix + 1] -= step * 2.1 * sp;
        pArr[ix] += Math.sin(t * 1.4 + ph) * step * 0.65;
        if (pArr[ix + 1] < 0.4) pArr[ix + 1] = 14.5;
      } else if (mode === 'waterfall') {
        pArr[ix + 1] += step * 2.8 * sp;
        pArr[ix] += Math.sin(t * 2.3 + ph) * step * 1.4;
        pArr[ix + 2] += Math.cos(t * 1.9 + ph) * step * 1.1;
        if (pArr[ix + 1] > 5.8) {
          pArr[ix] = (Math.random() - 0.5) * 6.5;
          pArr[ix + 1] = 0.3 + Math.random() * 0.6;
          pArr[ix + 2] = (Math.random() - 0.5) * 3.8 + 0.6;
        }
      } else if (mode === 'temple' || mode === 'desert' || mode === 'palace') {
        pArr[ix + 1] += step * 1.15 * sp;
        pArr[ix] += Math.sin(t * 1.8 + ph) * step * 0.55;
        pArr[ix + 2] += Math.cos(t * 1.5 + ph) * step * 0.55;
        if (pArr[ix + 1] > 11.5) pArr[ix + 1] = 0.8;
      } else {
        // Gentle floating fireflies / twilight bokeh
        pArr[ix + 1] += Math.sin(t * 1.4 + ph) * step * 0.35;
        pArr[ix] += Math.cos(t * 0.9 + ph) * step * 0.45;
      }
    }
    geo.attributes.position.needsUpdate = true;
  }

  return { points, setMode, update };
}

/**
 * Lightweight ring-buffer particle wake / contrail emitter trailing behind 3D vehicles.
 */
export function createVehicleWakeParticles(parentObj, glowSpriteTex, maxCount = 52) {
  const pos = new Float32Array(maxCount * 3);
  const col = new Float32Array(maxCount * 3);
  const life = new Float32Array(maxCount);

  for (let i = 0; i < maxCount; i++) {
    pos[i * 3 + 1] = -999;
    life[i] = 0;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.32,
    map: glowSpriteTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  parentObj.add(points);

  let cursor = 0;
  let emitAcc = 0;
  const cTmp = new THREE.Color();

  function update(dt, worldOrLocalPos, mode = 'flight', visible = true) {
    points.visible = visible;
    if (!visible || !worldOrLocalPos) return;

    const pArr = geo.attributes.position.array;
    const cArr = geo.attributes.color.array;
    const step = Math.min(0.05, dt || 0.016);

    emitAcc += step;
    if (emitAcc >= 0.035) {
      emitAcc = 0;
      const idx = cursor;
      cursor = (cursor + 1) % maxCount;
      life[idx] = 1.0;
      pArr[idx * 3] = worldOrLocalPos.x + (Math.random() - 0.5) * 0.14;
      pArr[idx * 3 + 1] = worldOrLocalPos.y + (Math.random() - 0.5) * 0.1;
      pArr[idx * 3 + 2] = worldOrLocalPos.z + (Math.random() - 0.5) * 0.14;
    }

    const baseHex = mode === 'bus' ? 0x34d399 : mode === 'train' ? 0x818cf8 : mode === 'car' ? 0xfbbf24 : 0x38bdf8;
    cTmp.setHex(baseHex);

    for (let i = 0; i < maxCount; i++) {
      if (life[i] > 0) {
        life[i] = Math.max(0, life[i] - step * 1.15);
        pArr[i * 3 + 1] += step * 0.18;
        const lum = life[i] * 1.3;
        cArr[i * 3] = cTmp.r * lum;
        cArr[i * 3 + 1] = cTmp.g * lum;
        cArr[i * 3 + 2] = cTmp.b * lum;
      } else {
        cArr[i * 3] = 0;
        cArr[i * 3 + 1] = 0;
        cArr[i * 3 + 2] = 0;
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
  }

  return { points, update };
}

