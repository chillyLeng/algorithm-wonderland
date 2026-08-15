// 状态 → 颜色 映射（同时供 canvas 渲染与图例使用）
import type { State } from './types';

/** 每种状态的基准颜色（十六进制） */
export const STATE_COLOR: Record<State, string> = {
  idle: '#6f8dff',
  compare: '#ffb43a',
  swap: '#ff5d7d',
  sorted: '#2fc98a',
  pivot: '#a678ff',
  found: '#21c96b',
  range: '#9aa8cc',
  dimmed: '#dfe5f2',
  active: '#ff8a3d',
  placing: '#37c6f4',
};

/** 状态的中文名（用于图例） */
export const STATE_LABEL: Record<State, string> = {
  idle: '未处理',
  compare: '比较中',
  swap: '交换中',
  sorted: '已就位',
  pivot: '基准',
  found: '找到了',
  range: '范围内',
  dimmed: '暂忽略',
  active: '当前',
  placing: '放置中',
};

/** 把十六进制颜色解析为 [r,g,b] */
export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(
    h.length === 3 ? h.split('').map((c) => c + c).join('') : h,
    16,
  );
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** 所有状态颜色对应的 rgb 缓存 */
export const STATE_RGB: Record<State, [number, number, number]> = Object.fromEntries(
  (Object.keys(STATE_COLOR) as State[]).map((s) => [s, hexToRgb(STATE_COLOR[s])]),
) as Record<State, [number, number, number]>;

/** 在两种颜色之间线性插值，t ∈ [0,1] */
export function lerpColor(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}
