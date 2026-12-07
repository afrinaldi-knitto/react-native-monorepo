import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  HOOK_RECREATE_INTERVAL_MS,
  HOOK_RECREATE_MAX_ATTEMPTS,
  OPEN_TIMEOUT_MS,
  SCALE_DATA_TIMEOUT_MS,
} from '@/lib/variables/scale';
import {showNativeToast as showToast} from '@knitto/utils/show-native-toast';
import * as tcpScaleManager from '@/lib/utils/scale/tcp-scale.manager';
import { emptySnapshot } from '@/lib/utils/scale/tcp-scale.manager';
import { ConnectionConfig, Snapshot, SnapshotsMap } from '@/types/scale';

const buildInitialState = (
  configs: ConnectionConfig[],
): SnapshotsMap => {
  const map: SnapshotsMap = {};
  for (const config of configs) {
    map[config.id] = emptySnapshot(config);
  }
  return map;
};

const getScaleIds = (configs: ConnectionConfig[]): string[] => {
  return configs.map(config => config.id);
};

const scaleHasData = (snapshot: Snapshot | undefined): boolean => {
  return Boolean(snapshot?.isConnected && snapshot.weightGram != null);
};

const isScaleStillConnecting = (
  scaleId: string,
  snapshots: SnapshotsMap,
): boolean => {
  return Boolean(snapshots[scaleId]?.isConnecting);
};

export const useTcpScales = (configs: ConnectionConfig[]) => {
  const [scales, setScales] = useState<SnapshotsMap>(() =>
    buildInitialState(configs),
  );

  const dataLossToastShownRef = useRef<Record<string, boolean>>({});
  const connectionErrorToastShownRef = useRef<Record<string, string | null>>(
    {},
  );
  const configsRef = useRef(configs);
  const receivedDataByScaleRef = useRef<Record<string, boolean>>({});
  const recreateAttemptsByScaleRef = useRef<Record<string, number>>({});
  const recreateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recreateInFlightRef = useRef(false);
  const maxAttemptsToastShownRef = useRef<Record<string, boolean>>({});
  const focusGenerationRef = useRef(0);
  const wasConnectedByScaleRef = useRef<Record<string, boolean>>({});
  const scheduleRecreateOnDisconnectRef = useRef<
    ((delayMs?: number) => void) | null
  >(null);

  configsRef.current = configs;

  const configKey = configs
    .map(
      config =>
        `${config.id}|${config.host}|${config.port}|${config.merk_timbangan}`,
    )
    .join(';');

  const clearRecreateTimer = useCallback(() => {
    if (recreateTimerRef.current) {
      clearTimeout(recreateTimerRef.current);
      recreateTimerRef.current = null;
    }
  }, []);

  const applySnapshots = useCallback((next: SnapshotsMap) => {
    let shouldScheduleRecreate = false;

    for (const [scaleId, snapshot] of Object.entries(next)) {
      const wasConnected = wasConnectedByScaleRef.current[scaleId] ?? false;

      if (
        wasConnected &&
        !snapshot.isConnected &&
        snapshot.isListening &&
        !snapshot.connectionError
      ) {
        receivedDataByScaleRef.current[scaleId] = false;
        recreateAttemptsByScaleRef.current[scaleId] = 0;
        maxAttemptsToastShownRef.current[scaleId] = false;
        shouldScheduleRecreate = true;
      }

      wasConnectedByScaleRef.current[scaleId] = snapshot.isConnected;
    }

    setScales(prev => ({ ...prev, ...next }));

    if (shouldScheduleRecreate) {
      scheduleRecreateOnDisconnectRef.current?.(HOOK_RECREATE_INTERVAL_MS);
    }

    for (const [scaleId, snapshot] of Object.entries(next)) {
      if (scaleHasData(snapshot)) {
        receivedDataByScaleRef.current[scaleId] = true;
      }
    }

    for (const scaleId of Object.keys(next)) {
      const snapshot = next[scaleId];

      if (snapshot.dataLoss && !dataLossToastShownRef.current[scaleId]) {
        dataLossToastShownRef.current[scaleId] = true;
        showToast(`${snapshot.label}: data tidak diterima`);
      }

      if (!snapshot.dataLoss && snapshot.isConnected) {
        dataLossToastShownRef.current[scaleId] = false;
      }

      const prevError = connectionErrorToastShownRef.current[scaleId];
      if (snapshot.connectionError && prevError !== snapshot.connectionError) {
        connectionErrorToastShownRef.current[scaleId] =
          snapshot.connectionError;
        showToast(snapshot.connectionError);
      }

      if (!snapshot.connectionError) {
        connectionErrorToastShownRef.current[scaleId] = null;
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      const currentConfigs = configsRef.current;
      const scaleIds = getScaleIds(currentConfigs);
      const focusGeneration = ++focusGenerationRef.current;
      let cancelled = false;

      const isFocusActive = () =>
        !cancelled && focusGeneration === focusGenerationRef.current;

      receivedDataByScaleRef.current = {};
      recreateAttemptsByScaleRef.current = {};
      maxAttemptsToastShownRef.current = {};
      wasConnectedByScaleRef.current = {};

      const unsubscribe = tcpScaleManager.subscribe(applySnapshots);

      const getScalesNeedingRecreate = (): string[] => {
        const snapshots = tcpScaleManager.getSnapshots();

        return scaleIds.filter(scaleId => {
          if (receivedDataByScaleRef.current[scaleId]) {
            return false;
          }

          const snapshot = snapshots[scaleId];
          if (snapshot?.isConnected || snapshot?.connectionError) {
            return false;
          }

          if (isScaleStillConnecting(scaleId, snapshots)) {
            return false;
          }

          const attempts = recreateAttemptsByScaleRef.current[scaleId] ?? 0;
          return attempts < HOOK_RECREATE_MAX_ATTEMPTS;
        });
      };

      const allScalesResolved = (): boolean => {
        const snapshots = tcpScaleManager.getSnapshots();

        return scaleIds.every(scaleId => {
          const snapshot = snapshots[scaleId];
          if (
            receivedDataByScaleRef.current[scaleId] &&
            snapshot?.isConnected
          ) {
            return true;
          }

          const attempts = recreateAttemptsByScaleRef.current[scaleId] ?? 0;
          return attempts >= HOOK_RECREATE_MAX_ATTEMPTS;
        });
      };

      const showMaxAttemptsToast = (targets: string[]) => {
        for (const scaleId of targets) {
          const attempts = recreateAttemptsByScaleRef.current[scaleId] ?? 0;
          if (attempts < HOOK_RECREATE_MAX_ATTEMPTS) {
            continue;
          }
          if (maxAttemptsToastShownRef.current[scaleId]) {
            continue;
          }

          const label =
            currentConfigs.find(config => config.id === scaleId)?.label ??
            scaleId;
          maxAttemptsToastShownRef.current[scaleId] = true;
          showToast(
            `${label}: tidak menerima data setelah ${HOOK_RECREATE_MAX_ATTEMPTS} percobaan`,
          );
        }
      };

      const scheduleRecreate = (delayMs?: number) => {
        if (cancelled || allScalesResolved()) {
          clearRecreateTimer();
          return;
        }

        clearRecreateTimer();

        const delay =
          delayMs ??
          (Object.values(recreateAttemptsByScaleRef.current).some(
            attempts => attempts > 0,
          )
            ? HOOK_RECREATE_INTERVAL_MS
            : Math.max(SCALE_DATA_TIMEOUT_MS, OPEN_TIMEOUT_MS + 1_000));

        recreateTimerRef.current = setTimeout(() => {
          void runReinitialize();
        }, delay);
      };

      scheduleRecreateOnDisconnectRef.current = (delayMs?: number) => {
        if (!cancelled) {
          scheduleRecreate(delayMs);
        }
      };

      const runReinitialize = async () => {
        if (cancelled || recreateInFlightRef.current || allScalesResolved()) {
          return;
        }

        const targets = getScalesNeedingRecreate();
        if (targets.length === 0) {
          showMaxAttemptsToast(scaleIds);
          return;
        }

        const snapshots = tcpScaleManager.getSnapshots();
        const stillConnecting = targets.some(scaleId =>
          isScaleStillConnecting(scaleId, snapshots),
        );

        if (stillConnecting) {
          scheduleRecreate(HOOK_RECREATE_INTERVAL_MS);
          return;
        }

        for (const scaleId of targets) {
          recreateAttemptsByScaleRef.current[scaleId] =
            (recreateAttemptsByScaleRef.current[scaleId] ?? 0) + 1;
        }

        recreateInFlightRef.current = true;

        try {
          await tcpScaleManager.reinitializeScales(currentConfigs, targets);
          applySnapshots(tcpScaleManager.getSnapshots());

          if (cancelled) {
            return;
          }

          showMaxAttemptsToast(targets);
          scheduleRecreate(HOOK_RECREATE_INTERVAL_MS);
        } finally {
          recreateInFlightRef.current = false;
        }
      };

      void (async () => {
        await tcpScaleManager.waitForScaleStops(scaleIds);
        if (!isFocusActive()) {
          return;
        }

        const result = await tcpScaleManager.attachScales(currentConfigs, {
          shouldContinue: isFocusActive,
        });

        if (!isFocusActive()) {
          await tcpScaleManager.disposeConnections(scaleIds);
          return;
        }

        if (!result.success && result.error) {
          showToast(result.error);
        } else {
          scheduleRecreate();
        }
      })();

      return () => {
        cancelled = true;
        focusGenerationRef.current += 1;
        scheduleRecreateOnDisconnectRef.current = null;
        clearRecreateTimer();
        unsubscribe();
        void tcpScaleManager.disposeConnections(scaleIds);
        setScales(buildInitialState(configsRef.current));
        dataLossToastShownRef.current = {};
        connectionErrorToastShownRef.current = {};
        receivedDataByScaleRef.current = {};
        recreateAttemptsByScaleRef.current = {};
        maxAttemptsToastShownRef.current = {};
        wasConnectedByScaleRef.current = {};
        recreateInFlightRef.current = false;
      };
    }, [applySnapshots, clearRecreateTimer]),
  );

  return { scales };
};
