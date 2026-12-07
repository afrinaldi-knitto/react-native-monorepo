import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {ReactNode} from 'react';

interface SimpleModalState {
  isVisible: boolean;
  title: string;
  message: ReactNode;
  buttonText: string;
  onButtonPress?: () => void;
}

const initialState: SimpleModalState = {
  isVisible: false,
  title: '',
  message: '',
  buttonText: 'Mengerti',
  onButtonPress: undefined,
};

export const simpleModalSlice = createSlice({
  name: 'simpleModal',
  initialState,
  reducers: {
    showSimpleModal: (
      state,
      action: PayloadAction<{
        title: string;
        message: ReactNode;
        buttonText?: string;
        onButtonPress?: () => void;
      }>,
    ) => {
      const {
        title,
        message,
        buttonText = 'Mengerti',
        onButtonPress,
      } = action.payload;
      state.isVisible = true;
      state.title = title;
      state.message = message as any;
      state.buttonText = buttonText;
      state.onButtonPress = onButtonPress as any;
    },
    hideSimpleModal: state => {
      state.isVisible = false;
      state.title = '';
      state.message = '';
      state.buttonText = 'Mengerti';
      state.onButtonPress = undefined;
    },
  },
});

export const {showSimpleModal, hideSimpleModal} = simpleModalSlice.actions;

export const selectSimpleModal = (state: {simpleModal: SimpleModalState}) =>
  state.simpleModal;

export default simpleModalSlice.reducer;
