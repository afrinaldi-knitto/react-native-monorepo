import {Platform} from 'react-native';

/** Default mock server port — must match MOCK_PORT in .cursor/mcp.json */
export const MCP_DEV_CAPTURE_PORT = 3001;

/** Console fallback token for rn_vr_watch_capture_on_trigger (mode console/both). */
export const MCP_CAPTURE_READY_LOG_TAG = '[mcp-capture-ready]';

const DEFAULT_CAPTURE_DELAY_MS = 80;

export type McpTriggerCaptureOptions = {
  label?: string;
  category?: string;
  /** Unique per event — server deduplicates by this id */
  triggerId?: string;
  /** Extra ms before server screenshots (UI paint buffer) */
  captureDelayMs?: number;
};

type CapturePayload = {
  label: string;
  category: string;
  trigger_id: string;
  delay_ms: number;
};

let inflightTriggerId: string | null = null;

const generateTriggerId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

const isAndroidEmulator = (): boolean => {
  if (Platform.OS !== 'android') {
    return false;
  }

  const constants = Platform.constants as Record<string, unknown>;
  const model = String(constants.Model ?? '').toLowerCase();
  const fingerprint = String(constants.Fingerprint ?? '').toLowerCase();
  const brand = String(constants.Brand ?? '').toLowerCase();
  const product = String(constants.Product ?? '').toLowerCase();

  return (
    model.includes('emulator') ||
    model.includes('sdk_gphone') ||
    model.includes('sdk google') ||
    fingerprint.includes('generic') ||
    fingerprint.includes('emulator') ||
    product.includes('sdk') ||
    (brand === 'google' && model.includes('sdk'))
  );
};

/**
 * Resolve dev capture URL (no app .env required):
 * - Emulator → 10.0.2.2 (host loopback alias)
 * - Physical device (USB) → 127.0.0.1 via `adb reverse tcp:PORT tcp:PORT` (mock_start sets this up)
 */
export const resolveMcpDevCaptureUrl = (
  port: number = MCP_DEV_CAPTURE_PORT,
): string => {
  const host = isAndroidEmulator() ? '10.0.2.2' : '127.0.0.1';
  return `http://${host}:${port}/api/dev/capture`;
};

const scheduleAfterUiPaint = (callback: () => void): void => {
  requestAnimationFrame(() => {
    requestAnimationFrame(callback);
  });
};

const postCapture = async (
  url: string,
  payload: CapturePayload,
): Promise<void> => {
  const response = await fetch(url, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(
      `MCP dev capture failed (${response.status})${text ? `: ${text.slice(0, 120)}` : ''}`,
    );
  }
};

/**
 * Trigger MCP screenshot after UI paint.
 * Requires api-mock `mock_start` on the host PC (sets up adb reverse for USB devices).
 */
export function mcpTriggerCapture(options?: McpTriggerCaptureOptions): void {
  if (!__DEV__) {
    return;
  }

  const triggerId = options?.triggerId?.trim() || generateTriggerId();

  if (inflightTriggerId === triggerId) {
    return;
  }

  inflightTriggerId = triggerId;

  const url = resolveMcpDevCaptureUrl();
  const payload: CapturePayload = {
    label: options?.label ?? 'dev-capture',
    category: options?.category ?? 'default',
    trigger_id: triggerId,
    delay_ms: Math.min(
      Math.max(options?.captureDelayMs ?? DEFAULT_CAPTURE_DELAY_MS, 0),
      500,
    ),
  };

  scheduleAfterUiPaint(() => {
    void postCapture(url, payload)
      .catch(error => {
        console.warn(
          '[mcp-trigger-capture]',
          error instanceof Error ? error.message : String(error),
          `→ url=${url} (USB device needs mock_start + adb reverse)`,
        );
      })
      .finally(() => {
        if (inflightTriggerId === triggerId) {
          inflightTriggerId = null;
        }
      });
  });
}
