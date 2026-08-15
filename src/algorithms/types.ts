// 算法可视化框架的核心类型定义

/** 每个柱子的状态，决定它的颜色与含义 */
export type State =
  | 'idle'      // 普通 / 默认
  | 'compare'   // 正在比较
  | 'swap'      // 正在交换
  | 'sorted'    // 已经排好 / 确定
  | 'pivot'     // 基准元素
  | 'found'     // 找到目标
  | 'range'     // 当前搜索/处理范围
  | 'dimmed'    // 暂时不关注（变淡）
  | 'active'    // 当前焦点
  | 'placing';  // 正在放置（归并）

/** 数组中的一个位置：占据该位置的元素 id 与其状态 */
export interface Slot {
  id: number;     // 元素身份 0..n-1，其"数值" = id + 1（保证互不相同、便于追踪）
  state: State;
}

/** 指向某个位置的小标记（如 i、j、mid） */
export interface Pointer {
  slot: number;   // 指向第几个位置（下标）
  label: string;  // 标签文字
  color?: string; // 标记颜色（CSS 颜色）
}

/** 动画的一帧：完整描述这一刻的画面 */
export interface Frame {
  slots: Slot[];          // 长度 n，slots[位置] = 该位置的元素
  description: string;    // 这一步的通俗解释
  pointers?: Pointer[];   // 可选标记
  note?: string;          // 可选附加说明（如比较结果）
  /** 可选：第二行（辅助行），用于归并排序等展示"正在合并的结果" */
  aux?: Slot[];
}

/** 一次完整的动画过程 = 一串帧 */
export interface Trace {
  frames: Frame[];
  /** 动画结束后展示的最终状态（可选） */
  summary?: string;
}

/** 用于播放的通用信息（便于 UI 展示） */
export interface Playback {
  index: number;         // 当前帧下标
  playing: boolean;
  speed: number;         // 倍速
  frameCount: number;
  setIndex: (i: number) => void;
  setSpeed: (s: number) => void;
  toggle: () => void;
  stepForward: () => void;
  stepBack: () => void;
  reset: () => void;
  toEnd: () => void;
}
