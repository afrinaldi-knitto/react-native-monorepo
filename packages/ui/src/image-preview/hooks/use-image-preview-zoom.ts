import {useCallback, useEffect, useRef, useState} from 'react';
import {Animated, Easing, type LayoutChangeEvent} from 'react-native';
import {
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
} from 'react-native-gesture-handler';

import type {ImagePreviewSize} from '../types';

const ZOOM_STEP = 25;
const MIN_ZOOM_PERCENT = 0;
const MAX_ZOOM_PERCENT = 200;
const INITIAL_ZOOM_PERCENT = 0;
const BASE_ZOOM_MULTIPLIER = 1;
const MAX_ZOOM_MULTIPLIER = 2;
const DISPLAY_PERCENT_THROTTLE_MS = 80;
const ZOOM_BOUNDS_EPSILON = 0.001;

const PAN_BOUNCE_SPRING = {
  damping: 28,
  stiffness: 220,
  overshootClamping: true,
  useNativeDriver: true,
} as const;

const ZOOM_CLAMP_TIMING = {
  duration: 240,
  easing: Easing.out(Easing.cubic),
  useNativeDriver: true,
} as const;

const TIMING_CONFIG = {
  duration: 220,
  useNativeDriver: true,
} as const;

const percentToMultiplier = (percent: number) =>
  BASE_ZOOM_MULTIPLIER +
  (Math.max(MIN_ZOOM_PERCENT, Math.min(MAX_ZOOM_PERCENT, percent)) /
    MAX_ZOOM_PERCENT) *
    (MAX_ZOOM_MULTIPLIER - BASE_ZOOM_MULTIPLIER);

const multiplierToPercent = (multiplier: number) =>
  Math.round(
    ((multiplier - BASE_ZOOM_MULTIPLIER) /
      (MAX_ZOOM_MULTIPLIER - BASE_ZOOM_MULTIPLIER)) *
      MAX_ZOOM_PERCENT,
  );

const clampDisplayPercent = (percent: number) =>
  Math.min(MAX_ZOOM_PERCENT, Math.max(MIN_ZOOM_PERCENT, percent));

const clampZoomMultiplier = (multiplier: number) =>
  Math.min(MAX_ZOOM_MULTIPLIER, Math.max(BASE_ZOOM_MULTIPLIER, multiplier));

const isZoomOutOfBounds = (multiplier: number) =>
  multiplier < BASE_ZOOM_MULTIPLIER - ZOOM_BOUNDS_EPSILON ||
  multiplier > MAX_ZOOM_MULTIPLIER + ZOOM_BOUNDS_EPSILON;

const clampTranslation = (
  tx: number,
  ty: number,
  zoomMultiplier: number,
  fittedW: number,
  fittedH: number,
  containerW: number,
  containerH: number,
) => {
  const displayedW = fittedW * zoomMultiplier;
  const displayedH = fittedH * zoomMultiplier;
  const maxTx = Math.max(0, (displayedW - containerW) / 2);
  const maxTy = Math.max(0, (displayedH - containerH) / 2);

  return {
    x: Math.min(Math.max(tx, -maxTx), maxTx),
    y: Math.min(Math.max(ty, -maxTy), maxTy),
  };
};

const getRescaledClampedTranslation = (
  tx: number,
  ty: number,
  fromZoom: number,
  toZoom: number,
  fittedW: number,
  fittedH: number,
  containerW: number,
  containerH: number,
) => {
  const ratio = fromZoom === 0 ? 1 : toZoom / fromZoom;
  return clampTranslation(
    tx * ratio,
    ty * ratio,
    toZoom,
    fittedW,
    fittedH,
    containerW,
    containerH,
  );
};

type UseImagePreviewZoomParams = {
  visible: boolean;
  imageUri: string;
};

export const useImagePreviewZoom = ({
  visible,
  imageUri,
}: UseImagePreviewZoomParams) => {
  const zoomMultiplier = useRef(
    new Animated.Value(percentToMultiplier(INITIAL_ZOOM_PERCENT)),
  ).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  const zoomRef = useRef(percentToMultiplier(INITIAL_ZOOM_PERCENT));
  const savedZoomRef = useRef(percentToMultiplier(INITIAL_ZOOM_PERCENT));
  const txRef = useRef(0);
  const tyRef = useRef(0);
  const savedTxRef = useRef(0);
  const savedTyRef = useRef(0);
  const fittedWidthRef = useRef(0);
  const fittedHeightRef = useRef(0);
  const containerWidthRef = useRef(0);
  const containerHeightRef = useRef(0);
  const lastDisplaySyncAtRef = useRef(0);
  const pendingClampZoomRef = useRef<number | null>(null);
  const isZoomBouncingRef = useRef(false);
  const pinchActiveRef = useRef(false);
  const panActiveRef = useRef(false);
  const zoomAnimationRef = useRef<Animated.CompositeAnimation | null>(null);
  const panAnimationRef = useRef<Animated.CompositeAnimation | null>(null);

  const [imageSize, setImageSize] = useState<ImagePreviewSize | null>(null);
  const [containerSize, setContainerSize] = useState<ImagePreviewSize | null>(
    null,
  );
  const [displayPercent, setDisplayPercent] = useState(INITIAL_ZOOM_PERCENT);
  const [isImageReady, setIsImageReady] = useState(false);
  const [fittedSize, setFittedSize] = useState<ImagePreviewSize | null>(null);

  const getEffectiveZoom = () =>
    pendingClampZoomRef.current ?? zoomRef.current;

  const getCurrentPercent = () =>
    clampDisplayPercent(multiplierToPercent(getEffectiveZoom()));

  const syncDisplayPercent = useCallback(
    (
      multiplier: number,
      options?: {force?: boolean; clamp?: boolean},
    ) => {
      const force = options?.force ?? false;
      const clamp = options?.clamp ?? true;
      const rawPercent = multiplierToPercent(multiplier);
      const nextPercent = clamp ? clampDisplayPercent(rawPercent) : rawPercent;
      const now = Date.now();

      if (!force && now - lastDisplaySyncAtRef.current < DISPLAY_PERCENT_THROTTLE_MS) {
        return;
      }

      lastDisplaySyncAtRef.current = now;
      setDisplayPercent(nextPercent);
    },
    [],
  );

  const stopZoomAnimation = useCallback(() => {
    zoomAnimationRef.current?.stop();
    zoomAnimationRef.current = null;
    zoomMultiplier.stopAnimation();
    isZoomBouncingRef.current = false;
  }, [zoomMultiplier]);

  const stopPanAnimation = useCallback(() => {
    panAnimationRef.current?.stop();
    panAnimationRef.current = null;
    translateX.stopAnimation();
    translateY.stopAnimation();
  }, [translateX, translateY]);

  const stopAllTransformAnimations = useCallback(() => {
    stopZoomAnimation();
    stopPanAnimation();
  }, [stopZoomAnimation, stopPanAnimation]);

  const applyTransform = useCallback(
    (zoom: number, tx: number, ty: number) => {
      pendingClampZoomRef.current = null;
      zoomRef.current = zoom;
      txRef.current = tx;
      tyRef.current = ty;
      zoomMultiplier.setValue(zoom);
      translateX.setValue(tx);
      translateY.setValue(ty);
      syncDisplayPercent(zoom, {force: true, clamp: true});
    },
    [zoomMultiplier, translateX, translateY, syncDisplayPercent],
  );

  const bounceTranslationToBounds = () => {
    const zoomForBounds = getEffectiveZoom();
    const clamped = clampTranslation(
      txRef.current,
      tyRef.current,
      zoomForBounds,
      fittedWidthRef.current,
      fittedHeightRef.current,
      containerWidthRef.current,
      containerHeightRef.current,
    );

    stopPanAnimation();

    const animation = Animated.parallel([
      Animated.spring(translateX, {
        toValue: clamped.x,
        ...PAN_BOUNCE_SPRING,
      }),
      Animated.spring(translateY, {
        toValue: clamped.y,
        ...PAN_BOUNCE_SPRING,
      }),
    ]);

    panAnimationRef.current = animation;
    animation.start(({finished}) => {
      if (panAnimationRef.current === animation) {
        panAnimationRef.current = null;
      }

      if (!finished) {
        return;
      }

      savedTxRef.current = clamped.x;
      savedTyRef.current = clamped.y;
      txRef.current = clamped.x;
      tyRef.current = clamped.y;
    });
  };

  /**
   * Rubber-band: animate scale from overshoot back to [1x, 2x] (0%–200%).
   * Keeps Animated value at overshoot until timing runs — no premature setValue.
   */
  const bounceZoomToBounds = () => {
    if (isZoomBouncingRef.current) {
      return;
    }

    const overshootZoom = zoomRef.current;
    const clampedZoom = clampZoomMultiplier(overshootZoom);

    if (!isZoomOutOfBounds(overshootZoom)) {
      pendingClampZoomRef.current = null;
      syncDisplayPercent(overshootZoom, {force: true, clamp: true});
      bounceTranslationToBounds();
      return;
    }

    const targetTranslation = getRescaledClampedTranslation(
      txRef.current,
      tyRef.current,
      overshootZoom,
      clampedZoom,
      fittedWidthRef.current,
      fittedHeightRef.current,
      containerWidthRef.current,
      containerHeightRef.current,
    );

    isZoomBouncingRef.current = true;
    pendingClampZoomRef.current = clampedZoom;
    // UI/buttons see clamped target; visual still animates from overshoot.
    syncDisplayPercent(clampedZoom, {force: true, clamp: true});

    // Stop prior zoom/pan animations without clearing the bouncing flag.
    zoomAnimationRef.current?.stop();
    zoomAnimationRef.current = null;
    zoomMultiplier.stopAnimation();
    stopPanAnimation();

    const animation = Animated.parallel([
      Animated.timing(zoomMultiplier, {
        toValue: clampedZoom,
        ...ZOOM_CLAMP_TIMING,
      }),
      Animated.timing(translateX, {
        toValue: targetTranslation.x,
        ...ZOOM_CLAMP_TIMING,
      }),
      Animated.timing(translateY, {
        toValue: targetTranslation.y,
        ...ZOOM_CLAMP_TIMING,
      }),
    ]);

    zoomAnimationRef.current = animation;
    animation.start(({finished}) => {
      if (zoomAnimationRef.current === animation) {
        zoomAnimationRef.current = null;
      }
      isZoomBouncingRef.current = false;

      if (!finished) {
        // Interrupted: drop pending; zoomRef still holds last gesture value.
        pendingClampZoomRef.current = null;
        return;
      }

      const finalTranslation = clampTranslation(
        targetTranslation.x,
        targetTranslation.y,
        clampedZoom,
        fittedWidthRef.current,
        fittedHeightRef.current,
        containerWidthRef.current,
        containerHeightRef.current,
      );

      applyTransform(clampedZoom, finalTranslation.x, finalTranslation.y);
      savedZoomRef.current = clampedZoom;
      savedTxRef.current = finalTranslation.x;
      savedTyRef.current = finalTranslation.y;
    });
  };

  const resetZoomState = useCallback(() => {
    stopAllTransformAnimations();
    pendingClampZoomRef.current = null;
    pinchActiveRef.current = false;
    panActiveRef.current = false;
    const initialMultiplier = percentToMultiplier(INITIAL_ZOOM_PERCENT);
    applyTransform(initialMultiplier, 0, 0);
    savedZoomRef.current = initialMultiplier;
    savedTxRef.current = 0;
    savedTyRef.current = 0;
    fittedWidthRef.current = 0;
    fittedHeightRef.current = 0;
    containerWidthRef.current = 0;
    containerHeightRef.current = 0;
    setDisplayPercent(INITIAL_ZOOM_PERCENT);
    setIsImageReady(false);
    setImageSize(null);
    setContainerSize(null);
    setFittedSize(null);
  }, [stopAllTransformAnimations, applyTransform]);

  useEffect(() => {
    resetZoomState();
  }, [visible, imageUri, resetZoomState]);

  useEffect(() => {
    if (!visible || !imageSize || !containerSize) {
      return;
    }

    const baseScale = Math.min(
      containerSize.width / imageSize.width,
      containerSize.height / imageSize.height,
    );
    const nextFittedWidth = imageSize.width * baseScale;
    const nextFittedHeight = imageSize.height * baseScale;
    const initialMultiplier = percentToMultiplier(INITIAL_ZOOM_PERCENT);

    fittedWidthRef.current = nextFittedWidth;
    fittedHeightRef.current = nextFittedHeight;
    containerWidthRef.current = containerSize.width;
    containerHeightRef.current = containerSize.height;
    applyTransform(initialMultiplier, 0, 0);
    savedZoomRef.current = initialMultiplier;
    savedTxRef.current = 0;
    savedTyRef.current = 0;
    setFittedSize({width: nextFittedWidth, height: nextFittedHeight});
    setDisplayPercent(INITIAL_ZOOM_PERCENT);
    setIsImageReady(true);
  }, [visible, imageSize, containerSize, applyTransform]);

  const animateToPercent = (targetPercent: number) => {
    if (!isImageReady) {
      return;
    }

    const clampedPercent = clampDisplayPercent(targetPercent);
    const targetMultiplier = percentToMultiplier(clampedPercent);

    stopAllTransformAnimations();
    pendingClampZoomRef.current = null;

    zoomRef.current = targetMultiplier;
    txRef.current = 0;
    tyRef.current = 0;
    savedZoomRef.current = targetMultiplier;
    savedTxRef.current = 0;
    savedTyRef.current = 0;
    setDisplayPercent(clampedPercent);
    lastDisplaySyncAtRef.current = Date.now();

    const animation = Animated.parallel([
      Animated.timing(zoomMultiplier, {
        toValue: targetMultiplier,
        ...TIMING_CONFIG,
      }),
      Animated.timing(translateX, {
        toValue: 0,
        ...TIMING_CONFIG,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        ...TIMING_CONFIG,
      }),
    ]);

    zoomAnimationRef.current = animation;
    animation.start(({finished}) => {
      if (zoomAnimationRef.current === animation) {
        zoomAnimationRef.current = null;
      }

      if (!finished) {
        return;
      }

      zoomRef.current = targetMultiplier;
      txRef.current = 0;
      tyRef.current = 0;
      savedZoomRef.current = targetMultiplier;
      savedTxRef.current = 0;
      savedTyRef.current = 0;
    });
  };

  const handleZoomIn = () => {
    const currentPercent = getCurrentPercent();
    if (currentPercent >= MAX_ZOOM_PERCENT) {
      return;
    }

    const nextStep =
      Math.floor(currentPercent / ZOOM_STEP) * ZOOM_STEP + ZOOM_STEP;
    animateToPercent(Math.min(MAX_ZOOM_PERCENT, nextStep));
  };

  const handleZoomOut = () => {
    const currentPercent = getCurrentPercent();
    if (currentPercent <= MIN_ZOOM_PERCENT) {
      return;
    }

    const nextStep =
      Math.ceil(currentPercent / ZOOM_STEP) * ZOOM_STEP - ZOOM_STEP;
    animateToPercent(Math.max(MIN_ZOOM_PERCENT, nextStep));
  };

  const handleImageLoad = (width: number, height: number) => {
    if (width > 0 && height > 0) {
      setImageSize({width, height});
    }
  };

  const handleContainerLayout = (event: LayoutChangeEvent) => {
    const {width, height} = event.nativeEvent.layout;

    if (width > 0 && height > 0) {
      setContainerSize({width, height});
    }
  };

  const onPinchStart = () => {
    // New pinch interrupts bounce; commit pending clamp if any so scale base is sane.
    if (pendingClampZoomRef.current != null) {
      zoomRef.current = pendingClampZoomRef.current;
      pendingClampZoomRef.current = null;
    }

    stopAllTransformAnimations();
    pinchActiveRef.current = true;
    savedZoomRef.current = zoomRef.current;
  };

  const onPinchUpdate = (scale: number) => {
    const nextZoom = savedZoomRef.current * scale;
    zoomRef.current = nextZoom;
    zoomMultiplier.setValue(nextZoom);
    // Allow indicator to show overshoot (e.g. -50% / 250%) during rubber-band.
    syncDisplayPercent(nextZoom, {clamp: false});
  };

  const tryFinalizePinch = () => {
    if (!pinchActiveRef.current) {
      return;
    }

    pinchActiveRef.current = false;
    bounceZoomToBounds();
  };

  const onPanStart = () => {
    // Do not cancel zoom rubber-band bounce — only reset pan tracking.
    stopPanAnimation();
    panActiveRef.current = true;
    savedTxRef.current = txRef.current;
    savedTyRef.current = tyRef.current;
  };

  const onPanUpdate = (translationXValue: number, translationYValue: number) => {
    const nextTx = savedTxRef.current + translationXValue;
    const nextTy = savedTyRef.current + translationYValue;
    txRef.current = nextTx;
    tyRef.current = nextTy;
    translateX.setValue(nextTx);
    translateY.setValue(nextTy);
  };

  const tryFinalizePan = () => {
    if (!panActiveRef.current) {
      return;
    }

    panActiveRef.current = false;

    // Zoom rubber-band already animates translation — don't interrupt it.
    if (isZoomBouncingRef.current) {
      return;
    }

    bounceTranslationToBounds();

    // Safety net: if pinch finalize was skipped (cancel), still snap zoom.
    if (!pinchActiveRef.current && isZoomOutOfBounds(zoomRef.current)) {
      bounceZoomToBounds();
    }
  };

  const pinchGesture = usePinchGesture({
    disableReanimated: true,
    enabled: isImageReady,
    onActivate: () => {
      onPinchStart();
    },
    onUpdate: event => {
      onPinchUpdate(event.scale);
    },
    onDeactivate: () => {
      tryFinalizePinch();
    },
    onFinalize: () => {
      tryFinalizePinch();
    },
  });

  const panGesture = usePanGesture({
    disableReanimated: true,
    enabled: isImageReady,
    onActivate: () => {
      onPanStart();
    },
    onUpdate: event => {
      onPanUpdate(event.translationX, event.translationY);
    },
    onDeactivate: () => {
      tryFinalizePan();
    },
    onFinalize: () => {
      tryFinalizePan();
    },
  });

  const composedGesture = useSimultaneousGestures(pinchGesture, panGesture);

  const animatedImageStyle = {
    transform: [{translateX}, {translateY}, {scale: zoomMultiplier}],
  };

  const buttonPercent = getCurrentPercent();

  return {
    state: {
      displayPercent,
      isImageReady,
      fittedSize,
      isZoomOutDisabled: buttonPercent <= MIN_ZOOM_PERCENT,
      isZoomInDisabled: buttonPercent >= MAX_ZOOM_PERCENT,
    },
    func: {
      handleZoomIn,
      handleZoomOut,
      handleImageLoad,
      handleContainerLayout,
    },
    gesture: {
      composedGesture,
      animatedImageStyle,
    },
  };
};
