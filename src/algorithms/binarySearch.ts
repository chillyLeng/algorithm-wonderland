import type { Trace, Frame } from './types';
import { newSlots, clone, mark, val, makeTrace } from './utils';

/**
 * 二分查找：在【有序】数组中，每次看中间值，砍掉一半范围。
 * @param n      数组长度（元素数值为 1..n，天然有序）
 * @param target 目标数值（1..n）
 */
export function binarySearch(n: number, target: number): Trace {
  const frames: Frame[] = [];
  // 有序数组：数值 1..n 从小到大排列
  const slots = newSlots(Array.from({ length: n }, (_, i) => i));
  frames.push({
    slots: clone(slots),
    description: `这是一排【从小到大排好】的数字，我们要找出 ${target}。二分查找每次都看中间那个。`,
  });

  const paintRange = (lo: number, hi: number) => {
    for (let k = 0; k < n; k++) {
      if (k < lo || k > hi) mark(slots, k, 'dimmed');
      else if (slots[k].state !== 'found') mark(slots, k, 'range');
    }
  };

  let lo = 0;
  let hi = n - 1;
  let found = false;

  while (lo <= hi) {
    paintRange(lo, hi);
    const mid = Math.floor((lo + hi) / 2);
    mark(slots, mid, 'compare');
    frames.push({
      slots: clone(slots),
      description: `只看第 ${lo + 1}~${hi + 1} 个，看中间第 ${mid + 1} 个：${val(slots[mid])}。`,
      pointers: [
        { slot: lo, label: '左', color: '#2fc98a' },
        { slot: hi, label: '右', color: '#ff5d7d' },
        { slot: mid, label: '中间', color: '#ffb43a' },
      ],
    });

    if (val(slots[mid]) === target) {
      mark(slots, mid, 'found');
      frames.push({
        slots: clone(slots),
        description: `🎉 中间值正好是 ${target}，找到了！`,
      });
      found = true;
      break;
    } else if (val(slots[mid]) < target) {
      for (let k = lo; k <= mid; k++) mark(slots, k, 'dimmed');
      lo = mid + 1;
      frames.push({
        slots: clone(slots),
        description: `${val(slots[mid])} 比 ${target} 小，目标一定在右边，左边全部淘汰。`,
      });
    } else {
      for (let k = mid; k <= hi; k++) mark(slots, k, 'dimmed');
      hi = mid - 1;
      frames.push({
        slots: clone(slots),
        description: `${val(slots[mid])} 比 ${target} 大，目标一定在左边，右边全部淘汰。`,
      });
    }
  }

  if (!found) {
    frames.push({
      slots: clone(slots),
      description: `范围已经空了，说明 ${target} 根本不在数组里。`,
    });
  }
  return makeTrace(frames, found ? `找到 ${target}` : `${target} 不存在`);
}
