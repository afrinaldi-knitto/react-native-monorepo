export type BottomSheetState = "open" | "close" | "cancel";

export interface BottomSheetProps {
  /**
   * Konten yang akan ditampilkan di dalam BottomSheet
   */
  children: React.ReactNode;

  /**
   * Menentukan apakah BottomSheet ditampilkan atau disembunyikan
   */
  isShow: boolean;

  /**
   * Warna background BottomSheet
   * @default "#FFFFFF"
   */
  backgroundColor?: string;

  /**
   * Warna indikator di bagian atas
   * @default "#FFFFFF"
   */
  indicatorColor?: string;

  /**
   * Callback yang dipanggil ketika status BottomSheet berubah
   */
  bottomSheetListener?: (state: BottomSheetState) => void;

  /**
   * Jika true, BottomSheet dapat ditutup dengan tap pada backdrop
   * @default false
   */
  dismissOnBackdropPress?: boolean;

  /**
   * Jika true, gesture panning pada indikator dan backdrop dinonaktifkan
   * @default false
   */
  disabledPanning?: boolean;
}
