import { useEffect, useRef } from 'react';
import type { Frame, State } from '../algorithms/types';
import { STATE_RGB, lerpColor } from '../algorithms/palette';

interface BarVisualizerProps {
  frames: Frame[];
  index: number;
  className?: string;
  showValues?: boolean;
}

interface DisplayItem {
  x: number;      // 所在槽位（0..n-1，可为小数表示移动中）
  h: number;      // 高度比例 0..1
  color: [number, number, number];
  state: State;
}

const GLOW_STATES: Set<State> = new Set([
  'compare',
  'swap',
  'found',
  'pivot',
  'active',
  'placing',
]);

const rgb = (c: [number, number, number], a = 1) =>
  `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

function lighten(c: [number, number, number], amt: number): [number, number, number] {
  return [
    c[0] + (255 - c[0]) * amt,
    c[1] + (255 - c[1]) * amt,
    c[2] + (255 - c[2]) * amt,
  ];
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function BarVisualizer({ frames, index, className, showValues = true }: BarVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const displayRef = useRef<Map<number, DisplayItem>>(new Map());
  const auxCountRef = useRef(0);
  const sizeRef = useRef({ w: 0, h: 0 });
  const framesRef = useRef(frames);
  const indexRef = useRef(index);
  const showValuesRef = useRef(showValues);
  framesRef.current = frames;
  indexRef.current = index;
  showValuesRef.current = showValues;

  // 数据（frames）变化时，把画面重置到第 0 帧
  useEffect(() => {
    displayRef.current.clear();
    auxCountRef.current = 0;
    const f = frames[0];
    if (f) {
      const maxVal = f.slots.length;
      f.slots.forEach((slot, pos) => {
        displayRef.current.set(slot.id, {
          x: pos,
          h: (slot.id + 1) / maxVal,
          color: [...STATE_RGB[slot.state]] as [number, number, number],
          state: slot.state,
        });
      });
    }
  }, [frames]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      sizeRef.current = { w: rect.width, h: rect.height };
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    let raf = 0;
    let last = performance.now();

    const step = (dt: number) => {
      const targetIdx = Math.max(0, Math.min(indexRef.current, framesRef.current.length - 1));
      const frame = framesRef.current[targetIdx];
      if (!frame) return;
      const n = frame.slots.length;
      const maxVal = n;

      // 期望状态
      const desired = new Map<number, { x: number; h: number; color: [number, number, number]; state: State }>();
      frame.slots.forEach((slot, pos) => {
        desired.set(slot.id, {
          x: pos,
          h: (slot.id + 1) / maxVal,
          color: STATE_RGB[slot.state],
          state: slot.state,
        });
      });

      const kp = 1 - Math.exp(-dt / 130); // 位置/高度 平滑因子
      const kc = 1 - Math.exp(-dt / 80);  // 颜色平滑因子

      for (const [id, item] of displayRef.current) {
        const d = desired.get(id);
        if (!d) continue;
        item.x += (d.x - item.x) * kp;
        item.h += (d.h - item.h) * kp;
        item.color = lerpColor(item.color, d.color, kc);
        item.state = d.state;
      }
      for (const [id, d] of desired) {
        if (!displayRef.current.has(id)) {
          displayRef.current.set(id, {
            x: d.x,
            h: d.h,
            color: [...d.color] as [number, number, number],
            state: d.state,
          });
        }
      }

      // 辅助行长度平滑过渡（归并排序）
      const auxLen = frame.aux ? frame.aux.length : 0;
      auxCountRef.current += (auxLen - auxCountRef.current) * (1 - Math.exp(-dt / 120));
    };

    const draw = () => {
      const { w, h } = sizeRef.current;
      if (w === 0 || h === 0) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const targetIdx = Math.max(0, Math.min(indexRef.current, framesRef.current.length - 1));
      const frame = framesRef.current[targetIdx];
      if (!frame) return;
      const n = frame.slots.length;

      const topPad = 30;
      const bottomPad = showValuesRef.current ? 24 : 10;
      const hasAux = !!frame.aux;
      const auxH = hasAux ? h * 0.2 : 0;
      const auxGap = hasAux ? 12 : 0;
      const mainTop = topPad;
      const mainBottom = h - bottomPad - auxH - auxGap - 6;
      const mainBarH = Math.max(10, mainBottom - mainTop);

      const padX = 16;
      const pitch = (w - padX * 2) / n;
      const barW = pitch * 0.7;

      const drawOne = (
        cx: number,
        top: number,
        bottom: number,
        width: number,
        color: [number, number, number],
        state: State,
        alpha: number,
        label: string | null,
      ) => {
        if (bottom - top < 0.5) return;
        const x = cx - width / 2;
        ctx.save();
        ctx.globalAlpha = alpha;
        if (GLOW_STATES.has(state)) {
          ctx.shadowColor = rgb(color, 0.7);
          ctx.shadowBlur = 14;
        }
        const grad = ctx.createLinearGradient(0, top, 0, bottom);
        grad.addColorStop(0, rgb(lighten(color, 0.35)));
        grad.addColorStop(1, rgb(color));
        ctx.fillStyle = grad;
        roundRectPath(ctx, x, top, width, bottom - top, 5);
        ctx.fill();
        ctx.restore();
        // 顶部高光条
        ctx.save();
        ctx.globalAlpha = alpha * 0.9;
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        roundRectPath(ctx, x + width * 0.18, top + 2, width * 0.64, Math.min(4, (bottom - top) * 0.25), 2);
        ctx.fill();
        ctx.restore();
        if (label != null) {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#64748b';
          ctx.font = '11px system-ui, -apple-system, "PingFang SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillText(label, cx, bottom + 5);
          ctx.restore();
        }
      };

      // 主行
      for (const [id, item] of displayRef.current) {
        const top = mainBottom - item.h * mainBarH;
        const cx = padX + item.x * pitch + pitch / 2;
        drawOne(
          cx,
          top,
          mainBottom,
          barW,
          item.color,
          item.state,
          1,
          showValuesRef.current ? String(id + 1) : null,
        );
      }

      // 指针标记
      if (frame.pointers) {
        for (const p of frame.pointers) {
          const cx = padX + p.slot * pitch + pitch / 2;
          const color = p.color ? p.color : '#ffb43a';
          ctx.save();
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(cx - 5, topPad - 14);
          ctx.lineTo(cx + 5, topPad - 14);
          ctx.lineTo(cx, topPad - 4);
          ctx.closePath();
          ctx.fill();
          ctx.font = 'bold 11px system-ui, -apple-system, "PingFang SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillText(p.label, cx, topPad - 18);
          ctx.restore();
        }
      }

      // 辅助行（归并）
      if (hasAux && frame.aux) {
        const auxLen = frame.aux.length;
        const auxTop = mainBottom + auxGap;
        const auxBottom = auxTop + auxH;
        for (let j = 0; j < auxLen; j++) {
          // 每个新元素随 auxCount 增长而淡入
          const a = Math.max(0, Math.min(1, auxCountRef.current - j));
          if (a <= 0) continue;
          const slot = frame.aux[j];
          const hh = (slot.id + 1) / n;
          const top = auxBottom - hh * (auxBottom - auxTop);
          const cx = padX + j * pitch + pitch / 2;
          drawOne(cx, top, auxBottom, barW, STATE_RGB[slot.state], slot.state, a, null);
        }
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [frames]);

  return <canvas ref={canvasRef} className={className} style={{ width: '100%', height: '100%', display: 'block' }} />;
}
