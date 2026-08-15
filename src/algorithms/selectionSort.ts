import type { Trace, Frame } from './types';
import { shuffleIds, newSlots, clone, mark, swap, val, setAllIdle, makeTrace } from './utils';

/**
 * 选择排序：每一轮从"还没排"的部分挑出最小的，放到最前面。
 */
export function selectionSort(n: number): Trace {
  const frames: Frame[] = [];
  const slots = newSlots(shuffleIds(n));
  frames.push({
    slots: clone(slots),
    description: '初始数组。选择排序：每次从还没排好的部分里，挑出最小的放到前面。',
  });

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    mark(slots, i, 'active');
    frames.push({
      slots: clone(slots),
      description: `从第 ${i + 1} 个位置开始找最小值，先假设 ${val(slots[i])} 最小。`,
      pointers: [{ slot: i, label: '起点', color: '#ff8a3d' }],
    });

    for (let j = i + 1; j < n; j++) {
      mark(slots, j, 'compare');
      mark(slots, minIdx, 'pivot');
      frames.push({
        slots: clone(slots),
        description: `比较 ${val(slots[j])} 和当前最小 ${val(slots[minIdx])}。`,
        pointers: [
          { slot: j, label: 'j', color: '#ffb43a' },
          { slot: minIdx, label: '最小', color: '#a678ff' },
        ],
      });

      if (slots[j].id < slots[minIdx].id) {
        if (minIdx !== i) mark(slots, minIdx, 'idle');
        minIdx = j;
        mark(slots, minIdx, 'pivot');
        frames.push({
          slots: clone(slots),
          description: `${val(slots[j])} 更小，新的最小值就是它。`,
        });
      } else {
        mark(slots, j, 'idle');
      }
    }

    if (minIdx !== i) {
      mark(slots, i, 'swap');
      mark(slots, minIdx, 'swap');
      frames.push({
        slots: clone(slots),
        description: `把本轮最小的 ${val(slots[minIdx])} 换到第 ${i + 1} 个位置。`,
      });
      swap(slots, i, minIdx);
      frames.push({
        slots: clone(slots),
        description: `交换完成，${val(slots[i])} 放到了正确位置。`,
      });
    }
    mark(slots, i, 'sorted');
    setAllIdle(slots);
    frames.push({
      slots: clone(slots),
      description: `第 ${i + 1} 个位置就位：${val(slots[i])}。`,
    });
  }
  mark(slots, n - 1, 'sorted');
  frames.push({
    slots: clone(slots),
    description: '全部排好啦！：' + slots.map(val).join(', '),
  });
  return makeTrace(frames, '从小到大排列完成');
}
