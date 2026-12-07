import { useFocusEffect } from '@react-navigation/native';
import { useState, useRef, useCallback } from 'react';
import { DeviceEventEmitter } from 'react-native';

export const useScan = () => {
  const [scanResult, setScanResult] = useState('');
  const [scanTrigger, setScanTrigger] = useState(0);
  const scanCountRef = useRef(0);
  const debounceTimeoutRef = useRef<number | null>(null);

  const debouncedIncrementCounter = () => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(() => {
      scanCountRef.current += 1;
      setScanTrigger(scanCountRef.current);
    }, 100);
  };

  useFocusEffect(
    useCallback(() => {
      const zebraListener = DeviceEventEmitter.addListener(
        'datawedge_broadcast_intent',
        (zebraCallback: any) => {
          const code =
            zebraCallback['com.symbol.datawedge.data_string']?.trim() || '';

          setScanResult(code);
          debouncedIncrementCounter();
        },
      );

      return () => {
        if (debounceTimeoutRef.current) {
          clearTimeout(debounceTimeoutRef.current);
          debounceTimeoutRef.current = null;
        }

        setScanResult('');
        setScanTrigger(0);
        scanCountRef.current = 0;
        zebraListener.remove();
      };
    }, []),
  );

  return { scanResult, scanTrigger };
};