import type { Trace, Frame } from './types';
import { shuffleIds, newSlots, clone, mark, swap, val, makeTrace } from './utils';

/**
 * 快速排序：选一个"基准"，把比它小的放左边、比它大的放右边，再分别处理左右。
 */
export function quickSort(n: number): Trace {
  const frames: Frame[] = [];
  const slots = newSlots(shuffleIds(n));
  frames.push({
    slots: clone(slots),
    description: '初始数组。快速排序：挑一个"基准"，小的放左边、大的放右边，再对左右两边重复。',
  });

  const paintFocus = (l: number, r: number) => {
    for (let k = 0; k < n; k++) {
      if (k < l || k > r) mark(slots, k, 'dimmed');
      else if (slots[k].state !== 'sorted') mark(slots, k, 'range');
    }
  };

  const partition = (l: number, r: number): number => {
    paintFocus(l, r);
    mark(slots, r, 'pivot');
    const pivotVal = val(slots[r]);
    frames.push({
      slots: clone(slots),
      description: `处理第 ${l + 1}~${r + 1} 个：选最右边的 ${pivotVal} 作基准。`,
      pointers: [{ slot: r, label: '基准', color: '#a678ff' }],
    });

    let p = l;
    for (let i = l; i < r; i++) {
      mark(slots, i, 'compare');
      frames.push({
        slots: clone(slots),
        description: `比较 ${val(slots[i])} 和基准 ${pivotVal}：它该去左边还是右边？`,
        pointers: [
          { slot: i, label: 'i', color: '#ffb43a' },
          { slot: p, label: '分界', color: '#37c6f4' },
        ],
      });
      if (slots[i].id <= slots[r].id) {
        if (i !== p) {
          mark(slots, i, 'swap');
          mark(slots, p, 'swap');
          frames.push({
            slots: clone(slots),
            description: `${val(slots[i])} ≤ ${pivotVal}，把它换到左边分区。`,
          });
          swap(slots, i, p);
          frames.push({ slots: clone(slots), description: '换到左边完成。' });
        }
        if (slots[p].state !== 'sorted') mark(slots, p, 'range');
        p++;
      } else {
        mark(slots, i, 'range');
      }
    }

    if (p !== r) {
      mark(slots, p, 'swap');
      mark(slots, r, 'swap');
      frames.push({
        slots: clone(slots),
        description: `把基准 ${pivotVal} 换到中间第 ${p + 1} 个位置。`,
      });
      swap(slots, p, r);
      frames.push({ slots: clone(slots), description: '基准已放到分界处。' });
    }
    mark(slots, p, 'sorted');
    frames.push({
      slots: clone(slots),
      description: `基准 ${val(slots[p])} 固定在第 ${p + 1} 位：左边都更小，右边都更大。`,
    });
    return p;
  };

  const qs = (l: number, r: number) => {
    if (l > r) return;
    if (l === r) {
      mark(slots, l, 'sorted');
      return;
    }
    const p = partition(l, r);
    qs(l, p - 1);
    qs(p + 1, r);
  };

  qs(0, n - 1);
  for (let k = 0; k < n; k++) mark(slots, k, 'sorted');
  frames.push({
    slots: clone(slots),
    description: '全部排好啦！：' + slots.map(val).join(', '),
  });
  return makeTrace(frames, '从小到大排列完成');
}
