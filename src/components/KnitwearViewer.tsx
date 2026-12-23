'use client';

import { useEffect, useState, useMemo, Suspense } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

/* ────────── colour swatches ────────── */
const COLOR_KEYS = ['navy', 'charcoal', 'cream', 'wine', 'sage', 'gold'] as const;
const COLOR_HEX: Record<string, string> = {
  navy: '#1e3a5f',
  charcoal: '#3a3a42',
  cream: '#c5baa8',
  wine: '#6b2d3e',
  sage: '#7a9a7e',
  gold: '#C9A84C',
};

// Elliptical sections taper from the ribbed hem to the shoulders and neck.
function panel(rows: number[][]) {
  const points: number[] = [],
    uv: number[] = [],
    faces: number[] = [];
  const count = 96;
  rows.forEach(([y, width, depth, offset, dip], i) => {
    for (let j = 0; j <= count; j++) {
      const u = j / count,
        a = u * Math.PI * 2;
      const front = Math.cos(a);
      const fold = 0.008 * Math.sin(12 * a + y * 2) * (1 - Math.abs(y));
      points.push(offset + width * Math.sin(a), y - dip * Math.max(0, front) ** 2, (depth + fold) * front);
      uv.push(u, (y + 1) / 2);
      const k = i * (count + 1) + j;
      if (i && j) faces.push(k - count - 2, k - count - 1, k, k - count - 2, k, k - 1);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  return geo;
}

function Sweater({ color }: { color: string }) {
  const parts = useMemo(() => {
    const hem = [-0.68, 0.49, 0.175, 0, 0],
      neck = [0.68, 0.205, 0.157, 0, 0.14];
    const cuff = [-0.59, 0.107, 0.102, 0.851, 0];
    return [
      panel([
        hem,
        [-0.62, 0.535, 0.2, 0, 0],
        [-0.32, 0.525, 0.203, 0, 0],
        [0, 0.53, 0.212, 0, 0],
        [0.3, 0.55, 0.226, 0, 0],
        [0.5, 0.54, 0.2, 0, 0.015],
        [0.575, 0.49, 0.182, 0, 0.04],
        neck,
      ]),
      panel([[-0.82, 0.485, 0.17, 0, 0], hem]),
      panel([
        neck,
        [0.733, 0.185, 0.142, 0, 0.14],
        [0.738, 0.17, 0.13, 0, 0.14],
        [0.69, 0.17, 0.13, 0, 0.14],
      ]),
      panel([
        cuff,
        [-0.55, 0.124, 0.125, 0.836, 0],
        [-0.16, 0.136, 0.145, 0.726, 0],
        [0.19, 0.16, 0.166, 0.618, 0],
        [0.43, 0.146, 0.168, 0.554, 0],
        [0.545, 0.09, 0.119, 0.506, 0],
        [0.586, 0.032, 0.07, 0.45, 0],
      ]),
      panel([[-0.743, 0.096, 0.09, 0.892, 0], cuff]),
    ];
  }, []);
  const maps = useMemo(
    () =>
      [false, true].map((rib) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 128;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = '#373737';
        ctx.fillRect(0, 0, 128, 128);
        ctx.lineCap = 'round';
        for (let x = 0; x < 128; x += 16)
          for (let y = -16; y < 144; y += 16) {
            for (const sign of [-1, 1]) {
              ctx.strokeStyle = rib && x % 32 === 0 ? '#666' : '#ddd';
              ctx.lineWidth = 6;
              ctx.beginPath();
              ctx.moveTo(x + 8 + sign * 5, y);
              ctx.quadraticCurveTo(x + 8 + sign * 6, y + 7, x + 8 + sign * 1.8, y + 13);
              ctx.stroke();
            }
          }
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(15, 13);
        texture.anisotropy = 4;
        return texture;
      }),
    [],
  );
  useEffect(
    () => () => {
      parts.forEach((g) => g.dispose());
      maps.forEach((m) => m.dispose());
    },
    [maps, parts],
  );
  const piece = (i: number) => (
    <mesh key={i} geometry={parts[i]}>
      <meshStandardMaterial
        color={color}
        side={THREE.DoubleSide}
        roughness={0.89}
        bumpMap={maps[i === 0 || i === 3 ? 0 : 1]}
        bumpScale={0.0035}
      />
    </mesh>
  );
  return (
    <group>
      {[0, 1, 2].map(piece)}
      {[-1, 1].map((side) => (
        <group key={side} scale={[side, 1, 1]}>
          {piece(3)}
          {piece(4)}
        </group>
      ))}
    </group>
  );
}

/* ────────── Loading fallback ────────── */
function LoadingSpinner() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="h-12 w-12 animate-spin rounded-full border-2 border-brand-dark-3 border-t-brand-accent" />
    </div>
  );
}

/* ────────── Dict type ────────── */
interface KnitwearViewerDict {
  colors: Record<string, string>;
  badge: string;
  hint: string;
  infoTitle: string;
  infoDesc: string;
  colourLabel: string;
  viewLabel: string;
  front: string;
  back: string;
}

function CameraPosition({ side, reset }: { side: string; reset: number }) {
  const { camera, invalidate } = useThree();
  useEffect(() => {
    camera.position.set(0, 0.06, side === 'front' ? 3.95 : -3.95);
    camera.lookAt(0, 0, 0);
    invalidate();
  }, [side, reset, camera, invalidate]);
  return (
    <OrbitControls
      key={side + reset}
      enablePan={false}
      minDistance={1.25}
      maxDistance={5}
      minPolarAngle={0.55}
      maxPolarAngle={2.5}
    />
  );
}

/* ────────── Main Export ────────── */
export default function KnitwearViewer({ dict }: { dict: KnitwearViewerDict }) {
  const [webgl, setWebgl] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      const context = document.createElement('canvas').getContext('webgl2');
      setWebgl(!!context);
      context?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      setWebgl(false);
    }
  }, []);
  const [activeColor, setActiveColor] = useState(COLOR_HEX.sage);
  const [reset, setReset] = useState(0);
  const [viewSide, setViewSide] = useState<'front' | 'back'>('front');
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div className="relative w-full">
      {/* 3D Canvas */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/5 bg-brand-dark md:aspect-[3/4] lg:aspect-[4/5]">
        {webgl === null ? (
          <LoadingSpinner />
        ) : !webgl ? (
          <svg viewBox="0 0 240 260" className="h-full w-full" aria-label={dict.infoTitle}>
            <path
              fill={activeColor}
              stroke="#fff"
              strokeOpacity=".35"
              d="M95 43 Q120 55 145 43 L187 58 L231 207 L204 215 L176 119 L176 221 H64 V119 L36 215 L9 207 L53 58 Z"
            />
            <path
              fill="#111110"
              d={
                viewSide === 'front'
                  ? 'M95 43 Q120 55 145 43 Q120 99 95 43'
                  : 'M95 43 Q120 55 145 43 Q120 67 95 43'
              }
            />
            <path
              stroke="#000"
              strokeOpacity=".3"
              strokeWidth="10"
              d="M64 214H176 M11 199L38 207 M202 207L229 199"
            />
          </svg>
        ) : (
          <Suspense fallback={<LoadingSpinner />}>
            <Canvas
              camera={{ position: [0, 0.06, 3.95], fov: 40 }}
              frameloop="demand"
              dpr={[1, 2]}
              gl={{ antialias: true, alpha: false }}
              style={{ background: '#111113' }}
            >
              <color attach="background" args={['#171e1b']} />
              <hemisphereLight intensity={1.65} color="#fffbef" groundColor="#b7bcc4" />
              <directionalLight position={[-3, 4, 3]} intensity={2.1} />
              <directionalLight position={[3, 2, -3]} intensity={2.1} />
              <Sweater color={activeColor} />
              <CameraPosition side={viewSide} reset={reset} />
            </Canvas>
          </Suspense>
        )}

        {/* HUD overlays */}
        <div className="absolute left-4 top-4 flex items-center gap-2">
          <span className="rounded-full bg-brand-accent/20 px-3 py-1 text-xs font-semibold text-brand-accent-light backdrop-blur-sm">
            {webgl ? dict.badge : '2D'}
          </span>
        </div>

        {/* Zoom hint */}
        <div className="absolute bottom-4 left-4 text-[10px] text-white/80">{webgl ? dict.hint : ''}</div>

        {/* Info toggle */}
        <button
          aria-label={dict.infoTitle}
          aria-expanded={showInfo}
          onClick={() => setShowInfo(!showInfo)}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-brand-dark/60 text-white backdrop-blur-sm transition-colors hover:text-brand-white"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4M12 8h.01" />
          </svg>
        </button>

        <AnimatePresence>
          {showInfo && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="absolute right-4 top-14 w-56 rounded-xl border border-white/10 bg-brand-dark/90 p-4 text-xs backdrop-blur-md"
            >
              <h4 className="mb-2 font-display font-semibold text-brand-white">{dict.infoTitle}</h4>
              <p className="text-brand-grey leading-relaxed">{dict.infoDesc}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="mt-5 flex flex-col gap-4 sm:flex-wrap">
        {/* Color swatches */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-medium uppercase tracking-wider text-brand-grey">
            {dict.colourLabel} · {dict.colors[COLOR_KEYS.find((k) => COLOR_HEX[k] === activeColor)!]}
          </span>
          <div className="flex gap-2">
            {COLOR_KEYS.map((key) => (
              <button
                key={key}
                onClick={() => setActiveColor(COLOR_HEX[key])}
                aria-pressed={activeColor === COLOR_HEX[key]}
                title={dict.colors[key] ?? key}
                className={cn(
                  'h-8 w-8 rounded-full border-2 transition-all',
                  activeColor === COLOR_HEX[key]
                    ? 'ring-2 ring-brand-green ring-offset-2 border-white'
                    : 'border-transparent hover:border-white/20',
                )}
                style={{ backgroundColor: COLOR_HEX[key] }}
              />
            ))}
          </div>
        </div>

        {/* Front / Back toggle */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-brand-grey">
            {dict.viewLabel}
          </span>
          <div className="flex rounded-full border border-white/10 bg-brand-dark-2">
            {(['front', 'back'] as const).map((side) => (
              <button
                key={side}
                aria-pressed={viewSide === side}
                onClick={() => {
                  setViewSide(side);
                  setReset((n) => n + 1);
                }}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-medium capitalize transition-all',
                  viewSide === side
                    ? 'bg-brand-accent/20 text-brand-accent-light'
                    : 'text-brand-grey hover:text-brand-white',
                )}
              >
                {side === 'front' ? dict.front : dict.back}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
