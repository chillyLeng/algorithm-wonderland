// 辗转相除法（欧几里得算法）求最大公约数 GCD

export interface GcdStep {
  a: number;       // 当前较大的数
  b: number;       // 当前较小的数
  q?: number;      // 商 a ÷ b
  r?: number;      // 余数
  description: string;
  done: boolean;
  gcd?: number;
}

export function gcdSteps(aInput: number, bInput: number): GcdStep[] {
  const steps: GcdStep[] = [];
  let a = Math.max(aInput, bInput);
  let b = Math.min(aInput, bInput);

  steps.push({
    a,
    b,
    description: `求 ${aInput} 和 ${bInput} 的最大公约数。先让大的在前：${a}，${b}。`,
    done: false,
  });

  while (b !== 0) {
    const q = Math.floor(a / b);
    const r = a % b;
    steps.push({
      a,
      b,
      q,
      r,
      description: `${a} ÷ ${b} = ${q} 余 ${r}。`,
      done: false,
    });
    if (r === 0) {
      steps.push({
        a: b,
        b: r,
        description: `余数是 0！所以最大公约数就是上一步的 ${b}。`,
        done: true,
        gcd: b,
      });
      return steps;
    }
    const oldA = a;
    const oldB = b;
    a = b;
    b = r;
    steps.push({
      a,
      b,
      description: `余数不是 0，就"把除数变被除数、余数变除数"：${oldA} 和 ${oldB} → ${a} 和 ${b}。`,
      done: false,
    });
  }
  steps.push({ a, b: 0, description: `最大公约数是 ${a}。`, done: true, gcd: a });
  return steps;
}
