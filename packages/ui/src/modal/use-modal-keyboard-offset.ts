import {useEffect, useRef, useState} from 'react';
import {
  Keyboard,
  Platform,
  type KeyboardEvent,
} from 'react-native';
import type {FocusedInputFrame} from './modal-keyboard-context';

const KEYBOARD_GAP = 16;

const computeTranslateY = (
  focusedFrame: FocusedInputFrame | null,
  keyboardEvent: KeyboardEvent['endCoordinates'] | null,
): number => {
  if (!focusedFrame || !keyboardEvent) {
    return 0;
  }

  const inputBottom = focusedFrame.y + focusedFrame.height;
  const keyboardTop = keyboardEvent.screenY;
  const overlap = inputBottom + KEYBOARD_GAP - keyboardTop;

  return overlap > 0 ? -overlap : 0;
};

export const useModalKeyboardOffset = (
  visible: boolean,
  enabled: boolean,
) => {
  const focusedFrameRef = useRef<FocusedInputFrame | null>(null);
  const keyboardCoordinatesRef = useRef<
    KeyboardEvent['endCoordinates'] | null
  >(null);
  const [translateY, setTranslateY] = useState(0);

  const reportFocusedInputFrame = (frame: FocusedInputFrame) => {
    focusedFrameRef.current = frame;

    if (Platform.OS !== 'android' || !enabled || !visible) {
      setTranslateY(0);
      return;
    }

    setTranslateY(
      computeTranslateY(
        focusedFrameRef.current,
        keyboardCoordinatesRef.current,
      ),
    );
  };

  useEffect(() => {
    if (!visible || !enabled || Platform.OS !== 'android') {
      focusedFrameRef.current = null;
      keyboardCoordinatesRef.current = null;
      setTranslateY(0);
      return;
    }

    const syncOffset = () => {
      setTranslateY(
        computeTranslateY(
          focusedFrameRef.current,
          keyboardCoordinatesRef.current,
        ),
      );
    };

    const handleKeyboardShow = (event: KeyboardEvent) => {
      keyboardCoordinatesRef.current = event.endCoordinates;
      syncOffset();
    };

    const handleKeyboardHide = () => {
      keyboardCoordinatesRef.current = null;
      setTranslateY(0);
    };

    const showSubscription = Keyboard.addListener(
      'keyboardDidShow',
      handleKeyboardShow,
    );
    const hideSubscription = Keyboard.addListener(
      'keyboardDidHide',
      handleKeyboardHide,
    );

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, [visible, enabled]);

  useEffect(() => {
    if (!visible) {
      focusedFrameRef.current = null;
      keyboardCoordinatesRef.current = null;
      setTranslateY(0);
    }
  }, [visible]);

  return {
    translateY,
    reportFocusedInputFrame,
  };
};
