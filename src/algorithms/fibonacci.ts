// 斐波那契数列：F(0)=0, F(1)=1, F(n)=F(n-1)+F(n-2)

export interface FibStep {
  values: number[];            // 已经算出的数
  addends?: [number, number];  // 当前参与相加的两个数的下标
  newIndex?: number;           // 新算出的数的下标
  description: string;
}

export function fibonacciSteps(n: number): FibStep[] {
  const steps: FibStep[] = [];
  const values: number[] = [0];
  steps.push({
    values: [...values],
    description: '兔子数列从 0 开始：F(0) = 0。',
  });

  values.push(1);
  steps.push({
    values: [...values],
    newIndex: 1,
    description: 'F(1) = 1。',
  });

  for (let k = 2; k <= n; k++) {
    const a = values[k - 2];
    const b = values[k - 1];
    const sum = a + b;
    steps.push({
      values: [...values],
      addends: [k - 2, k - 1],
      description: `要算 F(${k})，把它前面的两个数相加：${a} + ${b} = ?`,
    });
    values.push(sum);
    steps.push({
      values: [...values],
      newIndex: k,
      addends: [k - 2, k - 1],
      description: `F(${k}) = ${a} + ${b} = ${sum}。`,
    });
  }
  return steps;
}
