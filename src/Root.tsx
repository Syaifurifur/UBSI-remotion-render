import React from 'react';
import { Composition } from 'remotion';
import { UbsiReels } from './UbsiReels';
import { DarkExplainerProps } from './types';

const FPS = 30;

const defaultProps: DarkExplainerProps = {
  nama_kampus: 'UBSI Kampus Contoh',
  kota: 'Jakarta',
  judul_topik: 'Kelas Karyawan UBSI',
  wa_pmb: '0812-0000-0000',
  link_pmb: 'https://pmbubsi.id',
  ig_handle: '@kuliahbsiaja',
  hasAudio: false,
  hasBgm: false,
  hasSfx: false,
  hasCustomMascot: false,
  totalDurationInFrames: 24 * FPS,
  scenes: [
    {
      id: 'scene-1',
      category: 'INFO KULIAH',
      headline_white: 'KERJA SAMBIL',
      headline_accent: 'KULIAH BISA?',
      archetype: 'hook',
      mascot_pose: 'wave',
      spoken_text: 'Sibuk kerja tapi tetap mau punya gelar sarjana?',
      items: ['Kelas Karyawan UBSI'],
      badge_text: 'JANGAN SALAH PILIH',
      startFrame: 0,
      durationFrames: 8 * FPS,
      words: [],
    },
    {
      id: 'scene-2',
      category: 'LANGKAH 1 DARI 3',
      headline_white: 'JADWAL KULIAH',
      headline_accent: 'FLEKSIBEL',
      archetype: 'pipeline',
      mascot_pose: 'point',
      spoken_text: 'Jadwal kuliah dirancang khusus Jumat sore dan Sabtu.',
      items: [
        'Kuliah Jumat Sore & Sabtu',
        'Sistem Blended Learning',
        'Terakreditasi Unggul',
      ],
      step_number: 1,
      total_steps: 3,
      startFrame: 8 * FPS,
      durationFrames: 8 * FPS,
      words: [],
    },
    {
      id: 'scene-3',
      category: 'PENUTUP',
      headline_white: 'DAFTAR',
      headline_accent: 'SEKARANG!',
      archetype: 'follow_outro',
      mascot_pose: 'happy',
      spoken_text: 'Hubungi admin PMB kampus sekarang juga.',
      items: ['Daftar Online'],
      cta_button: 'Daftar Sekarang',
      startFrame: 16 * FPS,
      durationFrames: 8 * FPS,
      words: [],
    },
  ],
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="UbsiReels"
      component={UbsiReels}
      durationInFrames={defaultProps.totalDurationInFrames}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={defaultProps}
      calculateMetadata={({ props }) => {
        const minFrames = 10 * FPS;
        const maxFrames = 150 * FPS;
        const frames = Number(props.totalDurationInFrames) || defaultProps.totalDurationInFrames;
        return {
          durationInFrames: Math.min(maxFrames, Math.max(minFrames, Math.round(frames))),
        };
      }}
    />
  );
};
