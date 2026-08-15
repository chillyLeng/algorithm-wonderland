// 汉诺塔：把一摞圆盘从 A 柱移到 C 柱，规则：每次只动最上面的一个，且大圆盘不能压在小圆盘上。

export interface HanoiMove {
  from: number; // 源柱 0/1/2
  to: number;   // 目标柱 0/1/2
  disk: number; // 圆盘编号（1 最小，n 最大）
}

const PEG_NAMES = ['A', 'B', 'C'];

export function hanoiMoves(n: number): HanoiMove[] {
  const moves: HanoiMove[] = [];
  const h = (k: number, from: number, to: number, aux: number) => {
    if (k === 0) return;
    h(k - 1, from, aux, to);
    moves.push({ from, to, disk: k });
    h(k - 1, aux, to, from);
  };
  h(n, 0, 2, 1);
  return moves;
}

/** 计算执行到第 `index` 步时三根柱子上圆盘（自上而下）的分布 */
export function pegsAt(moves: HanoiMove[], n: number, index: number): number[][] {
  const pegs: number[][] = [[], [], []];
  for (let d = n; d >= 1; d--) pegs[0].push(d); // 初始：从大到小在 A 柱
  for (let s = 0; s < index; s++) {
    const mv = moves[s];
    const disk = pegs[mv.from].pop();
    if (disk !== undefined) pegs[mv.to].push(disk);
  }
  return pegs;
}

export { PEG_NAMES };
