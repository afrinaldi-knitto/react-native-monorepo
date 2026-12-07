import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import type { LayoutChangeEvent } from 'react-native';

import { mcpTriggerCapture, MCP_CAPTURE_READY_LOG_TAG } from '@/lib/dev/mcp-trigger-capture';

import {
  BARCODE_SCAN_FREEZE_LOG_TAG,
  BARCODE_SCAN_SUCCESS_DELAY_MS,
} from '../../constants';

type Point = {
  x: number;
  y: number;
};

type Size = {
  width: number;
  height: number;
};

const scheduleAfterOverlayPaint = (callback: () => void) => {
  requestAnimationFrame(() => {
    requestAnimationFrame(callback);
  });
};

export const useBarcodeScanSession = (
  onBarcodeDetected: (value: string) => void,
  onBeforeCommit?: () => void,
) => {
  const isMountedRef = useRef(true);
  const hasCommittedRef = useRef(false);
  const commitTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onBarcodeDetectedRef = useRef(onBarcodeDetected);
  onBarcodeDetectedRef.current = onBarcodeDetected;

  const [overlayCorners, setOverlayCorners] = useState<Point[] | null>(null);
  const [previewLayout, setPreviewLayout] = useState<Size>({
    width: 0,
    height: 0,
  });

  const clearCommitTimeout = () => {
    if (commitTimeoutRef.current != null) {
      clearTimeout(commitTimeoutRef.current);
      commitTimeoutRef.current = null;
    }
  };

  const handlePreviewLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setPreviewLayout({ width, height });
  };

  const resetSession = () => {
    hasCommittedRef.current = false;
    setOverlayCorners(null);
  };

  const stopSession = () => {
    if (hasCommittedRef.current) {
      return;
    }

    clearCommitTimeout();
    setOverlayCorners(null);
  };

  const commitBarcodeDetection = (value: string, cornerPoints: Point[]) => {
    if (hasCommittedRef.current) {
      return;
    }

    hasCommittedRef.current = true;
    onBeforeCommit?.();
    setOverlayCorners(cornerPoints.length >= 4 ? cornerPoints : null);

    const deviceModel =
      Platform.OS === 'android'
        ? String(Platform.constants.Model ?? 'unknown')
        : 'ios';

    console.log(
      BARCODE_SCAN_FREEZE_LOG_TAG,
      JSON.stringify({
        deviceModel,
        value,
        corners: cornerPoints,
        hasFreezeFrame: true,
      }),
    );

    scheduleAfterOverlayPaint(() => {
      if (!isMountedRef.current) {
        return;
      }

      console.log(
        MCP_CAPTURE_READY_LOG_TAG,
        JSON.stringify({
          deviceModel,
          value,
          screenName: `BarcodeScanOverlay-${deviceModel}`,
        }),
      );

      mcpTriggerCapture({
        label: `barcode-${value}`,
        category: 'camera-barcode-overlay',
        triggerId: `scan-${value}-${Date.now()}`,
        captureDelayMs: 200,
      });
    });

    clearCommitTimeout();
    commitTimeoutRef.current = setTimeout(() => {
      if (!isMountedRef.current) {
        return;
      }

      onBarcodeDetectedRef.current(value);
    }, BARCODE_SCAN_SUCCESS_DELAY_MS);
  };

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      clearCommitTimeout();
    };
  }, []);

  return {
    state: {
      overlayCorners,
      previewLayout,
      hasCommittedRef,
    },
    func: {
      commitBarcodeDetection,
      handlePreviewLayout,
      resetSession,
      stopSession,
      setOverlayCorners,
    },
  };
};
