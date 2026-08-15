import type { Playback } from '../algorithms/types';
import { SPEEDS } from '../hooks/usePlayback';

export function Controls({ pb }: { pb: Playback }) {
  return (
    <div className="controls">
      <div className="controls-top">
        <div className="controls-buttons">
          <button className="ctl" onClick={pb.reset} title="重置" aria-label="重置">
            ↺
          </button>
          <button className="ctl" onClick={pb.stepBack} title="上一步" aria-label="上一步">
            ⏮
          </button>
          <button
            className="ctl play"
            onClick={pb.toggle}
            title={pb.playing ? '暂停' : '播放'}
            aria-label={pb.playing ? '暂停' : '播放'}
          >
            {pb.playing ? '⏸' : '▶'}
          </button>
          <button className="ctl" onClick={pb.stepForward} title="下一步" aria-label="下一步">
            ⏭
          </button>
          <button className="ctl" onClick={pb.toEnd} title="跳到结束" aria-label="跳到结束">
            ⏩
          </button>
        </div>
        <div className="controls-step">
          第 <strong>{pb.index + 1}</strong> / {pb.frameCount} 步
        </div>
      </div>

      <input
        className="scrubber"
        type="range"
        min={0}
        max={Math.max(0, pb.frameCount - 1)}
        value={pb.index}
        onChange={(e) => pb.setIndex(Number(e.target.value))}
        aria-label="进度"
      />

      <div className="controls-bottom">
        <span className="controls-label">速度</span>
        <div className="speed-options">
          {SPEEDS.map((s) => (
            <button
              key={s}
              className={`speed${pb.speed === s ? ' active' : ''}`}
              onClick={() => pb.setSpeed(s)}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
