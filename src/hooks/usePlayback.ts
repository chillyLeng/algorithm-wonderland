import { useCallback, useEffect, useState } from 'react';
import type { Playback } from '../algorithms/types';

export const SPEEDS = [0.5, 1, 1.5, 2, 4, 8];

/**
 * 通用播放控制器：管理当前帧、播放/暂停、倍速、单步、跳转等。
 */
export function usePlayback(frameCount: number, resetKey?: unknown): Playback {
  const [index, setIndexState] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  // 帧数变化或数据重置时归零
  useEffect(() => {
    setIndexState(0);
    setPlaying(false);
  }, [frameCount, resetKey]);

  useEffect(() => {
    if (!playing) return;
    if (frameCount <= 1) {
      setPlaying(false);
      return;
    }
    const delay = Math.max(40, 820 / speed);
    const id = window.setInterval(() => {
      setIndexState((i) => {
        if (i >= frameCount - 1) {
          setPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, delay);
    return () => window.clearInterval(id);
  }, [playing, speed, frameCount]);

  const setIndex = useCallback(
    (i: number) => {
      setPlaying(false);
      setIndexState(Math.max(0, Math.min(frameCount - 1, i)));
    },
    [frameCount],
  );

  const toggle = useCallback(() => {
    setPlaying((p) => {
      if (!p && index >= frameCount - 1) {
        setIndexState(0);
        return true;
      }
      return !p;
    });
  }, [index, frameCount]);

  const stepForward = useCallback(() => {
    setPlaying(false);
    setIndexState((i) => Math.min(frameCount - 1, i + 1));
  }, [frameCount]);

  const stepBack = useCallback(() => {
    setPlaying(false);
    setIndexState((i) => Math.max(0, i - 1));
  }, []);

  const reset = useCallback(() => {
    setPlaying(false);
    setIndexState(0);
  }, []);

  const toEnd = useCallback(() => {
    setPlaying(false);
    setIndexState(frameCount - 1);
  }, [frameCount]);

  return {
    index,
    playing,
    speed,
    frameCount,
    setIndex,
    setSpeed,
    toggle,
    stepForward,
    stepBack,
    reset,
    toEnd,
  };
}
