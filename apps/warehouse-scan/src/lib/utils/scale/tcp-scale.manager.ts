import TcpSocket from 'react-native-tcp-socket';
import { NativeModules } from 'react-native';
import Decimal from 'decimal.js';
import {
  CONNECTING_STUCK_MS,
  CONNECTION_LISTEN_DURATION_MS,
  CONNECTION_RETRY_INTERVAL_MS,
  LINE_TERMINATOR,
  METTLER_SCALE_NAME,
  METTLER_WRITE_INTERVAL_MS,
  OPEN_TIMEOUT_MS,
  SCALE_CONNECT_STAGGER_MS,
  STABLE_THRESHOLD,
  TCP_SOCKET_INTERFACE,
  WATCHDOG_TIMEOUT_MS,
} from '@/lib/variables/scale';
import { gramsToKgDisplay } from './format-weight-display';
import { parseWeightData } from './parse-weight';
import { ConnectionConfig, Snapshot, SnapshotsMap } from '@/types/scale';

const tcpConnectionKey = (host: string, port: number | undefined): string =>
  port !== undefined ? `${host}:${port}` : host;

type TcpClient = ReturnType<typeof TcpSocket.createConnection>;
type NotifyManager = () => void;

const SOCKET_DESTROY_FALLBACK_MS = 1_000;

const delay = (ms: number): Promise<void> =>
  new Promise(resolve => {
    setTimeout(resolve, ms);
  });

const isTcpSocketAvailable = (): boolean => {
  return NativeModules.TcpSockets != null;
};

const decodeSocketChunk = (data: string | Uint8Array): string => {
  if (typeof data === 'string') {
    return data;
  }

  let result = '';
  for (let i = 0; i < data.length; i += 1) {
    result += String.fromCharCode(data[i]);
  }
  return result;
};

const buildTcpConnectOptions = (host: string, port: number) => ({
  host,
  port,
  reuseAddress: true,
  connectTimeout: OPEN_TIMEOUT_MS,
  ...(TCP_SOCKET_INTERFACE ? { interface: TCP_SOCKET_INTERFACE } : {}),
});

const emptySnapshot = (config: ConnectionConfig): Snapshot => ({
  id: config.id,
  label: config.label ?? config.id,
  weightGram: null,
  stableStat: 'us',
  dataLoss: false,
  isConnected: false,
  isConnecting: false,
  isListening: false,
  connectionError: null,
  displayWeight: gramsToKgDisplay(null),
});

class ScaleConnection {
  readonly config: ConnectionConfig;

  private socket: TcpClient | null = null;
  private socketGeneration = 0;
  private weightGram: Decimal | null = null;
  private stableCount = 0;
  private dataLoss = false;
  private isConnected = false;
  private isConnecting = false;
  private isListening = false;
  private connectionError: string | null = null;
  private lineBuffer = '';
  private dataReceivedInWindow = false;
  private mettlerWriteInterval: ReturnType<typeof setInterval> | null = null;
  private watchdogInterval: ReturnType<typeof setInterval> | null = null;
  private listenEndTimer: ReturnType<typeof setTimeout> | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private listenWindowDeadline = 0;
  private listenSessionId = 0;
  private stopPromise: Promise<void> | null = null;
  private isScreenAttached = false;
  private reinitializeInFlight = false;

  constructor(
    config: ConnectionConfig,
    private readonly notifyManager: NotifyManager,
  ) {
    this.config = config;
  }

  get id(): string {
    return this.config.id;
  }

  get endpointKey(): string {
    return tcpConnectionKey(this.config.host, this.config.port);
  }

  buildSnapshot(): Snapshot {
    return {
      id: this.config.id,
      label: this.config.label ?? this.config.id,
      weightGram: this.weightGram?.toNumber() ?? null,
      stableStat: this.stableCount >= STABLE_THRESHOLD ? 'st' : 'us',
      dataLoss: this.dataLoss,
      isConnected: this.isConnected,
      isConnecting: this.isConnecting,
      isListening: this.isListening,
      connectionError: this.connectionError,
      displayWeight: this.dataLoss
        ? gramsToKgDisplay(null)
        : gramsToKgDisplay(this.weightGram),
    };
  }

  attachToScreen(): void {
    this.isScreenAttached = true;

    if (this.isConnected && this.hasOpenSocket()) {
      this.startMettlerWriteInterval();
      this.startWatchdogInterval();
    }

    this.notify();
  }

  private notify = () => {
    if (!this.isScreenAttached) {
      return;
    }
    this.notifyManager();
  };

  private clearListenTimers = () => {
    if (this.listenEndTimer) {
      clearTimeout(this.listenEndTimer);
      this.listenEndTimer = null;
    }
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
  };

  private refreshListenWindowDeadline = () => {
    this.listenWindowDeadline = Date.now() + CONNECTION_LISTEN_DURATION_MS;
  };

  private clearMettlerWriteInterval = () => {
    if (this.mettlerWriteInterval) {
      clearInterval(this.mettlerWriteInterval);
      this.mettlerWriteInterval = null;
    }
  };

  private stopWatchdogInterval = () => {
    if (this.watchdogInterval) {
      clearInterval(this.watchdogInterval);
      this.watchdogInterval = null;
    }
  };

  private resetWeightState = () => {
    this.lineBuffer = '';
    this.weightGram = null;
    this.stableCount = 0;
    this.dataReceivedInWindow = false;
    this.dataLoss = false;
  };

  private resetConnectionFlags = () => {
    this.isConnected = false;
    this.isConnecting = false;
  };

  private startWatchdogInterval = () => {
    if (this.watchdogInterval || !this.isScreenAttached) {
      return;
    }

    this.watchdogInterval = setInterval(() => {
      if (!this.socket || this.socket.destroyed) {
        return;
      }

      if (!this.dataReceivedInWindow) {
        if (this.isConnected && this.isScreenAttached) {
          console.log(
            `[tcp-scale:${this.id}] watchdog: connected tanpa data, reinitialize`,
          );
          void this.reinitializeConnection();
          return;
        }

        this.dataLoss = true;
        this.weightGram = null;
        this.stableCount = 0;
        this.notify();
      }

      this.dataReceivedInWindow = false;
    }, WATCHDOG_TIMEOUT_MS);
  };

  private startMettlerWriteInterval = () => {
    this.clearMettlerWriteInterval();

    if (!this.isScreenAttached) {
      return;
    }

    const isMettler =
      this.config.merk_timbangan?.toLowerCase() ===
      METTLER_SCALE_NAME.toLowerCase();

    if (!isMettler) {
      return;
    }

    this.mettlerWriteInterval = setInterval(() => {
      if (this.socket && !this.socket.destroyed) {
        this.socket.write('SI\r\n');
      }
    }, METTLER_WRITE_INTERVAL_MS);
  };

  private writeMettlerPoll = (client: TcpClient) => {
    const isMettler =
      this.config.merk_timbangan?.toLowerCase() ===
      METTLER_SCALE_NAME.toLowerCase();

    if (isMettler && !client.destroyed) {
      client.write('SI\r\n');
    }
  };

  private handleIncomingLine = (line: string) => {
    try {
      const { stableStatus, weight } = parseWeightData(
        line,
        this.config.merk_timbangan,
      );

      if (stableStatus === 'st') {
        if (this.stableCount < STABLE_THRESHOLD) {
          this.stableCount += 1;
        }
      } else if (stableStatus === 'us') {
        this.stableCount = 0;
      } else if (weight?.toString() === this.weightGram?.toString()) {
        if (this.stableCount < STABLE_THRESHOLD) {
          this.stableCount += 1;
        }
      } else {
        this.stableCount = 0;
      }

      this.weightGram = weight;
      this.dataReceivedInWindow = true;

      if (this.dataLoss) {
        this.dataLoss = false;
      }

      this.notify();
    } catch {
      console.debug(`[tcp-scale:${this.id}] parse skipped:`, line);
    }
  };

  private handleSocketData = (data: string | Uint8Array) => {
    const chunk = decodeSocketChunk(data);
    this.lineBuffer += chunk;

    const lines = this.lineBuffer.split(LINE_TERMINATOR);
    this.lineBuffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed) {
        this.handleIncomingLine(trimmed);
      }
    }
  };

  /** Tutup socket pakai destroy() sesuai README — tanpa removeAllListeners prematur */
  private teardownSocket = (): Promise<void> => {
    const activeSocket = this.socket;
    this.socket = null;
    this.socketGeneration += 1;

    if (!activeSocket || activeSocket.destroyed) {
      return Promise.resolve();
    }

    return new Promise(resolve => {
      const done = () => resolve();

      activeSocket.once('close', done);

      try {
        activeSocket.destroy();
      } catch (err: unknown) {
        console.error(
          `[tcp-scale:${this.id}] destroy error:`,
          (err as Error)?.message,
        );
        done();
        return;
      }

      setTimeout(done, SOCKET_DESTROY_FALLBACK_MS);
    });
  };

  private handleSocketClosed = (fromGeneration: number) => {
    if (fromGeneration !== this.socketGeneration) {
      return;
    }

    if (!this.isListening) {
      return;
    }

    console.log(`[tcp-scale:${this.id}] handleSocketClosed`, {
      isListening: this.isListening,
      isConnected: this.isConnected,
    });

    const shouldRetry = this.isListening;

    this.clearMettlerWriteInterval();
    this.stopWatchdogInterval();
    this.clearListenTimers();
    this.refreshListenWindowDeadline();
    this.resetWeightState();
    this.resetConnectionFlags();

    void this.teardownSocket().then(() => {
      this.notify();

      if (!shouldRetry || !this.isListening) {
        console.log(`[tcp-scale:${this.id}] no reconnect after close`);
        return;
      }

      if (this.isScreenAttached) {
        console.log(
          `[tcp-scale:${this.id}] disconnect on screen — reinitializeConnection`,
        );
        void this.reinitializeConnection();
        return;
      }

      console.log(`[tcp-scale:${this.id}] schedule reconnect after close`);
      this.beginListenWindow();
      this.scheduleConnectRetry();
    });
  };

  private failListenWindow = (message: string) => {
    this.isConnecting = false;
    this.clearListenTimers();

    if (this.isScreenAttached) {
      console.log(
        `[tcp-scale:${this.id}] listen window exhausted on screen — reinitialize`,
        message,
      );
      this.connectionError = null;
      void this.reinitializeConnection();
      return;
    }

    this.isListening = false;
    this.connectionError = message;

    void this.teardownSocket().then(() => {
      this.notify();
    });
  };

  private beginListenWindow = () => {
    this.clearListenTimers();
    this.connectionError = null;
    this.refreshListenWindowDeadline();
    const sessionId = this.listenSessionId;
    const label = this.config.label ?? this.config.id;

    this.listenEndTimer = setTimeout(() => {
      if (sessionId !== this.listenSessionId) {
        return;
      }
      if (this.isListening && !this.isConnected) {
        if (this.isScreenAttached) {
          console.log(
            `[tcp-scale:${this.id}] listenEndTimer on screen — reinitialize`,
          );
          void this.reinitializeConnection();
          return;
        }
        this.failListenWindow(`${label}: tidak dapat terhubung`);
      }
    }, CONNECTION_LISTEN_DURATION_MS);
  };

  private scheduleConnectRetry = () => {
    if (!this.isListening || this.isConnected || this.isConnecting) {
      console.debug(
        `[tcp-scale:${this.id}] scheduleConnectRetry skipped`,
        {
          isListening: this.isListening,
          isConnected: this.isConnected,
          isConnecting: this.isConnecting,
        },
      );
      return;
    }

    if (Date.now() >= this.listenWindowDeadline) {
      const label = this.config.label ?? this.config.id;
      this.failListenWindow(`${label}: tidak dapat terhubung`);
      return;
    }

    const sessionId = this.listenSessionId;
    const retryDelay = Math.min(
      CONNECTION_RETRY_INTERVAL_MS,
      this.listenWindowDeadline - Date.now(),
    );

    this.retryTimer = setTimeout(() => {
      if (sessionId !== this.listenSessionId) {
        return;
      }
      console.log(`[tcp-scale:${this.id}] retry connect`, this.endpointKey);
      void this.runConnectAttempt();
    }, retryDelay);
  };

  private attemptSingleConnect = (): Promise<{
    success: boolean;
    error?: string;
  }> => {
    return new Promise(resolve => {
      const generation = ++this.socketGeneration;
      const connectSessionId = this.listenSessionId;
      let settled = false;
      let connectingStuckTimer: ReturnType<typeof setTimeout> | null = null;

      const clearConnectingStuckTimer = () => {
        if (connectingStuckTimer) {
          clearTimeout(connectingStuckTimer);
          connectingStuckTimer = null;
        }
      };

      const settle = (result: { success: boolean; error?: string }) => {
        if (settled || generation !== this.socketGeneration) {
          return;
        }
        settled = true;
        clearConnectingStuckTimer();
        resolve(result);
      };

      if (!this.isListening) {
        this.isConnecting = false;
        settle({ success: false, error: 'Not listening' });
        return;
      }

      this.isConnecting = true;

      connectingStuckTimer = setTimeout(() => {
        if (settled || generation !== this.socketGeneration) {
          return;
        }
        if (connectSessionId !== this.listenSessionId) {
          return;
        }

        console.log(
          `[tcp-scale:${this.id}] connecting stuck — force reset`,
          this.endpointKey,
        );
        this.isConnecting = false;
        void this.teardownSocket().then(() => {
          this.notify();
          settle({ success: false, error: 'Connecting stuck' });
        });
      }, CONNECTING_STUCK_MS);

      try {
        const client = TcpSocket.createConnection(
          buildTcpConnectOptions(this.config.host, this.config.port),
          () => {
            if (generation !== this.socketGeneration || !this.isListening) {
              return;
            }

            this.isConnecting = false;
            this.isConnected = true;
            this.connectionError = null;
            this.clearListenTimers();
            this.refreshListenWindowDeadline();
            this.writeMettlerPoll(client);

            if (this.isScreenAttached) {
              this.startMettlerWriteInterval();
              this.startWatchdogInterval();
            }

            this.notify();
            settle({ success: true });
          },
        );

        this.socket = client;

        client.on('data', (data: string | Uint8Array) => {
          if (generation !== this.socketGeneration) {
            return;
          }
          this.handleSocketData(data);
        });

        client.on('error', (err: Error) => {
          if (generation !== this.socketGeneration) {
            return;
          }

          console.debug(`[tcp-scale:${this.id}] socket error:`, err.message);

          if (!settled) {
            this.isConnecting = false;
            void this.teardownSocket().then(() => {
              this.notify();
              settle({ success: false, error: err.message });
            });
            return;
          }

          this.handleSocketClosed(generation);
        });

        client.on('close', () => {
          if (generation !== this.socketGeneration) {
            return;
          }

          if (!settled) {
            this.isConnecting = false;
            this.socket = null;
            this.socketGeneration += 1;
            this.notify();
            settle({ success: false, error: 'Connection closed' });
            return;
          }

          this.handleSocketClosed(generation);
        });
      } catch (error: unknown) {
        const message =
          (error as Error)?.message ?? 'Gagal membuat koneksi TCP timbangan';
        console.error(`[tcp-scale:${this.id}] connect setup error:`, message);
        this.isConnecting = false;
        settle({ success: false, error: message });
      }
    });
  };

  private runConnectAttempt = async () => {
    if (!this.isListening || this.isConnected || this.isConnecting) {
      return;
    }

    if (Date.now() >= this.listenWindowDeadline) {
      const label = this.config.label ?? this.config.id;
      this.failListenWindow(`${label}: tidak dapat terhubung`);
      return;
    }

    await this.waitForStop();

    if (!this.isListening || this.isConnected || this.isConnecting) {
      return;
    }

    console.log(`[tcp-scale:${this.id}] runConnectAttempt`, this.endpointKey);

    this.isConnecting = true;
    this.connectionError = null;
    this.notify();

    if (this.socket) {
      await this.teardownSocket();
    }

    const result = await this.attemptSingleConnect();

    if (!this.isListening) {
      console.log(`[tcp-scale:${this.id}] connect aborted (stopped listening)`);
      return;
    }

    if (result.success) {
      console.log(`[tcp-scale:${this.id}] connected`, this.endpointKey);
      return;
    }

    console.log(`[tcp-scale:${this.id}] connect failed:`, result.error);

    if (Date.now() >= this.listenWindowDeadline) {
      const label = this.config.label ?? this.config.id;
      this.failListenWindow(
        result.error ?? `${label}: tidak dapat terhubung`,
      );
      return;
    }

    this.scheduleConnectRetry();
  };

  async startListening(): Promise<{ success: boolean; error?: string }> {
    await this.waitForStop();

    if (!isTcpSocketAvailable()) {
      const error =
        'Modul TCP belum tersedia. Rebuild aplikasi Android setelah install react-native-tcp-socket.';
      console.error(`[tcp-scale:${this.id}]`, error);
      this.connectionError = error;
      this.notify();
      return { success: false, error };
    }

    if (
      this.isListening &&
      this.isConnected &&
      this.socket &&
      !this.socket.destroyed
    ) {
      if (this.isScreenAttached) {
        this.startMettlerWriteInterval();
        this.startWatchdogInterval();
      }

      this.connectionError = null;
      this.notify();
      return { success: true };
    }

    if (this.isListening && (this.isConnecting || this.retryTimer)) {
      console.log(`[tcp-scale:${this.id}] startListening: connect in progress`);
      return { success: true };
    }

    console.log(`[tcp-scale:${this.id}] startListening`, this.endpointKey);

    this.listenSessionId += 1;
    this.isListening = true;
    this.connectionError = null;
    this.clearListenTimers();
    this.notify();

    this.beginListenWindow();
    void this.runConnectAttempt();

    return { success: true };
  }

  stopListening(): Promise<void> {
    if (this.stopPromise) {
      console.log(
        `[tcp-scale:${this.id}] stopListening: reuse in-flight`,
        this.endpointKey,
      );
      return this.stopPromise;
    }

    console.log(`[tcp-scale:${this.id}] stopListening`, this.endpointKey);

    this.listenSessionId += 1;
    this.isListening = false;
    this.connectionError = null;
    this.clearListenTimers();
    this.clearMettlerWriteInterval();
    this.stopWatchdogInterval();
    this.resetWeightState();
    this.resetConnectionFlags();

    const stopPromise = this.teardownSocket().then(() => {
      console.log(`[tcp-scale:${this.id}] stopListening done`, this.endpointKey);
      this.notify();
    });

    this.stopPromise = stopPromise;
    pendingStops.set(this.id, stopPromise);

    return stopPromise.finally(() => {
      if (this.stopPromise === stopPromise) {
        this.stopPromise = null;
      }
      if (pendingStops.get(this.id) === stopPromise) {
        pendingStops.delete(this.id);
      }
    });
  }

  waitForStop(): Promise<void> {
    return this.stopPromise ?? Promise.resolve();
  }

  hasOpenSocket(): boolean {
    return this.socket != null && !this.socket.destroyed;
  }

  /** Inisialisasi ulang — sama seperti masuk halaman timbangan */
  async reinitializeConnection(): Promise<void> {
    if (!this.isScreenAttached || this.reinitializeInFlight) {
      return;
    }

    this.reinitializeInFlight = true;

    try {
      console.log(
        `[tcp-scale:${this.id}] reinitializeConnection`,
        this.endpointKey,
      );

      this.listenSessionId += 1;
      this.isListening = true;
      this.connectionError = null;
      this.clearListenTimers();
      this.clearMettlerWriteInterval();
      this.stopWatchdogInterval();
      this.resetWeightState();
      this.resetConnectionFlags();

      await this.teardownSocket();
      this.notify();

      this.beginListenWindow();
      await this.runConnectAttempt();
    } finally {
      this.reinitializeInFlight = false;
    }
  }
}

type ManagerListener = (snapshots: SnapshotsMap) => void;

const connections = new Map<string, ScaleConnection>();
const listeners = new Set<ManagerListener>();
const pendingStops = new Map<string, Promise<void>>();

const buildSnapshotsMap = (): SnapshotsMap => {
  const map: SnapshotsMap = {};
  for (const [id, connection] of connections) {
    map[id] = connection.buildSnapshot();
  }
  return map;
};

const notifyListeners = () => {
  const snapshots = buildSnapshotsMap();
  for (const listener of listeners) {
    listener(snapshots);
  }
};

const validateConfigs = (
  configs: ConnectionConfig[],
): { valid: boolean; error?: string } => {
  const seenIds = new Set<string>();
  const seenEndpoints = new Set<string>();

  for (const config of configs) {
    if (!config.id?.trim()) {
      return { valid: false, error: 'Setiap timbangan wajib memiliki id' };
    }
    if (seenIds.has(config.id)) {
      return { valid: false, error: `Id timbangan duplikat: ${config.id}` };
    }
    seenIds.add(config.id);

    const endpoint = tcpConnectionKey(config.host, config.port);
    if (seenEndpoints.has(endpoint)) {
      return {
        valid: false,
        error: `Endpoint TCP duplikat ${endpoint} — gunakan port berbeda per koneksi`,
      };
    }
    seenEndpoints.add(endpoint);
  }

  return { valid: true };
};

const getOrCreateConnection = (
  config: ConnectionConfig,
): ScaleConnection => {
  const existing = connections.get(config.id);
  if (existing) {
    return existing;
  }

  const connection = new ScaleConnection(config, notifyListeners);
  connections.set(config.id, connection);
  console.log(`[tcp-scale] create connection instance: ${config.id}`);
  return connection;
};

export const subscribe = (listener: ManagerListener): (() => void) => {
  listeners.add(listener);
  const snapshots = buildSnapshotsMap();
  if (Object.keys(snapshots).length > 0) {
    listener(snapshots);
  }

  return () => {
    listeners.delete(listener);
  };
};

export const waitForScaleStops = (scaleIds: string[]): Promise<void> => {
  return Promise.all(
    scaleIds.map(async scaleId => {
      const connection = connections.get(scaleId);
      if (connection) {
        await connection.waitForStop();
      }
      const pending = pendingStops.get(scaleId);
      if (pending) {
        await pending;
      }
    }),
  ).then(() => { });
};

export const getSnapshots = (): SnapshotsMap => buildSnapshotsMap();

type AttachScalesOptions = {
  shouldContinue?: () => boolean;
};

export const attachScales = async (
  configs: ConnectionConfig[],
  options?: AttachScalesOptions,
): Promise<{ success: boolean; error?: string }> => {
  const validation = validateConfigs(configs);
  if (!validation.valid) {
    return { success: false, error: validation.error };
  }

  if (!isTcpSocketAvailable()) {
    const error =
      'Modul TCP belum tersedia. Rebuild aplikasi Android setelah install react-native-tcp-socket.';
    return { success: false, error };
  }

  console.log(
    '[tcp-scale] attachScales',
    configs.map(config => config.id),
  );

  for (let index = 0; index < configs.length; index += 1) {
    if (options?.shouldContinue && !options.shouldContinue()) {
      console.log('[tcp-scale] attachScales aborted — screen no longer focused');
      return { success: true };
    }

    const config = configs[index];
    const connection = getOrCreateConnection(config);
    connection.attachToScreen();
    console.log(`[tcp-scale:${config.id}] attach: startListening`);
    await connection.startListening();

    if (options?.shouldContinue && !options.shouldContinue()) {
      console.log(
        '[tcp-scale] attachScales aborted after startListening',
        config.id,
      );
      return { success: true };
    }

    if (index < configs.length - 1) {
      await delay(SCALE_CONNECT_STAGGER_MS);
      if (options?.shouldContinue && !options.shouldContinue()) {
        console.log(
          '[tcp-scale] attachScales aborted during stagger delay',
          config.id,
        );
        return { success: true };
      }
    }
  }

  return { success: true };
};

export const disposeConnections = (scaleIds: string[]): Promise<void> => {
  console.log('[tcp-scale] disposeConnections', scaleIds);

  return Promise.all(
    scaleIds.map(scaleId => {
      const connection = connections.get(scaleId);
      if (!connection) {
        return Promise.resolve();
      }

      return connection.stopListening().then(() => {
        if (connections.get(scaleId) === connection) {
          connections.delete(scaleId);
        }
      });
    }),
  ).then(() => {
    console.log('[tcp-scale] disposeConnections done', scaleIds);
  });
};

/** Inisialisasi ulang timbangan terpilih — hapus instance lalu connect fresh */
export const reinitializeScales = async (
  configs: ConnectionConfig[],
  scaleIds: string[],
): Promise<void> => {
  for (let index = 0; index < scaleIds.length; index += 1) {
    const scaleId = scaleIds[index];
    const config = configs.find(item => item.id === scaleId);
    if (!config) {
      continue;
    }

    const existing = connections.get(scaleId);
    if (existing) {
      await existing.stopListening();
      connections.delete(scaleId);
      await waitForScaleStops([scaleId]);
    }

    const connection = getOrCreateConnection(config);
    connection.attachToScreen();
    await connection.startListening();

    if (index < scaleIds.length - 1) {
      await delay(SCALE_CONNECT_STAGGER_MS);
    }
  }
};

export { emptySnapshot };
