import {Platform} from 'react-native';

export const AND_SCALE_NAME = 'AND';
export const METTLER_SCALE_NAME = 'METTLER';
export const AVERY_FMT1_SCALE_NAME = 'AVERY FMT-1';

/** connectTimeout di react-native-tcp-socket (ms) */
export const OPEN_TIMEOUT_MS = 3_000;
/** Paksa reset jika isConnecting tidak selesai (ms) */
export const CONNECTING_STUCK_MS = OPEN_TIMEOUT_MS + 2_000;
/** Jeda antar percobaan koneksi TCP di manager */
export const CONNECTION_RETRY_INTERVAL_MS = 3_000;
/** Jeda antar reinitialize per timbangan */
export const HOOK_RECREATE_INTERVAL_MS = 3_000;
/** Maksimum reinitialize per timbangan per kunjungan halaman */
export const HOOK_RECREATE_MAX_ATTEMPTS = 10;
/** Sesi listen manager — cukup untuk siklus hook reinitialize */
export const CONNECTION_LISTEN_DURATION_MS =
  HOOK_RECREATE_MAX_ATTEMPTS * HOOK_RECREATE_INTERVAL_MS + OPEN_TIMEOUT_MS + 5_000;
/** Tanpa data saat terhubung → picu reinitialize */
export const WATCHDOG_TIMEOUT_MS = 3_000;
/** Belum ada data → tunggu sebelum reinitialize pertama */
export const SCALE_DATA_TIMEOUT_MS = 3_000;
/** Jeda antar connect timbangan (hindari overload native TCP) */
export const SCALE_CONNECT_STAGGER_MS = 400;
export const METTLER_WRITE_INTERVAL_MS = 200;
export const LINE_TERMINATOR = '\r\n';
export const STABLE_THRESHOLD = 3;

/** Android: paksa socket lewat WiFi */
export const TCP_SOCKET_INTERFACE =
  Platform.OS === 'android' ? ('wifi' as const) : undefined;
