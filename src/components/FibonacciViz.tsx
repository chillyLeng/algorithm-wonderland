import type { FibStep } from '../algorithms/fibonacci';

interface Props {
  steps: FibStep[];
  index: number;
}

/** 斐波那契数列可视化：一排卡片 + 计算式 */
export function FibonacciViz({ steps, index }: Props) {
  const cur = steps[Math.min(index, steps.length - 1)];
  const addends = cur.addends;
  const newIdx = cur.newIndex;

  let eqText = '';
  if (addends) {
    const k = addends[1] + 1;
    const a = cur.values[addends[0]];
    const b = cur.values[addends[1]];
    const sum = newIdx != null ? cur.values[newIdx] : null;
    eqText = `F(${k}) = F(${addends[0]}) + F(${addends[1]}) = ${a} + ${b} = ${sum ?? '？'}`;
  }

  return (
    <div className="fib-stage">
      <div className="fib-cards">
        {cur.values.map((v, i) => {
          const isAddend = addends?.includes(i);
          const isNew = newIdx === i;
          return (
            <div
              key={i}
              className={`fib-card${isAddend ? ' is-addend' : ''}${isNew ? ' is-new' : ''}`}
            >
              <span className="fib-idx">F({i})</span>
              <span className="fib-num">{v}</span>
            </div>
          );
        })}
      </div>
      <div className={`fib-eq${addends ? ' show' : ''}`}>
        {eqText && (
          <span className="fib-eq-text" key={eqText}>
            {eqText}
          </span>
        )}
      </div>
    </div>
  );
}
