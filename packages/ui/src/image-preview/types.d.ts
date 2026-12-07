export type ImagePreviewDevCapture = {
  screenName: string;
  zoomPercent: number;
};

export interface ImagePreviewProps {
  /**
   * Mengontrol visibilitas overlay preview.
   */
  visible: boolean;

  /**
   * URI gambar (file:// atau path lokal).
   */
  imageUri: string;

  /**
   * Dipanggil saat tombol close atau Android back.
   */
  onClose: () => void;

  /**
   * Prefix testID root overlay.
   * @default 'image-preview'
   */
  testID?: string;

  /**
   * Optional host hook for tooling (e.g. visual-regression capture).
   * Package stays independent — app may no-op or wire MCP.
   */
  onDevZoomCapture?: (payload: ImagePreviewDevCapture) => void;
}

export type ImagePreviewSize = {
  width: number;
  height: number;
};
