import {useCallback, useEffect, useRef, type ReactNode} from 'react';
import {View, StyleSheet, Dimensions, Animated, Easing} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Toast} from './toast';
import type {ToastItem} from './types';
import {ToastStateProvider, useToastContext} from './toast-context';

const {width: screenWidth} = Dimensions.get('window');
const AUTO_DISMISS: Record<string, number> = {short: 2000, long: 3500};

const SMOOTH_TIMING_CONFIG = {
  duration: 300,
  easing: Easing.out(Easing.cubic),
};

const SLIDE_OUT_CONFIG = {
  duration: 250,
  easing: Easing.in(Easing.cubic),
};

type ToastProviderProps = {
  children: ReactNode;
  maxVisibleToasts?: number;
};

const AnimatedToast = ({
  toast,
  position,
  onDismiss,
}: {
  toast: ToastItem;
  position: 'top' | 'bottom';
  onDismiss: (id: string) => void;
}) => {
  const translateX = useRef(
    new Animated.Value(position === 'bottom' ? screenWidth : -screenWidth),
  ).current;
  const isDismissingRef = useRef(false);

  const slideOut = useCallback(
    (onComplete: () => void) => {
      if (isDismissingRef.current) {
        return;
      }
      isDismissingRef.current = true;
      const slideDirection = position === 'bottom' ? screenWidth : -screenWidth;
      Animated.timing(translateX, {
        toValue: slideDirection,
        duration: SLIDE_OUT_CONFIG.duration,
        easing: SLIDE_OUT_CONFIG.easing,
        useNativeDriver: true,
      }).start(({finished}) => {
        if (finished) {
          onComplete();
        } else {
          isDismissingRef.current = false;
        }
      });
    },
    [position, translateX],
  );

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: 0,
      duration: SMOOTH_TIMING_CONFIG.duration,
      easing: SMOOTH_TIMING_CONFIG.easing,
      useNativeDriver: true,
    }).start();
  }, [translateX]);

  useEffect(() => {
    const duration = AUTO_DISMISS[toast.duration || 'short'];
    const timer = setTimeout(() => {
      slideOut(() => onDismiss(toast.id));
    }, duration);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onDismiss, slideOut]);

  const handleManualDismiss = () => {
    slideOut(() => onDismiss(toast.id));
  };

  return (
    <Animated.View
      style={[styles.toastWrapper, {transform: [{translateX}]}]}
      pointerEvents="box-none">
      <View pointerEvents="auto">
        <Toast {...toast} onDismiss={handleManualDismiss} />
      </View>
    </Animated.View>
  );
};

const ToastViewport = () => {
  const insets = useSafeAreaInsets();
  const {toasts, maxVisibleToasts, removeToast} = useToastContext();

  const safeMax = Math.min(Math.max(maxVisibleToasts, 1), 6);
  const visibleToasts = toasts.slice(0, safeMax);
  const position = visibleToasts[0]?.position || 'bottom';
  const includeTopBar = visibleToasts[0]?.includeTopBar ?? false;
  const includeBottomBar = visibleToasts[0]?.includeBottomBar ?? false;
  const displayToasts =
    position === 'bottom' ? [...visibleToasts].reverse() : visibleToasts;

  const containerStyle = [
    styles.container,
    position === 'top'
      ? [styles.top, {paddingTop: insets.top + (includeTopBar ? 56 : 8)}]
      : [
          styles.bottom,
          {paddingBottom: insets.bottom + (includeBottomBar ? 54 : 8)},
        ],
  ];

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <View style={containerStyle} pointerEvents="box-none">
        {displayToasts.map(toast => (
          <AnimatedToast
            key={toast.id}
            toast={toast}
            position={position}
            onDismiss={removeToast}
          />
        ))}
      </View>
    </View>
  );
};

export const ToastProvider = ({
  children,
  maxVisibleToasts = 3,
}: ToastProviderProps) => {
  return (
    <ToastStateProvider maxVisibleToasts={maxVisibleToasts}>
      {children}
      <ToastViewport />
    </ToastStateProvider>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    pointerEvents: 'box-none',
    zIndex: 9999,
  },
  container: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    paddingHorizontal: 16,
    pointerEvents: 'box-none',
  },
  top: {
    justifyContent: 'flex-start',
  },
  bottom: {
    justifyContent: 'flex-end',
  },
  toastWrapper: {
    width: '100%',
    marginBottom: 8,
    marginHorizontal: 16,
    pointerEvents: 'box-none',
  },
});
