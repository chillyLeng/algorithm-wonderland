import type { Trace, Frame, Slot } from './types';
import { shuffleIds, newSlots, clone, mark, val, makeTrace } from './utils';

/**
 * 归并排序：分而治之——先不断对半分，再把两个有序的小段"合并"成有序的大段。
 * 本可视化用两行：上面是原数组（左右两半），下面一行展示"正在合并的结果"。
 */
export function mergeSort(n: number): Trace {
  const frames: Frame[] = [];
  const slots = newSlots(shuffleIds(n));
  frames.push({
    slots: clone(slots),
    description: '初始数组。归并排序：先把数组对半分，直到每段只剩一个，再两两合并成有序。',
  });

  const paintSplit = (l: number, r: number) => {
    const m = Math.floor((l + r) / 2);
    for (let k = 0; k < n; k++) {
      if (k < l || k > r) mark(slots, k, 'dimmed');
      else if (k <= m) mark(slots, k, 'range');
      else mark(slots, k, 'active');
    }
  };

  const paintMergeFocus = (l: number, m: number, r: number) => {
    for (let k = 0; k < n; k++) {
      if (k < l || k > r) mark(slots, k, 'dimmed');
      else if (k <= m) mark(slots, k, 'range');
      else mark(slots, k, 'active');
    }
  };

  const merge = (l: number, m: number, r: number) => {
    paintMergeFocus(l, m, r);
    const leftIds = slots.slice(l, m + 1).map((s) => s.id);
    const rightIds = slots.slice(m + 1, r + 1).map((s) => s.id);
    const aux: Slot[] = [];

    frames.push({
      slots: clone(slots),
      description: `合并第 ${l + 1}~${m + 1} 段与第 ${m + 2}~${r + 1} 段：每次取左右两边较小的那个。`,
      aux: clone(aux),
      pointers: [
        { slot: l, label: '左段', color: '#9aa8cc' },
        { slot: m + 1, label: '右段', color: '#ff8a3d' },
      ],
    });

    let i = 0;
    let j = 0;
    while (i < leftIds.length && j < rightIds.length) {
      const iPos = l + i;
      const jPos = m + 1 + j;
      mark(slots, iPos, 'compare');
      mark(slots, jPos, 'compare');
      const pickLeft = leftIds[i] <= rightIds[j];
      const chosen = pickLeft ? leftIds[i] : rightIds[j];
      frames.push({
        slots: clone(slots),
        description: `比较左 ${leftIds[i] + 1} 与右 ${rightIds[j] + 1}，取较小的 ${chosen + 1}。`,
        aux: clone(aux),
        pointers: [
          { slot: iPos, label: '左', color: '#ffb43a' },
          { slot: jPos, label: '右', color: '#ffb43a' },
        ],
      });
      if (pickLeft) {
        aux.push({ id: leftIds[i], state: 'placing' });
        i++;
      } else {
        aux.push({ id: rightIds[j], state: 'placing' });
        j++;
      }
      mark(slots, iPos, iPos <= m ? 'range' : 'active');
      mark(slots, jPos, jPos <= m ? 'range' : 'active');
      frames.push({
        slots: clone(slots),
        description: `把 ${chosen + 1} 放进下方合并结果。`,
        aux: clone(aux),
      });
    }
    while (i < leftIds.length) {
      aux.push({ id: leftIds[i], state: 'placing' });
      i++;
      frames.push({
        slots: clone(slots),
        description: `左段剩下的 ${aux[aux.length - 1].id + 1} 直接放进结果。`,
        aux: clone(aux),
      });
    }
    while (j < rightIds.length) {
      aux.push({ id: rightIds[j], state: 'placing' });
      j++;
      frames.push({
        slots: clone(slots),
        description: `右段剩下的 ${aux[aux.length - 1].id + 1} 直接放进结果。`,
        aux: clone(aux),
      });
    }

    // 把合并好的结果"写回"上方数组
    for (let k = l; k <= r; k++) {
      slots[k] = { id: aux[k - l].id, state: 'placing' };
    }
    frames.push({
      slots: clone(slots),
      description: `把合并好的有序结果放回第 ${l + 1}~${r + 1} 个位置。`,
    });
    paintMergeFocus(l, m, r);
    frames.push({
      slots: clone(slots),
      description: `第 ${l + 1}~${r + 1} 段已有序。`,
    });
  };

  const ms = (l: number, r: number) => {
    if (l >= r) return;
    const m = Math.floor((l + r) / 2);
    paintSplit(l, r);
    frames.push({
      slots: clone(slots),
      description: `把第 ${l + 1}~${r + 1} 段分成两半：左 ${l + 1}~${m + 1}，右 ${m + 2}~${r + 1}。`,
    });
    ms(l, m);
    ms(m + 1, r);
    merge(l, m, r);
  };

  ms(0, n - 1);
  for (let k = 0; k < n; k++) mark(slots, k, 'sorted');
  frames.push({
    slots: clone(slots),
    description: '全部排好啦！：' + slots.map(val).join(', '),
  });
  return makeTrace(frames, '从小到大排列完成');
}
