import {createContext, useContext} from 'react';

export type FocusedInputFrame = {
  y: number;
  height: number;
};

export type ModalKeyboardContextValue = {
  reportFocusedInputFrame: (frame: FocusedInputFrame) => void;
};

export const ModalKeyboardContext =
  createContext<ModalKeyboardContextValue | null>(null);

export const useModalKeyboardContext = () => {
  return useContext(ModalKeyboardContext);
};
