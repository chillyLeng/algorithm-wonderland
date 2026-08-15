import type { Trace, Frame } from './types';
import { shuffleIds, newSlots, clone, mark, val, makeTrace } from './utils';

/**
 * 线性查找：从头到尾逐个检查，直到找到目标或找完。
 * @param n      数组长度（元素数值为 1..n 的随机排列）
 * @param target 目标数值（1..n）
 */
export function linearSearch(n: number, target: number): Trace {
  const frames: Frame[] = [];
  const slots = newSlots(shuffleIds(n));
  frames.push({
    slots: clone(slots),
    description: `这里有一排打乱的数字，我们要找出 ${target} 在哪里。`,
  });

  let found = false;
  for (let i = 0; i < n; i++) {
    mark(slots, i, 'compare');
    frames.push({
      slots: clone(slots),
      description: `检查第 ${i + 1} 个数字：${val(slots[i])}，它等于 ${target} 吗？`,
      pointers: [{ slot: i, label: '当前' }],
    });

    if (val(slots[i]) === target) {
      mark(slots, i, 'found');
      for (let k = 0; k < n; k++) if (k !== i) mark(slots, k, 'dimmed');
      frames.push({
        slots: clone(slots),
        description: `🎉 找到了！${target} 就在第 ${i + 1} 个位置。`,
      });
      found = true;
      break;
    }
    // 这个不是目标，标记为已检查过（变淡）
    mark(slots, i, 'dimmed');
  }

  if (!found) {
    frames.push({
      slots: clone(slots),
      description: `从头找到尾，都没有发现 ${target}。`,
    });
  }
  return makeTrace(
    frames,
    found ? `${target} 在第 ${frames.length - 1} 步被找到` : `${target} 不在数组中`,
  );
}
