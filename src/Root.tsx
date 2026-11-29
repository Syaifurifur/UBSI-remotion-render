import React from 'react';
import { Composition } from 'remotion';
import { UbsiReels, UbsiReelsProps } from './UbsiReels';

const FPS = 30;

const defaultProps: UbsiReelsProps = {
  nama_kampus: 'UBSI Kampus Contoh',
  kota: 'Jakarta',
  judul_topik: 'Penerimaan Mahasiswa Baru & Beasiswa UBSI',
  wa_pmb: '0812-0000-0000',
  link_pmb: 'https://pmbubsi.id',
  hasAudio: false,
  durationInSeconds: 24,
  slides: [
    {
      slide: 1,
      judul_slide: 'Kuliah Berkualitas Biaya Terjangkau!',
      isi_slide: 'Saatnya wujudkan masa depanmu bersama Universitas Bina Sarana Informatika.',
    },
    {
      slide: 2,
      judul_slide: 'Program Studi Unggulan',
      isi_slide: 'Pilihan kelas Reguler & Karyawan dengan kurikulum berbasis industri digital.',
    },
    {
      slide: 3,
      judul_slide: 'Daftar Sekarang Juga',
      isi_slide: 'Hubungi admin PMB kampus atau akses link pendaftaran resmi UBSI.',
    },
  ],
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="UbsiReels"
      component={UbsiReels}
      durationInFrames={defaultProps.durationInSeconds * FPS}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={defaultProps}
      calculateMetadata={({ props }) => {
        const clampedSeconds = Math.min(90, Math.max(10, Number(props.durationInSeconds) || 30));
        return {
          durationInFrames: Math.round(clampedSeconds * FPS),
        };
      }}
    />
  );
};
