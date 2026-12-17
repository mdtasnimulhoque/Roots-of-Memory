import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Language } from '../types/plant';
import { UI_COPY } from '../data/translations';

interface BotanicalEntranceProps {
  lang: Language;
  onComplete: () => void;
}

interface LeafSpec {
  t: number;
  side: 1 | -1;
  angleOffset: number;
  length: number;
  width: number;
  fill: string;
  stroke: string;
  serrated?: boolean;
}

interface BlossomSpec {
  t: number;
  radius: number;
  petals: number;
  fill: string;
  core: string;
}

interface VineSpec {
  startX: number; // normalized 0..1
  startY: number; // normalized 0..1
  cp1X: number;
  cp1Y: number;
  cp2X: number;
  cp2Y: number;
  endX: number;
  endY: number;
  delay: number; // 0..1 of growth phase
  duration: number;
  thickness: number;
  color: string;
  leaves: LeafSpec[];
  blossom?: BlossomSpec;
}

interface SporeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

function cubicPoint(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const mt = 1 - t;
  return (
    mt * mt * mt * p0 +
    3 * mt * mt * t * p1 +
    3 * mt * t * t * p2 +
    t * t * t * p3
  );
}

function cubicTangent(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const mt = 1 - t;
  return (
    3 * mt * mt * (p1 - p0) +
    6 * mt * t * (p2 - p1) +
    3 * t * t * (p3 - p2)
  );
}

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
}

function drawBotanicalLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number,
  scale: number,
  fill: string,
  stroke: string
) {
  if (scale <= 0.02) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Leaf blade
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(
    length * 0.28,
    -width * 0.95,
    length * 0.72,
    -width * 0.72,
    length,
    0
  );
  ctx.bezierCurveTo(
    length * 0.72,
    width * 0.72,
    length * 0.28,
    width * 0.95,
    0,
    0
  );
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = stroke;
  ctx.stroke();

  // Midrib vein
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.5, -width * 0.06, length * 0.9, 0);
  ctx.lineWidth = 0.85;
  ctx.strokeStyle = 'rgba(229, 201, 139, 0.55)';
  ctx.stroke();

  // Delicate lateral veins
  for (let i = 1; i <= 3; i++) {
    const vx = length * (i * 0.22);
    const vw = width * (0.45 - i * 0.07);
    ctx.beginPath();
    ctx.moveTo(vx, 0);
    ctx.quadraticCurveTo(vx + length * 0.08, -vw * 0.6, vx + length * 0.14, -vw);
    ctx.moveTo(vx, 0);
    ctx.quadraticCurveTo(vx + length * 0.08, vw * 0.6, vx + length * 0.14, vw);
    ctx.lineWidth = 0.55;
    ctx.strokeStyle = 'rgba(229, 201, 139, 0.35)';
    ctx.stroke();
  }

  ctx.restore();
}

function drawBlossom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  petals: number,
  scale: number,
  fill: string,
  core: string
) {
  if (scale <= 0.03) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  for (let i = 0; i < petals; i++) {
    const a = (i * Math.PI * 2) / petals;
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(
      radius * 0.35,
      -radius * 0.45,
      radius * 0.95,
      -radius * 0.38,
      radius,
      0
    );
    ctx.bezierCurveTo(
      radius * 0.95,
      radius * 0.38,
      radius * 0.35,
      radius * 0.45,
      0,
      0
    );
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = 'rgba(229, 201, 139, 0.7)';
    ctx.stroke();
    ctx.restore();
  }

  // Luminous golden stamen center
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = core;
  ctx.fill();

  ctx.restore();
}

export const BotanicalEntrance: React.FC<BotanicalEntranceProps> = ({
  lang,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'growing' | 'curtain-open'>('growing');
  const copy = UI_COPY[lang];

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onComplete();
      return;
    }

    const openTimer = window.setTimeout(() => {
      setPhase('curtain-open');
    }, 2850);

    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, 3700);

    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const vines: VineSpec[] = [
      // Left sweeping primary vine rising smoothly toward top-left
      {
        startX: -0.02,
        startY: 1.04,
        cp1X: 0.08,
        cp1Y: 0.72,
        cp2X: 0.06,
        cp2Y: 0.42,
        endX: 0.21,
        endY: 0.16,
        delay: 0.0,
        duration: 0.65,
        thickness: 2.6,
        color: 'rgba(217, 184, 114, 0.85)',
        leaves: [
          { t: 0.18, side: 1, angleOffset: 0.65, length: 58, width: 22, fill: '#194D35', stroke: '#D9B872' },
          { t: 0.28, side: -1, angleOffset: -0.7, length: 52, width: 19, fill: '#1E5C40', stroke: '#D9B872' },
          { t: 0.42, side: 1, angleOffset: 0.62, length: 64, width: 23, fill: '#226949', stroke: '#E5C98B' },
          { t: 0.56, side: -1, angleOffset: -0.68, length: 48, width: 18, fill: '#1C573C', stroke: '#D9B872' },
          { t: 0.72, side: 1, angleOffset: 0.55, length: 46, width: 17, fill: '#287754', stroke: '#E5C98B' },
          { t: 0.86, side: -1, angleOffset: -0.58, length: 38, width: 14, fill: '#2E845E', stroke: '#F0D9A3' },
        ],
        blossom: { t: 0.99, radius: 18, petals: 5, fill: 'rgba(59, 130, 196, 0.85)', core: '#F5D68A' },
      },
      // Left secondary herbaceous arch
      {
        startX: 0.06,
        startY: 1.05,
        cp1X: 0.16,
        cp1Y: 0.85,
        cp2X: 0.24,
        cp2Y: 0.68,
        endX: 0.34,
        endY: 0.54,
        delay: 0.14,
        duration: 0.58,
        thickness: 1.9,
        color: 'rgba(142, 182, 156, 0.78)',
        leaves: [
          { t: 0.26, side: -1, angleOffset: -0.6, length: 42, width: 15, fill: '#164530', stroke: '#8EB69C' },
          { t: 0.48, side: 1, angleOffset: 0.58, length: 48, width: 17, fill: '#1E5B40', stroke: '#D9B872' },
          { t: 0.68, side: -1, angleOffset: -0.55, length: 38, width: 14, fill: '#236B4B', stroke: '#A4BAAD' },
          { t: 0.85, side: 1, angleOffset: 0.5, length: 32, width: 12, fill: '#2B7D58', stroke: '#E5C98B' },
        ],
        blossom: { t: 0.99, radius: 14, petals: 6, fill: 'rgba(217, 184, 114, 0.82)', core: '#FFFFFF' },
      },
      // Right sweeping primary vine rising smoothly toward top-right
      {
        startX: 1.02,
        startY: 1.04,
        cp1X: 0.92,
        cp1Y: 0.70,
        cp2X: 0.94,
        cp2Y: 0.40,
        endX: 0.79,
        endY: 0.15,
        delay: 0.05,
        duration: 0.65,
        thickness: 2.6,
        color: 'rgba(217, 184, 114, 0.85)',
        leaves: [
          { t: 0.2, side: -1, angleOffset: -0.65, length: 58, width: 22, fill: '#194D35', stroke: '#D9B872' },
          { t: 0.32, side: 1, angleOffset: 0.68, length: 52, width: 19, fill: '#1E5C40', stroke: '#D9B872' },
          { t: 0.46, side: -1, angleOffset: -0.6, length: 62, width: 22, fill: '#226949', stroke: '#E5C98B' },
          { t: 0.6, side: 1, angleOffset: 0.64, length: 48, width: 17, fill: '#1C573C', stroke: '#D9B872' },
          { t: 0.75, side: -1, angleOffset: -0.56, length: 44, width: 16, fill: '#287754', stroke: '#E5C98B' },
          { t: 0.88, side: 1, angleOffset: 0.56, length: 36, width: 14, fill: '#2E845E', stroke: '#F0D9A3' },
        ],
        blossom: { t: 0.99, radius: 18, petals: 5, fill: 'rgba(59, 130, 196, 0.85)', core: '#F5D68A' },
      },
      // Right secondary herbaceous arch
      {
        startX: 0.94,
        startY: 1.05,
        cp1X: 0.84,
        cp1Y: 0.84,
        cp2X: 0.76,
        cp2Y: 0.66,
        endX: 0.66,
        endY: 0.52,
        delay: 0.16,
        duration: 0.58,
        thickness: 1.9,
        color: 'rgba(142, 182, 156, 0.78)',
        leaves: [
          { t: 0.25, side: 1, angleOffset: 0.6, length: 44, width: 16, fill: '#164530', stroke: '#8EB69C' },
          { t: 0.48, side: -1, angleOffset: -0.58, length: 48, width: 17, fill: '#1E5B40', stroke: '#D9B872' },
          { t: 0.68, side: 1, angleOffset: 0.54, length: 38, width: 14, fill: '#236B4B', stroke: '#A4BAAD' },
          { t: 0.86, side: -1, angleOffset: -0.52, length: 32, width: 12, fill: '#2B7D58', stroke: '#E5C98B' },
        ],
        blossom: { t: 0.99, radius: 14, petals: 6, fill: 'rgba(217, 184, 114, 0.82)', core: '#FFFFFF' },
      },
      // Top draping canopy tendrils (framing corners gently)
      {
        startX: 0.18,
        startY: -0.02,
        cp1X: 0.12,
        cp1Y: 0.12,
        cp2X: 0.08,
        cp2Y: 0.22,
        endX: 0.11,
        endY: 0.34,
        delay: 0.22,
        duration: 0.52,
        thickness: 1.5,
        color: 'rgba(217, 184, 114, 0.55)',
        leaves: [
          { t: 0.35, side: 1, angleOffset: 0.6, length: 36, width: 13, fill: '#184A33', stroke: '#8EB69C' },
          { t: 0.62, side: -1, angleOffset: -0.62, length: 34, width: 12, fill: '#1E5C40', stroke: '#D9B872' },
          { t: 0.86, side: 1, angleOffset: 0.55, length: 28, width: 11, fill: '#267250', stroke: '#E5C98B' },
        ],
      },
      {
        startX: 0.82,
        startY: -0.02,
        cp1X: 0.88,
        cp1Y: 0.12,
        cp2X: 0.92,
        cp2Y: 0.22,
        endX: 0.89,
        endY: 0.34,
        delay: 0.22,
        duration: 0.52,
        thickness: 1.5,
        color: 'rgba(217, 184, 114, 0.55)',
        leaves: [
          { t: 0.35, side: -1, angleOffset: -0.6, length: 36, width: 13, fill: '#184A33', stroke: '#8EB69C' },
          { t: 0.62, side: 1, angleOffset: 0.62, length: 34, width: 12, fill: '#1E5C40', stroke: '#D9B872' },
          { t: 0.86, side: -1, angleOffset: -0.55, length: 28, width: 11, fill: '#267250', stroke: '#E5C98B' },
        ],
      },
    ];

    // Drifting golden botanical pollen/dew motes
    const spores: SporeParticle[] = Array.from({ length: 36 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41 + 15) % 100) / 100,
      vx: ((i % 2 === 0 ? 1 : -1) * (0.00004 + (i % 5) * 0.000015)),
      vy: -(0.00008 + (i % 4) * 0.00003),
      r: 1.1 + (i % 3) * 0.85,
      alpha: 0.25 + (i % 4) * 0.16,
      phase: i * 0.7,
    }));

    let animId = 0;
    const startTime = performance.now();
    const totalGrowthMs = 2350;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const render = (now: number) => {
      const elapsed = now - startTime;
      const globalProgress = Math.min(1, elapsed / totalGrowthMs);
      const w = window.innerWidth;
      const h = window.innerHeight;
      const mobileScale = w < 640 ? 0.62 : 1;

      ctx.clearRect(0, 0, w, h);

      // Gentle ambient botanical spores
      for (const sp of spores) {
        sp.x = (sp.x + sp.vx * 16 + 1) % 1;
        sp.y = (sp.y + sp.vy * 16 + 1) % 1;
        const pulse = 0.55 + 0.45 * Math.sin(elapsed * 0.003 + sp.phase);
        ctx.beginPath();
        ctx.arc(sp.x * w, sp.y * h, sp.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(217, 184, 114, ${sp.alpha * pulse * Math.min(1, elapsed / 700)})`;
        ctx.fill();
      }

      // Draw each organic vine, its unfolding leaves, and crowning blossom
      for (const vine of vines) {
        const localRaw = (globalProgress - vine.delay) / vine.duration;
        const localT = easeOutCubic(localRaw);
        if (localT <= 0.005) continue;

        const p0x = vine.startX * w;
        const p0y = vine.startY * h;
        const p1x = vine.cp1X * w;
        const p1y = vine.cp1Y * h;
        const p2x = vine.cp2X * w;
        const p2y = vine.cp2Y * h;
        const p3x = vine.endX * w;
        const p3y = vine.endY * h;

        // Progressive Bezier stem stroke
        const steps = 42;
        ctx.beginPath();
        ctx.moveTo(p0x, p0y);
        for (let i = 1; i <= steps; i++) {
          const t = (i / steps) * localT;
          ctx.lineTo(
            cubicPoint(p0x, p1x, p2x, p3x, t),
            cubicPoint(p0y, p1y, p2y, p3y, t)
          );
        }
        ctx.strokeStyle = vine.color;
        ctx.lineWidth = vine.thickness;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Leaves along vine with gentle post-growth sway
        const sway = Math.sin(elapsed * 0.002) * 0.035;
        for (const leaf of vine.leaves) {
          if (localT < leaf.t) continue;
          const leafScale = easeOutCubic((localT - leaf.t) / 0.22);
          const lx = cubicPoint(p0x, p1x, p2x, p3x, leaf.t);
          const ly = cubicPoint(p0y, p1y, p2y, p3y, leaf.t);
          const tx = cubicTangent(p0x, p1x, p2x, p3x, leaf.t);
          const ty = cubicTangent(p0y, p1y, p2y, p3y, leaf.t);
          const baseAngle = Math.atan2(ty, tx);

          drawBotanicalLeaf(
            ctx,
            lx,
            ly,
            baseAngle + leaf.angleOffset + sway * leaf.side,
            leaf.length * mobileScale,
            leaf.width * mobileScale,
            leafScale,
            leaf.fill,
            leaf.stroke
          );
        }

        // Crowning blossom
        if (vine.blossom && localT >= vine.blossom.t - 0.14) {
          const bScale = easeOutCubic((localT - (vine.blossom.t - 0.14)) / 0.14);
          const bx = cubicPoint(p0x, p1x, p2x, p3x, vine.blossom.t);
          const by = cubicPoint(p0y, p1y, p2y, p3y, vine.blossom.t);
          drawBlossom(
            ctx,
            bx,
            by,
            vine.blossom.radius * mobileScale,
            vine.blossom.petals,
            bScale,
            vine.blossom.fill,
            vine.blossom.core
          );
        }
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleSkip = () => {
    setPhase('curtain-open');
    window.setTimeout(onComplete, 750);
  };

  return (
    <div
      role="dialog"
      aria-label={copy.siteTitle}
      className="fixed inset-0 z-50 overflow-hidden select-none"
    >
      {/* Architectural Conservatory Split-Curtain Backdrop Panels */}
      <div
        className={`absolute inset-y-0 left-0 w-1/2 bg-[#081711] border-r border-[#D9B872]/25 transition-transform duration-[850ms] ease-[cubic-bezier(0.77,0,0.175,1)] ${
          phase === 'curtain-open' ? '-translate-x-full' : 'translate-x-0'
        }`}
      />
      <div
        className={`absolute inset-y-0 right-0 w-1/2 bg-[#081711] border-l border-[#D9B872]/25 transition-transform duration-[850ms] ease-[cubic-bezier(0.77,0,0.175,1)] ${
          phase === 'curtain-open' ? 'translate-x-full' : 'translate-x-0'
        }`}
      />

      {/* Ambient Atmospheric Conservatory Lighting + Botanical Canvas */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          phase === 'curtain-open' ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(217,184,114,0.14)_0%,rgba(20,83,45,0.34)_45%,transparent_80%)]"
          aria-hidden="true"
        />
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 block"
          aria-hidden="true"
        />

        {/* Delicate Geometric Herbarium Compass Frame */}
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <div className="w-[300px] h-[300px] sm:w-[440px] sm:h-[440px] rounded-full border border-[#D9B872]/20 animate-[spin_36s_linear_infinite] flex items-center justify-center">
            <div className="w-[260px] h-[260px] sm:w-[390px] sm:h-[390px] rounded-full border border-dashed border-white/12" />
          </div>
        </div>

        {/* Center Editorial Title Showcase */}
        <div className="relative z-10 h-full flex flex-col items-center justify-center px-6 text-center">
          <div className="max-w-2xl px-6 py-8 sm:px-10 sm:py-10 bg-[#0A1D15]/75 backdrop-blur-xs border border-[#D9B872]/30 shadow-2xl">
            <p className="text-[10px] sm:text-xs uppercase tracking-[0.24em] text-[#D9B872] font-semibold animate-intro-text-1">
              {copy.hero.exhibitionLabel}
            </p>

            <h1 className="mt-4 font-serif text-3xl sm:text-5xl lg:text-[3.5rem] font-semibold text-white tracking-tight leading-[1.08] animate-intro-text-2">
              {copy.siteTitle}
            </h1>

            <p className="mt-3 font-serif italic text-lg sm:text-2xl text-[#D9B872] animate-intro-text-3">
              {copy.siteSubtitle}
            </p>

            <div className="mt-5 pt-4 border-t border-white/15 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-serif italic text-[#A7BEB0] animate-intro-text-3">
              <span>Ocimum tenuiflorum</span>
              <span aria-hidden="true">·</span>
              <span>Azadirachta indica</span>
              <span aria-hidden="true">·</span>
              <span>Bacopa monnieri</span>
              <span aria-hidden="true">·</span>
              <span>Clitoria ternatea</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSkip}
            className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 text-xs uppercase tracking-widest font-medium text-[#E8F0EB] border border-white/25 bg-[#0E241B]/80 hover:border-[#D9B872] hover:text-[#D9B872] transition-colors cursor-pointer animate-intro-text-3"
          >
            <span>{lang === 'en' ? 'Enter Exhibition' : 'প্রদর্শনীতে প্রবেশ করুন'}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
