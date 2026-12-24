import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { SeatItem, TransportMode } from '../types';

interface Props {
  mode: TransportMode;
  seats: SeatItem[];
  selectedSeats: string[];
  onToggleSeat: (label: string) => void;
}

type CameraPreset = 'iso' | 'top' | 'front';

export function SeatMap3D({ mode, seats, selectedSeats, onToggleSeat }: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [hoveredSeat, setHoveredSeat] = useState<SeatItem | null>(null);
  const [deckFilter, setDeckFilter] = useState<'all' | 'lower' | 'upper'>('all');
  const [preset, setPreset] = useState<CameraPreset>('iso');

  const selectedRef = useRef(selectedSeats);
  selectedRef.current = selectedSeats;
  const onToggleRef = useRef(onToggleSeat);
  onToggleRef.current = onToggleSeat;
  const deckFilterRef = useRef(deckFilter);
  deckFilterRef.current = deckFilter;
  const presetRef = useRef(preset);
  presetRef.current = preset;

  const seatByLabel = useMemo(() => new Map(seats.map((s) => [s.label, s])), [seats]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060b19);

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(6.5, 5.8, 7.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 4;
    controls.maxDistance = 16;
    controls.maxPolarAngle = Math.PI / 2.05;

    // Lights
    scene.add(new THREE.AmbientLight(0xcbd5e1, 0.95));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(5, 10, 6);
    dirLight.castShadow = true;
    scene.add(dirLight);
    const accentLight = new THREE.PointLight(
      mode === 'flight' ? 0x38bdf8 : mode === 'train' ? 0x818cf8 : 0x10b981,
      2.2,
      22
    );
    accentLight.position.set(0, 3.8, 0);
    scene.add(accentLight);

    // Cabin / Coach Architecture
    const cabinLength = mode === 'train' ? 11.5 : mode === 'flight' ? 10.5 : 8.2;
    const cabinWidth = mode === 'flight' ? 5.2 : mode === 'train' ? 4.4 : 3.6;

    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(cabinWidth, 0.16, cabinLength),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75, metalness: 0.2 })
    );
    floor.position.y = -0.1;
    floor.receiveShadow = true;
    scene.add(floor);

    // Glowing Aisle Strip
    const aisleColor = mode === 'flight' ? 0x0ea5e9 : mode === 'train' ? 0x6366f1 : 0x10b981;
    const aisle = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.02, cabinLength - 0.8),
      new THREE.MeshStandardMaterial({
        color: aisleColor,
        emissive: aisleColor,
        emissiveIntensity: 0.65,
      })
    );
    aisle.position.y = 0.01;
    if (mode === 'bus') aisle.position.x = -0.32;
    scene.add(aisle);

    // Front cockpit / nose indicator
    const frontMarker = new THREE.Mesh(
      new THREE.ConeGeometry(cabinWidth * 0.36, 1.3, 16),
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        emissive: aisleColor,
        emissiveIntensity: 0.2,
        transparent: true,
        opacity: 0.7,
      })
    );
    frontMarker.rotation.x = -Math.PI / 2;
    frontMarker.position.set(0, 0.4, -cabinLength / 2 - 0.65);
    scene.add(frontMarker);

    // Side structural window ribs
    const ribMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      transparent: true,
      opacity: 0.42,
      roughness: 0.4,
    });
    for (let z = -cabinLength / 2 + 0.8; z <= cabinLength / 2 - 0.8; z += 1.5) {
      const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.6, 0.14), ribMat);
      leftPost.position.set(-cabinWidth / 2, 0.75, z);
      const rightPost = leftPost.clone();
      rightPost.position.x = cabinWidth / 2;
      scene.add(leftPost, rightPost);
    }

    // Build 3D interactive seats
    const seatMeshes: Array<{
      hitMesh: THREE.Mesh;
      cushionMat: THREE.MeshStandardMaterial;
      group: THREE.Group;
      seat: SeatItem;
      baseY: number;
    }> = [];

    const seatGeo =
      mode === 'bus'
        ? new THREE.BoxGeometry(0.66, 0.22, 0.92)
        : new THREE.BoxGeometry(0.54, 0.2, 0.52);
    const backGeo =
      mode === 'bus'
        ? new THREE.BoxGeometry(0.64, 0.32, 0.12)
        : new THREE.BoxGeometry(0.52, 0.58, 0.12);

    for (const seat of seats) {
      const group = new THREE.Group();

      let x = 0;
      let z = 0;
      let y = 0.22;

      if (mode === 'flight') {
        const colOffsets = [-1.9, -1.25, -0.62, 0.62, 1.25, 1.9];
        x = colOffsets[seat.col] ?? 0;
        z = (seat.row - 4.5) * 1.08;
      } else if (mode === 'train') {
        const colOffsets = [-1.45, -0.78, 0.78, 1.45];
        x = colOffsets[seat.col] ?? 0;
        z = (seat.row - 5) * 1.08;
      } else {
        // Bus 1 + 2 layout, lower & upper decks
        const colOffsets = [-1.15, 0.35, 1.15];
        x = colOffsets[seat.col] ?? 0;
        z = (seat.row - 3.5) * 1.22;
        y = seat.deck === 'upper' ? 1.55 : 0.24;
      }

      const cushionMat = new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: 0x0284c7,
        emissiveIntensity: 0.25,
        roughness: 0.35,
        metalness: 0.25,
      });

      const cushion = new THREE.Mesh(seatGeo, cushionMat);
      cushion.castShadow = true;
      cushion.userData = { seatLabel: seat.label };
      group.add(cushion);

      const backrest = new THREE.Mesh(backGeo, cushionMat);
      backrest.position.set(0, mode === 'bus' ? 0.2 : 0.34, mode === 'bus' ? 0.38 : 0.22);
      backrest.castShadow = true;
      backrest.userData = { seatLabel: seat.label };
      group.add(backrest);

      group.position.set(x, y, z);
      scene.add(group);
      seatMeshes.push({ hitMesh: cushion, cushionMat, group, seat, baseY: y });
    }

    // Raycaster for hover + click
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const targets = seatMeshes.filter((s) => s.group.visible).map((s) => s.hitMesh);
      const hits = raycaster.intersectObjects(targets, false);
      if (hits.length > 0) {
        const label = hits[0].object.userData.seatLabel as string;
        const found = seatByLabel.get(label) ?? null;
        setHoveredSeat(found);
        renderer.domElement.style.cursor = found?.status === 'booked' ? 'not-allowed' : 'pointer';
      } else {
        setHoveredSeat(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // User was orbiting, not clicking
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const targets = seatMeshes.filter((s) => s.group.visible).map((s) => s.hitMesh);
      const hits = raycaster.intersectObjects(targets, false);
      if (hits.length > 0) {
        const label = hits[0].object.userData.seatLabel as string;
        const info = seatByLabel.get(label);
        if (info && info.status === 'available') {
          onToggleRef.current(label);
        }
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    let lastPreset: CameraPreset = presetRef.current;
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);

      if (presetRef.current !== lastPreset) {
        lastPreset = presetRef.current;
        if (lastPreset === 'iso') camera.position.set(6.5, 5.8, 7.6);
        if (lastPreset === 'top') camera.position.set(0.01, 11.5, 0.2);
        if (lastPreset === 'front') camera.position.set(0, 3.2, -9.2);
        controls.target.set(0, mode === 'bus' ? 0.7 : 0.2, 0);
      }

      const selSet = new Set(selectedRef.current);
      const df = deckFilterRef.current;

      for (const item of seatMeshes) {
        if (mode === 'bus' && df !== 'all') {
          item.group.visible = item.seat.deck === df;
        } else {
          item.group.visible = true;
        }

        const isSelected = selSet.has(item.seat.label);
        if (item.seat.status === 'booked') {
          item.cushionMat.color.setHex(0x334155);
          item.cushionMat.emissive.setHex(0x0f172a);
          item.cushionMat.emissiveIntensity = 0.1;
          item.group.position.y = item.baseY;
        } else if (isSelected) {
          item.cushionMat.color.setHex(0x10b981);
          item.cushionMat.emissive.setHex(0x059669);
          item.cushionMat.emissiveIntensity = 0.75;
          item.group.position.y = item.baseY + 0.14;
        } else if (item.seat.tier === 'premium') {
          item.cushionMat.color.setHex(0xf59e0b);
          item.cushionMat.emissive.setHex(0xd97706);
          item.cushionMat.emissiveIntensity = 0.35;
          item.group.position.y = item.baseY;
        } else {
          item.cushionMat.color.setHex(0x38bdf8);
          item.cushionMat.emissive.setHex(0x0284c7);
          item.cushionMat.emissiveIntensity = 0.28;
          item.group.position.y = item.baseY;
        }
      }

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
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mode, seats, seatByLabel]);

  const visibleSeats = useMemo(
    () => (mode === 'bus' && deckFilter !== 'all' ? seats.filter((s) => s.deck === deckFilter) : seats),
    [mode, deckFilter, seats]
  );

  return (
    <div className="space-y-3">
      {/* 3D Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          {(['iso', 'top', 'front'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPreset(p)}
              className={`px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                preset === p
                  ? 'bg-cyan-500/20 border-cyan-500/60 text-cyan-700 dark:text-cyan-200 font-semibold'
                  : 'bg-white dark:bg-slate-900/70 border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-cyan-400'
              }`}
            >
              {p === 'iso' ? '3D Cabin' : p === 'top' ? 'Top Map' : 'Front View'}
            </button>
          ))}
        </div>

        {mode === 'bus' && (
          <div className="flex items-center gap-1.5">
            {(['all', 'lower', 'upper'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDeckFilter(d)}
                className={`px-2.5 py-1 rounded-lg border capitalize transition cursor-pointer ${
                  deckFilter === d
                    ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-700 dark:text-emerald-200 font-semibold'
                    : 'bg-white dark:bg-slate-900/70 border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-emerald-400'
                }`}
              >
                {d === 'all' ? 'Both Decks' : `${d} Deck`}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Three.js Canvas */}
      <div className="relative h-[340px] sm:h-[380px] rounded-2xl overflow-hidden border border-white/10 bg-[#060b19]">
        <div ref={mountRef} className="w-full h-full" />

        {/* Hover HUD */}
        {hoveredSeat && (
          <div className="pointer-events-none absolute top-3 left-3 px-3 py-2 rounded-xl bg-slate-950/90 border border-cyan-400/35 text-xs shadow-xl backdrop-blur-md">
            <div className="font-semibold text-white flex items-center gap-2">
              Seat {hoveredSeat.label}
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] uppercase ${
                  hoveredSeat.status === 'booked'
                    ? 'bg-slate-700 text-slate-300'
                    : selectedSeats.includes(hoveredSeat.label)
                      ? 'bg-emerald-500/25 text-emerald-300'
                      : 'bg-cyan-500/20 text-cyan-300'
                }`}
              >
                {selectedSeats.includes(hoveredSeat.label) ? 'Selected' : hoveredSeat.status}
              </span>
            </div>
            <div className="text-slate-300 mt-0.5">
              {hoveredSeat.tier === 'premium' ? 'Premium / Business' : 'Standard'} •{' '}
              {hoveredSeat.window ? 'Window' : 'Aisle/Inner'} • ₹{hoveredSeat.price.toLocaleString('en-IN')}
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-3 px-3 py-1.5 rounded-full bg-slate-950/80 border border-white/10 backdrop-blur-md">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-sky-400" /> Available</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-amber-400" /> Premium</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Selected</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-slate-700" /> Booked</span>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-slate-950/80 border border-white/10 text-slate-300">
            Click 3D seat to select • Drag to rotate
          </span>
        </div>
      </div>

      {/* Accessible Quick-Select Strip */}
      <div>
        <div className="text-[11px] text-slate-600 dark:text-slate-400 mb-1.5">Quick Seat Matrix (synced with 3D cabin)</div>
        <div className="grid grid-cols-6 sm:grid-cols-9 gap-1.5 max-h-28 overflow-y-auto pr-1">
          {visibleSeats.map((s) => {
            const isSel = selectedSeats.includes(s.label);
            const isBooked = s.status === 'booked';
            return (
              <button
                key={s.label}
                type="button"
                disabled={isBooked}
                onClick={() => onToggleSeat(s.label)}
                title={`${s.label} - ₹${s.price} (${s.status})`}
                className={`py-1.5 px-1 rounded-lg text-[11px] font-mono border transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  isBooked
                    ? 'bg-slate-200 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700 text-slate-500'
                    : isSel
                      ? 'bg-emerald-500/25 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-semibold'
                      : s.tier === 'premium'
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-800 dark:text-amber-200 hover:bg-amber-500/25'
                        : 'bg-sky-500/15 border-sky-500/35 text-sky-800 dark:text-sky-200 hover:bg-sky-500/25'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
