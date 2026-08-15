import type { GcdStep } from '../algorithms/gcd';

interface Props {
  steps: GcdStep[];
  index: number;
}

/** 辗转相除法可视化：数字卡片 + 除法算式 + 分段长条 */
export function GcdViz({ steps, index }: Props) {
  const cur = steps[Math.min(index, steps.length - 1)];
  return (
    <div className="gcd-stage">
      {cur.done ? (
        <div className="gcd-done">
          🎉 最大公约数是 <strong>{cur.gcd}</strong>
        </div>
      ) : (
        <div className="gcd-nums">
          <div className="gcd-chip big">{cur.a}</div>
          <div className="gcd-sign">÷</div>
          <div className="gcd-chip">{cur.b}</div>
          <div className="gcd-sign">=</div>
          <div className="gcd-chip q">{cur.q ?? '？'}</div>
          <div className="gcd-rem">
            余 <span className="gcd-rem-num">{cur.r ?? '？'}</span>
          </div>
        </div>
      )}
      {!cur.done && cur.q != null && cur.q > 0 && (
        <GcdBar a={cur.a} b={cur.b} q={cur.q} r={cur.r ?? 0} />
      )}
    </div>
  );
}

function GcdBar({ a, b, q, r }: { a: number; b: number; q: number; r: number }) {
  if (q > 14) return null;
  const segs: number[] = [];
  for (let i = 0; i < q; i++) segs.push(b);
  if (r > 0) segs.push(r);
  return (
    <div className="gcd-bar-wrap">
      <div className="gcd-bar">
        {segs.map((s, i) => (
          <div
            key={i}
            className={`gcd-seg${r > 0 && i === segs.length - 1 ? ' rem' : ''}`}
            style={{ flexGrow: s }}
          >
            {s}
          </div>
        ))}
      </div>
      <div className="gcd-bar-caption">
        {a} = {q} × {b} {r > 0 ? `+ ${r}` : ''}
      </div>
    </div>
  );
}
