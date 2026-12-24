import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { TransportMode } from '../types';

interface Props {
  activeMode: TransportMode | null;
  theme: 'dark' | 'light';
}

function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function buildAirplane(): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    metalness: 0.5,
    roughness: 0.25,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.9,
  });

  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.032, 0.36, 12), bodyMat);
  fuselage.rotation.x = Math.PI / 2;
  group.add(fuselage);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.1, 12), bodyMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.z = 0.23;
  group.add(nose);

  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.012, 0.11), accentMat);
  wing.position.z = 0.02;
  group.add(wing);

  const tailWing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.01, 0.06), accentMat);
  tailWing.position.z = -0.15;
  group.add(tailWing);

  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.09, 0.07), accentMat);
  tailFin.position.set(0, 0.05, -0.14);
  group.add(tailFin);

  return group;
}

function buildBulletTrain(): THREE.Group {
  const group = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({
    color: 0xeef2ff,
    emissive: 0x6366f1,
    emissiveIntensity: 0.35,
    metalness: 0.4,
    roughness: 0.2,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0x818cf8,
    emissive: 0x818cf8,
    emissiveIntensity: 0.95,
  });

  for (let i = -1; i <= 1; i++) {
    const car = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.065, 0.16), shellMat);
    car.position.z = i * 0.18;
    group.add(car);

    const windowStripe = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.018, 0.13), stripeMat);
    windowStripe.position.set(0, 0.01, i * 0.18);
    group.add(windowStripe);
  }

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.11, 10), stripeMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.z = 0.31;
  group.add(nose);

  return group;
}

function buildCoachBus(): THREE.Group {
  const group = new THREE.Group();
  const busMat = new THREE.MeshStandardMaterial({
    color: 0xd1fae5,
    emissive: 0x10b981,
    emissiveIntensity: 0.4,
    metalness: 0.3,
    roughness: 0.3,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 0.95,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.26), busMat);
  group.add(body);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.042, 0.22), glassMat);
  windshield.position.y = 0.015;
  group.add(windshield);

  return group;
}

export function HeroTravelGlobe3D({ activeMode, theme }: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef(activeMode);
  modeRef.current = activeMode;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const width = container.clientWidth || 540;
    const height = container.clientHeight || 420;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0.4, 1.45, 4.75);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.55;

    // Lighting
    scene.add(new THREE.AmbientLight(0x94a3b8, 1.1));
    const keyLight = new THREE.DirectionalLight(0x38bdf8, 2.2);
    keyLight.position.set(4, 5, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa855f7, 1.4);
    rimLight.position.set(-4, -3, -2);
    scene.add(rimLight);

    // Starfield
    const starPositions = new Float32Array(360 * 3);
    for (let i = 0; i < 360; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 22;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 20 - 3;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0x7dd3fc, size: 0.04, transparent: true, opacity: 0.65 })
    );
    scene.add(stars);

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const R = 1.38;
    // Inner dark sapphire sphere
    const coreMesh = new THREE.Mesh(
      new THREE.SphereGeometry(R * 0.985, 48, 48),
      new THREE.MeshStandardMaterial({
        color: 0x09132b,
        emissive: 0x0c1e4a,
        emissiveIntensity: 0.45,
        roughness: 0.65,
        metalness: 0.25,
      })
    );
    globeGroup.add(coreMesh);

    // Wireframe geodesic shell
    const wireMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(R, 3),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.16,
      })
    );
    globeGroup.add(wireMesh);

    // Outer orbital halo ring
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(R * 1.44, 0.008, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.25 })
    );
    haloRing.rotation.x = Math.PI / 2.4;
    haloRing.rotation.y = 0.25;
    globeGroup.add(haloRing);

    // Hub City Beacons (aligned around India & global view)
    const hubs = [
      { lat: 28.6, lon: 77.2 }, // Delhi
      { lat: 19.07, lon: 72.87 }, // Mumbai
      { lat: 12.97, lon: 77.59 }, // Bengaluru
      { lat: 26.9, lon: 75.78 }, // Jaipur
      { lat: 15.49, lon: 73.82 }, // Goa
      { lat: 17.38, lon: 78.48 }, // Hyderabad
      { lat: 13.08, lon: 80.27 }, // Chennai
      { lat: 51.5, lon: -0.12 }, // London
      { lat: 25.2, lon: 55.27 }, // Dubai
      { lat: 1.35, lon: 103.8 }, // Singapore
    ];

    // Rotate globe slightly so India / Eurasia faces camera nicely
    globeGroup.rotation.y = -2.45;
    globeGroup.rotation.x = 0.28;

    const beaconMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const hubVectors = hubs.map((h) => {
      const pos = latLonToVec3(h.lat, h.lon, R * 1.01);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), beaconMat);
      dot.position.copy(pos);
      globeGroup.add(dot);
      return pos;
    });

    // Parabolic Route Arcs
    const arcPairs = [
      [0, 1],
      [0, 2],
      [1, 4],
      [2, 5],
      [0, 8],
      [8, 7],
      [2, 9],
    ];
    arcPairs.forEach(([a, b], idx) => {
      const start = hubVectors[a];
      const end = hubVectors[b];
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(R * (1.24 + (idx % 2) * 0.1));
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 36, 0.008, 6, false),
        new THREE.MeshBasicMaterial({
          color: idx % 3 === 0 ? 0x38bdf8 : idx % 3 === 1 ? 0x818cf8 : 0x34d399,
          transparent: true,
          opacity: 0.55,
        })
      );
      globeGroup.add(tube);
    });

    // 3 Orbiting Vehicles along tilted orbital curves
    const planeCurve = new THREE.CatmullRomCurve3(
      Array.from({ length: 32 }, (_, i) => {
        const a = (i / 32) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * 2.08, Math.sin(a * 2) * 0.35 + 0.25, Math.sin(a) * 2.08);
      }),
      true
    );
    const trainCurve = new THREE.CatmullRomCurve3(
      Array.from({ length: 32 }, (_, i) => {
        const a = (i / 32) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * 1.78, Math.sin(a) * 0.45 - 0.15, Math.sin(a) * 1.78);
      }),
      true
    );
    const busCurve = new THREE.CatmullRomCurve3(
      Array.from({ length: 32 }, (_, i) => {
        const a = (i / 32) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * 1.56, Math.cos(a) * 0.38 - 0.35, Math.sin(a) * 1.56);
      }),
      true
    );

    const planeRingMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.3 });
    const trainRingMat = new THREE.MeshBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.3 });
    const busRingMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.3 });

    scene.add(new THREE.Mesh(new THREE.TubeGeometry(planeCurve, 72, 0.009, 6, true), planeRingMat));
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(trainCurve, 72, 0.009, 6, true), trainRingMat));
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(busCurve, 72, 0.009, 6, true), busRingMat));

    const airplane = buildAirplane();
    const train = buildBulletTrain();
    const bus = buildCoachBus();
    scene.add(airplane, train, bus);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      const m = modeRef.current;
      planeRingMat.opacity = m === null || m === 'flight' ? 0.55 : 0.12;
      trainRingMat.opacity = m === null || m === 'train' ? 0.55 : 0.12;
      busRingMat.opacity = m === null || m === 'bus' ? 0.55 : 0.12;

      const planeScale = m === 'flight' ? 1.45 : m === null ? 1.1 : 0.78;
      const trainScale = m === 'train' ? 1.45 : m === null ? 1.1 : 0.78;
      const busScale = m === 'bus' ? 1.45 : m === null ? 1.1 : 0.78;

      airplane.scale.setScalar(planeScale);
      train.scale.setScalar(trainScale);
      bus.scale.setScalar(busScale);

      const pT = (t * 0.08) % 1;
      const pPos = planeCurve.getPointAt(pT);
      const pNext = planeCurve.getPointAt((pT + 0.01) % 1);
      airplane.position.copy(pPos);
      airplane.lookAt(pNext);

      const trT = (t * 0.065 + 0.33) % 1;
      const trPos = trainCurve.getPointAt(trT);
      const trNext = trainCurve.getPointAt((trT + 0.01) % 1);
      train.position.copy(trPos);
      train.lookAt(trNext);

      const bT = (t * 0.055 + 0.66) % 1;
      const bPos = busCurve.getPointAt(bT);
      const bNext = busCurve.getPointAt((bT + 0.01) % 1);
      bus.position.copy(bPos);
      bus.lookAt(bNext);

      globeGroup.rotation.y += 0.0012;
      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      className={`relative w-full h-[330px] sm:h-[400px] lg:h-[430px] rounded-3xl overflow-hidden border transition-colors ${
        theme === 'dark'
          ? 'border-cyan-500/20 bg-gradient-to-b from-[#070f26]/85 to-[#050814]/95'
          : 'border-sky-200 bg-gradient-to-b from-[#0b1b3a] to-[#081228] shadow-xl shadow-sky-900/15'
      }`}
    >
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300/85">
        <span className="px-2.5 py-1 rounded-full bg-slate-950/75 border border-white/10 backdrop-blur-md">
          Drag to orbit 3D Network Hub
        </span>
        <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-950/75 border border-white/10 backdrop-blur-md">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-sky-400" /> Flight</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-400" /> Train</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Bus</span>
        </div>
      </div>
    </div>
  );
}
