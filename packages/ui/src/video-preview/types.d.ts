import type { ReactVideoSource } from 'react-native-video';

/**
 * Alias dari tipe `source` bawaan react-native-video, diekspor ulang agar
 * konsumen komponen ini tidak perlu import langsung dari react-native-video.
 */
export type VideoPreviewSource = ReactVideoSource;

export interface VideoPreviewProps {
  /**
   * Mengontrol visibilitas modal preview.
   */
  visible: boolean;

  /**
   * Sumber video, mengikuti tipe `source` bawaan react-native-video.
   * Contoh: `{uri: 'file://...'}` (lokal), `{uri: 'https://...'}` (remote,
   * termasuk HLS .m3u8 & DASH .mpd), atau `{uri: require('./video.mp4')}`
   * (bundled asset).
   */
  source: VideoPreviewSource;

  /**
   * Dipanggil saat tombol close atau Android back ditekan.
   */
  onClose: () => void;

  /**
   * Prefix testID root modal.
   * @default 'video-preview'
   */
  testID?: string;

  /**
   * Judul opsional ditampilkan di toolbar.
   */
  title?: string;

  /**
   * Apakah video otomatis play saat modal dibuka.
   * @default true
   */
  autoPlay?: boolean;

  /**
   * Apakah video repeat/loop setelah selesai.
   * @default false
   */
  loop?: boolean;

  /**
   * Apakah audio dimute.
   * @default false
   */
  muted?: boolean;

  /**
   * URI gambar poster/thumbnail yang tampil sebelum video siap diputar.
   */
  posterUri?: string;

  /**
   * Mode resize video di dalam container.
   * @default 'contain'
   */
  resizeMode?: 'contain' | 'cover' | 'stretch' | 'none';

  /**
   * Dipanggil ketika terjadi error saat load/playback video.
   */
  onError?: (error: unknown) => void;

  /**
   * Dipanggil ketika video selesai diputar (tidak dipanggil jika `loop` true).
   */
  onEnd?: () => void;
}

export type VideoPreviewPlaybackState = {
  isPaused: boolean;
  hasError: boolean;
};
