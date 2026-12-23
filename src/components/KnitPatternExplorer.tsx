'use client';
import type { Locale } from '@/i18n/config';
import { useState, useRef, useEffect, useCallback } from 'react';

import { yarnTypes, knitTechniques, gaugeLevels } from '@/data/patterns';

/* ────────── Canvas-based knit texture preview ────────── */
function FabricPreview({
  techniqueId,
  gaugeId,
  yarnColor,
}: {
  techniqueId: string;
  gaugeId: string;
  yarnColor: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth * dpr;
    const h = canvas.clientHeight * dpr;
    canvas.width = w;
    canvas.height = h;
    ctx.scale(dpr, dpr);
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;

    // Background
    ctx.fillStyle = '#111113';
    ctx.fillRect(0, 0, cw, ch);

    const baseHue = yarnColor;
    const cellSize = gaugeId === 'fine' ? 6 : gaugeId === 'medium' ? 12 : 20;

    ctx.globalAlpha = 0.95;

    if (techniqueId === 'single-jersey' || techniqueId === 'interlock') {
      // V-stitch loops
      for (let y = 0; y < ch + cellSize; y += cellSize) {
        for (let x = 0; x < cw + cellSize; x += cellSize) {
          const off = (Math.floor(y / cellSize) % 2) * (cellSize / 2);
          ctx.beginPath();
          ctx.arc(x + off, y, cellSize * 0.35, 0, Math.PI, false);
          ctx.strokeStyle = baseHue;
          ctx.lineWidth = cellSize * 0.22;
          ctx.stroke();
          if (techniqueId === 'interlock') {
            ctx.beginPath();
            ctx.arc(x + off, y + cellSize * 0.2, cellSize * 0.25, Math.PI, 0, false);
            ctx.strokeStyle = shadeColor(baseHue, -25);
            ctx.lineWidth = cellSize * 0.15;
            ctx.stroke();
          }
        }
      }
    } else if (techniqueId === 'rib') {
      // Vertical rib columns
      for (let x = 0; x < cw; x += cellSize * 2) {
        ctx.fillStyle = baseHue;
        ctx.fillRect(x, 0, cellSize, ch);
        ctx.fillStyle = shadeColor(baseHue, -20);
        ctx.fillRect(x + cellSize, 0, cellSize, ch);
      }
      // Horizontal stitch lines
      ctx.strokeStyle = shadeColor(baseHue, -30);
      ctx.lineWidth = 0.5;
      for (let y = 0; y < ch; y += cellSize * 0.8) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(cw, y);
        ctx.stroke();
      }
    } else if (techniqueId === 'jacquard') {
      // Checkerboard pattern with color alternation
      const c2 = shadeColor(baseHue, 30);
      for (let y = 0; y < ch; y += cellSize) {
        for (let x = 0; x < cw; x += cellSize) {
          const check = (Math.floor(x / cellSize) + Math.floor(y / cellSize)) % 2 === 0;
          ctx.fillStyle = check ? baseHue : c2;
          ctx.fillRect(x, y, cellSize, cellSize);
          // Stitch detail
          ctx.beginPath();
          ctx.arc(x + cellSize / 2, y + cellSize / 2, cellSize * 0.25, 0, Math.PI, false);
          ctx.strokeStyle = 'rgba(0,0,0,0.15)';
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    } else if (techniqueId === 'cable') {
      // Cable twist pattern
      ctx.fillStyle = baseHue;
      ctx.fillRect(0, 0, cw, ch);
      const cableW = cellSize * 3;
      ctx.strokeStyle = shadeColor(baseHue, -18);
      ctx.lineWidth = cellSize * 0.5;
      for (let bx = 0; bx < cw; bx += cableW * 2) {
        for (let by = 0; by < ch; by += cellSize * 4) {
          ctx.beginPath();
          ctx.moveTo(bx + cableW * 0.2, by);
          ctx.bezierCurveTo(
            bx + cableW * 0.8,
            by + cellSize,
            bx + cableW * 0.8,
            by + cellSize * 3,
            bx + cableW * 0.2,
            by + cellSize * 4,
          );
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(bx + cableW * 0.8, by);
          ctx.bezierCurveTo(
            bx + cableW * 0.2,
            by + cellSize,
            bx + cableW * 0.2,
            by + cellSize * 3,
            bx + cableW * 0.8,
            by + cellSize * 4,
          );
          ctx.stroke();
        }
      }
    }

    // Light overlay for depth
    const grad = ctx.createRadialGradient(cw / 2, ch / 2, 0, cw / 2, ch / 2, cw * 0.7);
    grad.addColorStop(0, 'rgba(255,255,255,0.04)');
    grad.addColorStop(1, 'rgba(0,0,0,0.15)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch);
  }, [yarnColor, techniqueId, gaugeId]);

  useEffect(() => {
    draw();
  }, [draw]);

  useEffect(() => {
    const handler = () => draw();
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, [draw]);

  return <canvas ref={canvasRef} className="h-full w-full rounded-xl" style={{ imageRendering: 'auto' }} />;
}

function shadeColor(hex: string, amt: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + amt));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
  const b = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

const labels = {
  tr: [
    'İplik ve örgü simülasyonu',
    'İplik',
    'Örgü',
    'İncelik',
    'Pamuk',
    'Yün',
    'Viskon',
    'Polyester',
    'Karışım',
    'Süprem',
    'Fitilli',
    'İnterlok',
    'Jakar',
    'Saç örgü',
    'İnce',
    'Orta',
    'Kalın',
    'Çizim temsili renk ve ilmek sıklığını gösterir. Doku ve gramaj numunede netleşir.',
  ],
  en: [
    'Yarn and stitch simulator',
    'Yarn',
    'Stitch',
    'Gauge',
    'Cotton',
    'Wool',
    'Viscose',
    'Polyester',
    'Blend',
    'Single jersey',
    'Rib',
    'Interlock',
    'Jacquard',
    'Cable',
    'Fine',
    'Medium',
    'Coarse',
    'Colours and stitch density are illustrative. Confirm texture and weight with a sample.',
  ],
  ar: [
    'محاكاة الخيوط والغرز',
    'الخيط',
    'الغرزة',
    'العيار',
    'قطن',
    'صوف',
    'فيسكوز',
    'بوليستر',
    'مزيج',
    'جيرسي',
    'مضلع',
    'إنترلوك',
    'جاكار',
    'ضفيرة',
    'ناعم',
    'متوسط',
    'سميك',
    'الألوان وكثافة الغرز تقريبية. يتم تأكيد الملمس والوزن بالعينة.',
  ],
  zh: [
    '纱线与针法模拟',
    '纱线',
    '针法',
    '针距',
    '棉',
    '羊毛',
    '粘胶',
    '涤纶',
    '混纺',
    '单面',
    '罗纹',
    '双面',
    '提花',
    '绞花',
    '细',
    '中',
    '粗',
    '颜色和线圈密度仅供参考，手感和克重以实样为准。',
  ],
};
export default function KnitPatternExplorer({ locale }: { locale: Locale }) {
  const t = labels[locale];
  const [choice, setChoice] = useState([1, 1, 1]);
  const names = [t.slice(4, 9), t.slice(9, 14), t.slice(14, 17)];
  return (
    <div className="grid gap-7 rounded-2xl bg-brand-green p-5 text-white md:grid-cols-2 md:p-9">
      <div>
        <h2 className="font-display text-2xl font-semibold">{t[0]}</h2>
        {names.map((values, i) => (
          <fieldset key={i} className="mt-6">
            <legend className="mb-2 text-sm text-brand-cream">{t[i + 1]}</legend>
            <div className="flex flex-wrap gap-2">
              {values.map((v, j) => (
                <button
                  key={v}
                  aria-pressed={choice[i] === j}
                  className="rounded-full border border-white/40 px-4 py-2 text-sm aria-pressed:bg-brand-cream aria-pressed:text-brand-green"
                  onClick={() => setChoice(choice.map((n, k) => (k === i ? j : n)))}
                >
                  {v}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <div className="min-w-0">
        <div className="h-56 md:h-72">
          <FabricPreview
            yarnColor={yarnTypes[choice[0]].color}
            techniqueId={knitTechniques[choice[1]].id}
            gaugeId={gaugeLevels[choice[2]].id}
          />
        </div>
        <p aria-live="polite" className="mt-4 font-semibold">
          {choice.map((n, k) => names[k][n]).join(' · ')}
        </p>
        <p className="mt-2 text-sm text-white/80">{t[17]}</p>
      </div>
    </div>
  );
}
