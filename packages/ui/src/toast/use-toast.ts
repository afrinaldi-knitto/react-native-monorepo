import {useRef} from 'react';
import {showNativeToast} from '@knitto/utils/show-native-toast';
import type {ToastProps} from './types';
import {useToastContext} from './toast-context';

export const useToast = () => {
  const {showToast: enqueueToast} = useToastContext();
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToastMessage = (
    props: Omit<ToastProps, 'children'> & {message: string},
  ) => {
    try {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      debounceTimerRef.current = setTimeout(() => {
        enqueueToast(props);
      }, 50);
    } catch {
      showNativeToast(props.message);
    }
  };

  const showSuccessToast = (
    message: string,
    options?: Partial<ToastProps>,
  ) => {
    showToastMessage({
      type: 'success',
      message,
      includeTopBar: false,
      includeBottomBar: false,
      ...options,
    });
  };

  const showInfoToast = (message: string, options?: Partial<ToastProps>) => {
    showToastMessage({
      type: 'info',
      message,
      includeTopBar: false,
      includeBottomBar: false,
      ...options,
    });
  };

  const showWarningToast = (
    message: string,
    options?: Partial<ToastProps>,
  ) => {
    showToastMessage({
      type: 'warning',
      message,
      includeTopBar: false,
      includeBottomBar: false,
      ...options,
    });
  };

  const showErrorToast = (message: string, options?: Partial<ToastProps>) => {
    showToastMessage({
      type: 'error',
      message,
      includeTopBar: false,
      includeBottomBar: false,
      ...options,
    });
  };

  const cleanup = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  };

  return {
    showToast: showToastMessage,
    showSuccessToast,
    showInfoToast,
    showWarningToast,
    showErrorToast,
    cleanup,
  };
};
