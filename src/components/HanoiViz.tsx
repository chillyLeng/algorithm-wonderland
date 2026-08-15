import { useEffect, useRef } from 'react';
import type { HanoiMove } from '../algorithms/hanoi';
import { pegsAt } from '../algorithms/hanoi';

interface Props {
  moves: HanoiMove[];
  n: number;
  index: number;
}

interface Anim {
  disk: number;
  fromPeg: number;
  toPeg: number;
  fromLayer: number;
  toLayer: number;
  t: number;
}

const DISK_COLORS = [
  '#6366f1',
  '#38bdf8',
  '#22c55e',
  '#f59e0b',
  '#ef4444',
  '#a855f7',
  '#ec4899',
  '#14b8a6',
];

const easeInOut = (p: number) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h);
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, rad);
  } else {
    ctx.rect(x, y, w, h);
  }
}

/** 汉诺塔可视化：三根柱子 + 圆盘，带"抬起-平移-落下"的抛物线动画 */
export function HanoiViz({ moves, n, index }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pegsRef = useRef<number[][]>(pegsAt(moves, n, 0));
  const animRef = useRef<Anim | null>(null);
  const prevRef = useRef(0);

  // 数据变化时重置
  useEffect(() => {
    pegsRef.current = pegsAt(moves, n, 0);
    animRef.current = null;
    prevRef.current = 0;
  }, [moves, n]);

  // index 变化时，启动对应的移动动画
  useEffect(() => {
    const prev = prevRef.current;
    if (index === prev) return;
    prevRef.current = index;
    const before = pegsAt(moves, n, prev);
    const after = pegsAt(moves, n, index);

    if (index === prev + 1) {
      const mv = moves[prev];
      if (mv) {
        pegsRef.current = after;
        animRef.current = {
          disk: mv.disk,
          fromPeg: mv.from,
          toPeg: mv.to,
          fromLayer: before[mv.from].length - 1,
          toLayer: after[mv.to].length - 1,
          t: 0,
        };
      }
    } else if (index === prev - 1) {
      const mv = moves[index];
      if (mv) {
        pegsRef.current = after;
        animRef.current = {
          disk: mv.disk,
          fromPeg: mv.to,
          toPeg: mv.from,
          fromLayer: before[mv.to].length - 1,
          toLayer: after[mv.from].length - 1,
          t: 0,
        };
      }
    } else {
      pegsRef.current = after;
      animRef.current = null;
    }
  }, [index, moves, n]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      W = rect.width;
      H = rect.height;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    let raf = 0;
    let last = performance.now();

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (W === 0 || H === 0) return;

      const baseY = H - 34;
      const pegX = [0.25, 0.5, 0.75].map((f) => f * W);
      const maxDiskW = W * 0.24;
      const diskH = Math.min(26, Math.max(14, (H - 70) / (n + 1)));
      const diskW = (k: number) => maxDiskW * (0.42 + 0.58 * (k / n));

      // 底座与柱子
      ctx.fillStyle = '#d7deed';
      rr(ctx, W * 0.08, baseY, W * 0.84, 8, 4);
      ctx.fill();
      for (const px of pegX) {
        ctx.fillStyle = '#c3cbe0';
        rr(ctx, px - 4, baseY - (H - 70), 8, H - 70, 4);
        ctx.fill();
      }

      const anim = animRef.current;
      const colorOf = (k: number) => DISK_COLORS[(k - 1) % DISK_COLORS.length];

      const drawDisk = (peg: number, layer: number, k: number, liftY: number) => {
        const w = diskW(k);
        const bottom = baseY - layer * diskH - liftY;
        const x = pegX[peg] - w / 2;
        const y = bottom - diskH;
        ctx.save();
        ctx.fillStyle = colorOf(k);
        ctx.shadowColor = 'rgba(15,23,42,0.18)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 3;
        rr(ctx, x, y, w, diskH - 1, 6);
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        rr(ctx, x + w * 0.12, y + 3, w * 0.76, Math.max(3, diskH * 0.28), 3);
        ctx.fill();
        ctx.restore();
      };

      // 常规圆盘（跳过正在飞的）
      for (let p = 0; p < 3; p++) {
        const stack = pegsRef.current[p];
        stack.forEach((k, layer) => {
          if (anim && k === anim.disk) return;
          drawDisk(p, layer, k, 0);
        });
      }

      // 正在飞的圆盘（抛物线）
      if (anim) {
        const p = easeInOut(anim.t);
        const lift = (H * 0.42) * Math.sin(Math.PI * anim.t);
        const fromBottom = baseY - anim.fromLayer * diskH;
        const toBottom = baseY - anim.toLayer * diskH;
        const bottom = fromBottom + (toBottom - fromBottom) * p - lift;
        const w = diskW(anim.disk);
        const fromX = pegX[anim.fromPeg];
        const toX = pegX[anim.toPeg];
        const x = fromX + (toX - fromX) * p - w / 2;
        const y = bottom - diskH;
        ctx.save();
        ctx.fillStyle = colorOf(anim.disk);
        ctx.shadowColor = 'rgba(15,23,42,0.3)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 6;
        rr(ctx, x, y, w, diskH - 1, 6);
        ctx.fill();
        ctx.restore();
      }

      // 柱子标签
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 13px system-ui, -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ['A', 'B', 'C'].forEach((name, i) => ctx.fillText(name, pegX[i], baseY + 14));
    };

    const loop = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      if (animRef.current) {
        animRef.current.t += dt / 520;
        if (animRef.current.t >= 1) animRef.current = null;
      }
      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [moves, n]);

  return <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />;
}
