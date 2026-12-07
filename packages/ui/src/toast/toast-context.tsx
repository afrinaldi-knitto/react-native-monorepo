import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {ToastItem, ToastProps} from './types';

type ShowToastInput = Omit<ToastProps, 'children'> & {message: string};

type ToastContextValue = {
  toasts: ToastItem[];
  maxVisibleToasts: number;
  showToast: (props: ShowToastInput) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const generateToastId = () =>
  `toast_${Date.now()}_${Math.random().toString(12).slice(2)}`;

type ToastStateProviderProps = {
  children: ReactNode;
  maxVisibleToasts?: number;
};

export const ToastStateProvider = ({
  children,
  maxVisibleToasts = 3,
}: ToastStateProviderProps) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const lastToastTimestampRef = useRef(0);

  const showToast = (props: ShowToastInput) => {
    const now = Date.now();
    if (now - lastToastTimestampRef.current < 100) {
      return;
    }
    lastToastTimestampRef.current = now;

    const {message, onActionClicked, onDismiss, ...rest} = props;
    if (!message) {
      console.warn('Toast message is required');
      return;
    }

    const item: ToastItem = {
      ...rest,
      id: generateToastId(),
      timestamp: now,
      children: message,
      onActionClicked,
      onDismiss,
    };

    setToasts(prev => {
      const next = [item, ...prev];
      return next.length > 6 ? next.slice(0, 6) : next;
    });
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const clearToasts = () => {
    setToasts([]);
  };

  return (
    <ToastContext.Provider
      value={{
        toasts,
        maxVisibleToasts,
        showToast,
        removeToast,
        clearToasts,
      }}>
      {children}
    </ToastContext.Provider>
  );
};

export const useToastContext = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
};
