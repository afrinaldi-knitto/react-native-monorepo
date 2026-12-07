import {ReactNode} from 'react';
import {useAppDispatch, useAppSelector} from './app-hook';
import {
  showSimpleModal,
  hideSimpleModal,
  selectSimpleModal,
} from '@/redux/slice/simple-modal-slice';

interface ShowModalParams {
  title: string;
  message: ReactNode;
  buttonText?: string;
  onButtonPress?: () => void;
}

export const useModal = () => {
  const dispatch = useAppDispatch();
  const simpleModalState = useAppSelector(selectSimpleModal);

  const showModal = ({
    title,
    message,
    buttonText,
    onButtonPress,
  }: ShowModalParams) => {
    dispatch(showSimpleModal({title, message, buttonText, onButtonPress}));
  };

  const hideModal = () => {
    dispatch(hideSimpleModal());
  };

  return {
    showModal,
    hideModal,
    isVisible: simpleModalState.isVisible,
    title: simpleModalState.title,
    message: simpleModalState.message,
    buttonText: simpleModalState.buttonText,
    onButtonPress: simpleModalState.onButtonPress,
  };
};
