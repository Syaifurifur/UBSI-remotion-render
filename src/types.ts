export type SceneArchetype =
  | 'hook'
  | 'pipeline'
  | 'step_flow'
  | 'code_terminal'
  | 'waveform'
  | 'checklist_cta'
  | 'follow_outro';

export type MascotPose = 'idle' | 'wave' | 'point' | 'happy' | 'think' | 'thumbsup';

export interface WordTiming {
  text: string;
  startFrame: number;
  endFrame: number;
}

export interface SceneData {
  id: string;
  category: string;
  headline_white: string;
  headline_accent: string;
  archetype: SceneArchetype;
  mascot_pose: MascotPose;
  spoken_text: string;
  items: string[];
  icon?: string;
  item_icons?: string[];
  badge_text?: string;
  cta_button?: string;
  step_number?: number;
  total_steps?: number;
  startFrame: number;
  durationFrames: number;
  words: WordTiming[];
}

export interface DarkExplainerProps {
  nama_kampus: string;
  kota: string;
  judul_topik: string;
  wa_pmb: string;
  link_pmb: string;
  ig_handle: string;
  hasAudio: boolean;
  hasBgm: boolean;
  hasSfx: boolean;
  hasCustomMascot: boolean;
  totalDurationInFrames: number;
  scenes: SceneData[];
}
