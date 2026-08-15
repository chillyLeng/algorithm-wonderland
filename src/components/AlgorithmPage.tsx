import { useMemo, useState } from 'react';
import type { AlgorithmMeta } from '../data/algorithms';
import { generateRun, defaultConfig, describe, type Run, type RunConfig } from '../algorithms/run';
import { usePlayback } from '../hooks/usePlayback';
import { BarVisualizer } from './BarVisualizer';
import { FibonacciViz } from './FibonacciViz';
import { GcdViz } from './GcdViz';
import { HanoiViz } from './HanoiViz';
import { Controls } from './Controls';
import { STATE_COLOR, STATE_LABEL } from '../algorithms/palette';

const SORT_IDS = new Set(['bubble-sort', 'selection-sort', 'insertion-sort', 'quick-sort', 'merge-sort']);

export function AlgorithmPage({ meta, onBack }: { meta: AlgorithmMeta; onBack: () => void }) {
  const [cfg, setCfg] = useState<RunConfig>(() => defaultConfig(meta.id));
  const [nonce, setNonce] = useState(0);
  const run = useMemo(() => generateRun(meta.id, cfg), [meta.id, cfg, nonce]);
  const pb = usePlayback(run.count, `${meta.id}:${nonce}`);
  const description = describe(run, pb.index);
  const stars = '★'.repeat(meta.difficulty) + '☆'.repeat(3 - meta.difficulty);

  const update = (next: RunConfig) => {
    setCfg(next);
    setNonce((n) => n + 1);
  };
  const reshuffle = () => setNonce((n) => n + 1);

  return (
    <div className="page">
      <header className="page-head">
        <button className="back" onClick={onBack}>
          ← 返回
        </button>
        <div className="page-title">
          <span className="page-emoji">{meta.emoji}</span>
          <h1>{meta.name}</h1>
          <span className="page-en">{meta.en}</span>
        </div>
        <div className="page-tags">
          <span className="chip">{meta.category}</span>
          <span className="chip difficulty" title="难度">
            {stars}
          </span>
        </div>
      </header>

      <main className="page-body">
        <section className="explain">
          <h2>这是什么？</h2>
          <p className="what">{meta.what}</p>
          <div className="analogy">
            <span className="analogy-icon">💡</span>
            <p>{meta.analogy}</p>
          </div>

          <h2>怎么做？</h2>
          <ol className="steps">
            {meta.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>

          <h2>效率怎么样？</h2>
          <div className="complexity">
            <div className="cx-card">
              <span>时间复杂度</span>
              <strong>{meta.complexity.time}</strong>
              <small>{meta.complexity.timeDetail}</small>
            </div>
            <div className="cx-card">
              <span>空间复杂度</span>
              <strong>{meta.complexity.space}</strong>
              <small>额外占用的内存</small>
            </div>
          </div>

          <p className="funfact">🤓 {meta.funFact}</p>
        </section>

        <section className="visual">
          <ConfigPanel meta={meta} cfg={cfg} onChange={update} onShuffle={reshuffle} />
          <div className="stage">{renderViz(run, pb.index)}</div>
          <div className="desc">{description}</div>
          <Controls pb={pb} />
          {run.kind === 'bar' && <Legend />}
        </section>
      </main>
    </div>
  );
}

function renderViz(run: Run, index: number) {
  switch (run.kind) {
    case 'bar':
      return <BarVisualizer frames={run.frames} index={index} />;
    case 'fib':
      return <FibonacciViz steps={run.steps} index={index} />;
    case 'gcd':
      return <GcdViz steps={run.steps} index={index} />;
    case 'hanoi':
      return <HanoiViz moves={run.moves} n={run.n} index={index} />;
  }
}

function ConfigPanel({
  meta,
  cfg,
  onChange,
  onShuffle,
}: {
  meta: AlgorithmMeta;
  cfg: RunConfig;
  onChange: (c: RunConfig) => void;
  onShuffle: () => void;
}) {
  if (SORT_IDS.has(meta.id)) {
    return (
      <div className="config">
        <Slider
          label="数据个数"
          min={4}
          max={16}
          value={cfg.n}
          onChange={(v) => onChange({ ...cfg, n: v })}
        />
        <button className="btn" onClick={onShuffle}>
          🎲 重新打乱
        </button>
      </div>
    );
  }

  if (meta.id === 'linear-search' || meta.id === 'binary-search') {
    return (
      <div className="config">
        <Slider
          label="数据个数"
          min={6}
          max={16}
          value={cfg.n}
          onChange={(v) => onChange({ ...cfg, n: v, target: Math.min(cfg.target ?? 1, v) })}
        />
        <Slider
          label="目标数字"
          min={1}
          max={cfg.n}
          value={cfg.target ?? 1}
          onChange={(v) => onChange({ ...cfg, target: v })}
        />
        <button className="btn" onClick={onShuffle}>
          🎲 换一批数据
        </button>
      </div>
    );
  }

  if (meta.id === 'fibonacci') {
    return (
      <div className="config">
        <Slider
          label="算到第几项 F(n)"
          min={2}
          max={14}
          value={cfg.n}
          onChange={(v) => onChange({ ...cfg, n: v })}
        />
      </div>
    );
  }

  if (meta.id === 'euclidean-gcd') {
    const a = cfg.a ?? 48;
    const b = cfg.b ?? 36;
    return (
      <div className="config">
        <Slider label="第一个数 a" min={2} max={120} value={a} onChange={(v) => onChange({ ...cfg, a: v })} />
        <Slider label="第二个数 b" min={2} max={120} value={b} onChange={(v) => onChange({ ...cfg, b: v })} />
        <button
          className="btn"
          onClick={() => onChange({ ...cfg, a: rand(2, 120), b: rand(2, 120) })}
        >
          🎲 随机一对数
        </button>
      </div>
    );
  }

  if (meta.id === 'hanoi') {
    return (
      <div className="config">
        <Slider label="圆盘个数" min={3} max={6} value={cfg.n} onChange={(v) => onChange({ ...cfg, n: v })} />
      </div>
    );
  }

  return null;
}

function Slider({
  label,
  min,
  max,
  value,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="slider">
      <span className="slider-label">
        {label}：<strong>{value}</strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function Legend() {
  const items: Array<keyof typeof STATE_LABEL> = [
    'compare',
    'swap',
    'sorted',
    'found',
    'pivot',
    'range',
    'dimmed',
    'active',
    'placing',
  ];
  return (
    <div className="legend">
      {items.map((s) => (
        <span key={s} className="legend-item">
          <i style={{ background: STATE_COLOR[s] }} />
          {STATE_LABEL[s]}
        </span>
      ))}
    </div>
  );
}
