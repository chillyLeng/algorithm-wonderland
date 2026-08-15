import type { Trace, Frame } from './types';
import { shuffleIds, newSlots, clone, mark, swap, val, makeTrace } from './utils';

/**
 * 插入排序：像整理扑克牌——每次拿起一张新牌，插到前面已经排好的正确位置。
 */
export function insertionSort(n: number): Trace {
  const frames: Frame[] = [];
  const slots = newSlots(shuffleIds(n));
  frames.push({
    slots: clone(slots),
    description: '初始数组。插入排序就像整理手里的扑克牌：每次拿一张，插到前面已排好的正确位置。',
  });

  mark(slots, 0, 'sorted');
  frames.push({
    slots: clone(slots),
    description: `第一张 ${val(slots[0])} 天然就是"排好的"。`,
  });

  for (let i = 1; i < n; i++) {
    mark(slots, i, 'active');
    frames.push({
      slots: clone(slots),
      description: `拿起第 ${i + 1} 张牌：${val(slots[i])}，准备插到前面合适的位置。`,
      pointers: [{ slot: i, label: '新牌', color: '#ff8a3d' }],
    });

    let j = i;
    while (j > 0) {
      mark(slots, j, 'compare');
      mark(slots, j - 1, 'compare');
      frames.push({
        slots: clone(slots),
        description: `比较新牌 ${val(slots[j])} 和它前面的 ${val(slots[j - 1])}。`,
        pointers: [
          { slot: j, label: '新牌', color: '#ff8a3d' },
          { slot: j - 1, label: '前一位', color: '#ffb43a' },
        ],
      });

      if (slots[j].id < slots[j - 1].id) {
        mark(slots, j, 'swap');
        mark(slots, j - 1, 'swap');
        frames.push({
          slots: clone(slots),
          description: `${val(slots[j])} < ${val(slots[j - 1])}，往前挪一位。`,
        });
        swap(slots, j - 1, j);
        frames.push({ slots: clone(slots), description: '新牌往前移了一位。' });
        // 恢复已排好部分为绿色（除正在移动的新牌）
        for (let k = 0; k < j; k++) mark(slots, k, 'sorted');
        j--;
      } else {
        frames.push({
          slots: clone(slots),
          description: `${val(slots[j])} ≥ ${val(slots[j - 1])}，位置正好，停止移动。`,
        });
        break;
      }
    }
    for (let k = 0; k <= i; k++) mark(slots, k, 'sorted');
    frames.push({
      slots: clone(slots),
      description: `第 1~${i + 1} 张牌已排好。`,
    });
  }
  frames.push({
    slots: clone(slots),
    description: '全部排好啦！：' + slots.map(val).join(', '),
  });
  return makeTrace(frames, '从小到大排列完成');
}
