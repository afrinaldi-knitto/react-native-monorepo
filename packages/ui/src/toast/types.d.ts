import type {ReactNode} from 'react';

export type ToastType = 'success' | 'info' | 'warning' | 'error';
export type ToastRounded =
  | 'none'
  | 'tiny'
  | 'small'
  | 'medium'
  | 'large'
  | 'full';
export type ToastDuration = 'short' | 'long';
export type ToastPosition = 'top' | 'bottom';

export interface ToastProps {
  type?: ToastType;
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  hiddenLabel?: boolean;
  labelText?: string;
  children: ReactNode;
  rounded?: ToastRounded;
  duration?: ToastDuration;
  position?: ToastPosition;
  includeTopBar?: boolean;
  includeBottomBar?: boolean;
  useAction?: boolean;
  onActionClicked?: () => void;
  onDismiss?: () => void;
}

export interface ToastItem
  extends Omit<ToastProps, 'onActionClicked' | 'onDismiss'> {
  id: string;
  timestamp: number;
  onActionClicked?: () => void;
  onDismiss?: () => void;
}
