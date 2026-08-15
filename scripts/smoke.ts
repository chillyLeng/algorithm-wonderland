// 逻辑冒烟测试：验证各算法生成器输出正确
import { generateRun } from '../src/algorithms/run';
import { hanoiMoves, pegsAt } from '../src/algorithms/hanoi';
import { gcdSteps } from '../src/algorithms/gcd';
import { fibonacciSteps } from '../src/algorithms/fibonacci';

let failed = 0;
function ok(name: string, cond: boolean, extra = '') {
  if (cond) console.log(`  ✓ ${name}`);
  else {
    console.log(`  ✗ ${name} ${extra}`);
    failed++;
  }
}

console.log('排序类（最终应从小到大）:');
for (const id of ['bubble-sort', 'selection-sort', 'insertion-sort', 'quick-sort', 'merge-sort']) {
  const run = generateRun(id, { n: 8 });
  if (run.kind !== 'bar') {
    ok(id, false, 'kind != bar');
    continue;
  }
  const last = run.frames[run.frames.length - 1];
  const sorted = last.slots.every((s, i, a) => i === 0 || a[i - 1].id < s.id);
  ok(`${id} (${run.count} 帧)`, sorted);
}

console.log('查找类:');
for (const id of ['linear-search', 'binary-search']) {
  const target = 5;
  const run = generateRun(id, { n: 10, target });
  const found = run.kind === 'bar' && run.frames.some((f) =>
    f.slots.some((s) => s.state === 'found' && s.id + 1 === target),
  );
  ok(`${id} 找到 ${target}`, found);
}

console.log('斐波那契:');
{
  const steps = fibonacciSteps(10);
  const v = steps[steps.length - 1].values;
  ok('F(10) = 55', v[v.length - 1] === 55, `got ${v[v.length - 1]}`);
  ok('长度 11', v.length === 11);
}

console.log('辗转相除法:');
{
  const pairs: Array<[number, number, number]> = [
    [48, 36, 12],
    [17, 5, 1],
    [100, 10, 10],
    [60, 48, 12],
  ];
  for (const [a, b, g] of pairs) {
    const s = gcdSteps(a, b);
    ok(`gcd(${a},${b}) = ${g}`, s[s.length - 1].gcd === g, `got ${s[s.length - 1].gcd}`);
  }
}

console.log('汉诺塔:');
{
  for (const n of [3, 4, 5]) {
    const moves = hanoiMoves(n);
    ok(`n=${n} 步数 = ${2 ** n - 1}`, moves.length === 2 ** n - 1, `got ${moves.length}`);
    const final = pegsAt(moves, n, moves.length);
    ok(`n=${n} 最终全部在 C 柱`, final[2].length === n && final[0].length === 0 && final[1].length === 0);
    // 每一步后大不压小
    let legal = true;
    for (let s = 1; s <= moves.length; s++) {
      const p = pegsAt(moves, n, s);
      for (const peg of p) {
        // 自下而上：下方(前)必须大于上方(后)
        for (let i = 1; i < peg.length; i++) if (peg[i] >= peg[i - 1]) legal = false;
      }
    }
    ok(`n=${n} 全程合法`, legal);
  }
}

console.log(failed === 0 ? '\n全部通过 ✅' : `\n有 ${failed} 项失败 ❌`);
process.exit(failed === 0 ? 0 : 1);
