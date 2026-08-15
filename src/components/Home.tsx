import type { CSSProperties } from 'react';
import { ALGORITHMS, type AlgorithmMeta } from '../data/algorithms';

const CATEGORIES = ['查找', '排序', '递归与数学'];

export function Home({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <div className="home">
      <header className="hero">
        <div className="hero-badge">🎓 初中生友好 · 零基础也能懂</div>
        <h1>经典算法乐园</h1>
        <p className="hero-sub">
          10 个经典算法，配文字讲解 + 丝滑动画 + 亲手互动，一看就懂、一玩就会。
        </p>
        <div className="hero-stats">
          <span>
            🔟 <strong>10</strong> 个算法
          </span>
          <span>
            🎬 <strong>动画</strong>演示
          </span>
          <span>
            🕹️ <strong>互动</strong>操作
          </span>
        </div>
      </header>

      {CATEGORIES.map((cat) => (
        <section key={cat} className="cat-section">
          <h2 className="cat-title">{cat}</h2>
          <div className="grid">
            {ALGORITHMS.filter((a) => a.category === cat).map((a) => (
              <Card key={a.id} algo={a} onOpen={onOpen} />
            ))}
          </div>
        </section>
      ))}

      <footer className="footer">
        用动画看懂算法 · 点击任意卡片开始探索 🚀
      </footer>
    </div>
  );
}

function Card({ algo, onOpen }: { algo: AlgorithmMeta; onOpen: (id: string) => void }) {
  return (
    <button
      className="card"
      onClick={() => onOpen(algo.id)}
      style={{ '--c1': algo.gradient[0], '--c2': algo.gradient[1] } as CSSProperties}
    >
      <div className="card-emoji">{algo.emoji}</div>
      <h2>{algo.name}</h2>
      <p className="card-en">{algo.en}</p>
      <p className="card-tagline">{algo.tagline}</p>
      <div className="card-meta">
        <span className="chip">{algo.category}</span>
        <span className="stars" title="难度">
          {'★'.repeat(algo.difficulty)}
          {'☆'.repeat(3 - algo.difficulty)}
        </span>
      </div>
    </button>
  );
}
