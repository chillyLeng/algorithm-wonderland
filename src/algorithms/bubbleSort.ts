import type { Trace, Frame } from './types';
import { shuffleIds, newSlots, clone, mark, swap, val, setAllIdle, makeTrace } from './utils';

/**
 * 冒泡排序：相邻两个比较，大的往后"冒泡"，每轮把一个最大的送到最右边。
 */
export function bubbleSort(n: number): Trace {
  const frames: Frame[] = [];
  const slots = newSlots(shuffleIds(n));
  frames.push({
    slots: clone(slots),
    description: '初始数组：这些数字高矮不一，我们想从小到大排好。',
  });

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      mark(slots, j, 'compare');
      mark(slots, j + 1, 'compare');
      frames.push({
        slots: clone(slots),
        description: `比较相邻的两个：${val(slots[j])} 和 ${val(slots[j + 1])}，谁更大？`,
        pointers: [
          { slot: j, label: '左', color: '#ffb43a' },
          { slot: j + 1, label: '右', color: '#ffb43a' },
        ],
      });

      if (slots[j].id > slots[j + 1].id) {
        mark(slots, j, 'swap');
        mark(slots, j + 1, 'swap');
        frames.push({
          slots: clone(slots),
          description: `${val(slots[j])} > ${val(slots[j + 1])}，把它们交换位置（大的往后走）。`,
        });
        swap(slots, j, j + 1);
        swapped = true;
        mark(slots, j, 'swap');
        mark(slots, j + 1, 'swap');
        frames.push({
          slots: clone(slots),
          description: '交换完成。',
        });
      }
      setAllIdle(slots);
    }
    // 最右边第 n-1-i 个已是本轮最大，固定为已就位
    mark(slots, n - 1 - i, 'sorted');
    frames.push({
      slots: clone(slots),
      description: `第 ${i + 1} 轮结束：最大的 ${val(slots[n - 1 - i])} 已经"冒"到最右边，固定下来。`,
    });
    if (!swapped) break;
  }
  for (let k = 0; k < n; k++) mark(slots, k, 'sorted');
  frames.push({
    slots: clone(slots),
    description: '全部排好啦！从左到右从小到大：' + slots.map(val).join(', '),
  });
  return makeTrace(frames, '从小到大排列完成');
}
