import React from 'react';
import {ActivityIndicator} from 'react-native';
import Modal from '../modal';

const Loading = () => {
  return (
    <Modal
      visible={true}
      onClose={() => {}}
      style={{
        backgroundColor: 'transparent',
        borderWidth: 0,
        elevation: 0,
      }}>
      <ActivityIndicator color="#ffffff" size={48} />
    </Modal>
  );
};

export default Loading;
