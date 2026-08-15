import type { Slot, State, Frame, Trace } from './types';

/** 生成 0..n-1 的随机排列（每个元素唯一，数值 = id + 1） */
export function shuffleIds(n: number): number[] {
  const ids = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}

/** 由排列构造 slots */
export function newSlots(order: number[], state: State = 'idle'): Slot[] {
  return order.map((id) => ({ id, state }));
}

/** 深拷贝 slots */
export function clone(slots: Slot[]): Slot[] {
  return slots.map((s) => ({ ...s }));
}

/** 元素数值 = id + 1 */
export const val = (slot: Slot): number => slot.id + 1;

/** 把全部非 sorted 元素重置为 idle（保留已就位的绿色） */
export function setAllIdle(slots: Slot[]): void {
  for (const s of slots) {
    if (s.state !== 'sorted') s.state = 'idle';
  }
}

/** 设置某个位置的状态 */
export function mark(slots: Slot[], idx: number, state: State): void {
  slots[idx].state = state;
}

/** 交换 slots 中两个位置上的元素 */
export function swap(slots: Slot[], a: number, b: number): void {
  [slots[a], slots[b]] = [slots[b], slots[a]];
}

/** 构造一个 Trace 的便捷封装 */
export function makeTrace(frames: Frame[], summary?: string): Trace {
  return { frames, summary };
}
