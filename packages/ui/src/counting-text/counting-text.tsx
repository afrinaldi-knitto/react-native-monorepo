import Typography from '../typography';
import {
  areCountingValuesEqual,
  formatCountingNumber,
} from '@knitto/utils/format-counting-number';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import type {CountingTextProps} from './types.d';

const DEFAULT_DECIMAL_PLACES = 2;
const DEFAULT_DURATION_MS = 250;
const DEFAULT_THROTTLE_MS = 200;
const DEFAULT_EMPTY_DISPLAY = '--';

const CountingText: React.FC<CountingTextProps> = ({
  value,
  decimalPlaces = DEFAULT_DECIMAL_PLACES,
  decimalSeparator = '.',
  emptyDisplay = DEFAULT_EMPTY_DISPLAY,
  duration = DEFAULT_DURATION_MS,
  throttleMs = DEFAULT_THROTTLE_MS,
  size = 'bodyMedium',
  style,
  paused = false,
}) => {
  const lastDisplayedRef = useRef<number | null>(value);
  const lastAnimationStartRef = useRef(0);
  const currentValueRef = useRef(value ?? 0);
  const rafIdRef = useRef<number | null>(null);

  const [displayText, setDisplayText] = useState(() => {
    if (value === null) {
      return emptyDisplay;
    }

    return formatCountingNumber(value, decimalPlaces, decimalSeparator);
  });

  const cancelRaf = useCallback(() => {
    if (rafIdRef.current != null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  const syncDisplayText = useCallback(
    (nextValue: number) => {
      setDisplayText(
        formatCountingNumber(nextValue, decimalPlaces, decimalSeparator),
      );
    },
    [decimalPlaces, decimalSeparator],
  );

  useEffect(() => {
    if (value === null) {
      cancelRaf();
      lastDisplayedRef.current = null;
      currentValueRef.current = 0;
      setDisplayText(emptyDisplay);
      return;
    }

    if (
      areCountingValuesEqual(value, lastDisplayedRef.current, decimalPlaces)
    ) {
      return;
    }

    if (paused) {
      cancelRaf();
      currentValueRef.current = value;
      lastDisplayedRef.current = value;
      syncDisplayText(value);
      return;
    }

    const now = Date.now();
    const elapsedSinceLastAnimation = now - lastAnimationStartRef.current;
    const shouldThrottle = elapsedSinceLastAnimation < throttleMs;

    lastDisplayedRef.current = value;
    cancelRaf();

    if (shouldThrottle) {
      currentValueRef.current = value;
      syncDisplayText(value);
      return;
    }

    lastAnimationStartRef.current = now;
    const from = currentValueRef.current;
    const to = value;
    const startTime = Date.now();

    const tick = () => {
      const progress =
        duration <= 0 ? 1 : Math.min((Date.now() - startTime) / duration, 1);
      const current = from + (to - from) * progress;
      currentValueRef.current = current;
      syncDisplayText(current);

      if (progress < 1) {
        rafIdRef.current = requestAnimationFrame(tick);
        return;
      }

      rafIdRef.current = null;
      currentValueRef.current = to;
      syncDisplayText(to);
    };

    rafIdRef.current = requestAnimationFrame(tick);

    return () => {
      cancelRaf();
    };
  }, [
    value,
    decimalPlaces,
    decimalSeparator,
    duration,
    throttleMs,
    paused,
    emptyDisplay,
    cancelRaf,
    syncDisplayText,
  ]);

  useEffect(() => {
    return () => {
      cancelRaf();
    };
  }, [cancelRaf]);

  const textToShow = value === null ? emptyDisplay : displayText;

  return (
    <Typography
      size={size}
      style={style}
      accessibilityRole="text"
      accessibilityLabel={textToShow}>
      {textToShow}
    </Typography>
  );
};

export default CountingText;
