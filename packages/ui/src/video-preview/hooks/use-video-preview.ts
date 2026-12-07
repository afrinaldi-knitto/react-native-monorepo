import { useCallback, useEffect, useRef, useState } from 'react';
import type { OnVideoErrorData, VideoRef } from 'react-native-video';

type UseVideoPreviewParams = {
  visible: boolean;
  autoPlay?: boolean;
  loop?: boolean;
  onEnd?: () => void;
  onError?: (error: OnVideoErrorData) => void;
};

export const useVideoPreview = ({
  visible,
  autoPlay = true,
  loop = false,
  onEnd,
  onError,
}: UseVideoPreviewParams) => {
  const videoRef = useRef<VideoRef>(null);

  const [isPaused, setIsPaused] = useState(!autoPlay);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setIsPaused(!autoPlay);
    setHasError(false);
  }, [visible, autoPlay]);

  const handleLoad = useCallback(() => {
    setHasError(false);
  }, []);

  const handleEnd = useCallback(() => {
    if (loop) {
      return;
    }

    setIsPaused(true);
    videoRef.current?.seek(0);
    onEnd?.();
  }, [loop, onEnd]);

  const handleError = useCallback(
    (error: OnVideoErrorData) => {
      setHasError(true);
      onError?.(error);
    },
    [onError],
  );

  return {
    videoRef,
    state: {
      isPaused,
      hasError,
    },
    func: {
      handleLoad,
      handleEnd,
      handleError,
    },
  };
};
