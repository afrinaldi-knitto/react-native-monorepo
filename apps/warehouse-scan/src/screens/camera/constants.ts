import { BarcodeFormat } from "@knittotextile/android-camera";

export type CameraPosition = 'back' | 'front';

export const BARCODE_SCAN_FORMATS: BarcodeFormat[] = [
  'QR_CODE',
  'CODE_128',
  'EAN_13',
];

/** Preview resolution for scan on low-end Android (e.g. TC20 / API 24). */
export const BARCODE_PREVIEW_RESOLUTION = '480p' as const;

/** Preview resolution for take photo. */
export const TAKE_PHOTO_PREVIEW_RESOLUTION = '1080p' as const;

export const BARCODE_SCAN_SUCCESS_DELAY_MS = 2000;
export const BARCODE_OVERLAY_STROKE_WIDTH = 2;

/** Library dedup cooldown — keep scan events from flooding before commit. */
export const BARCODE_SCAN_COOLDOWN_MS = 800;

/** Console marker for barcode detect + overlay commit. */
export const BARCODE_SCAN_FREEZE_LOG_TAG = '[barcode-scan-freeze]';
