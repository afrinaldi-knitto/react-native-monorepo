import React from 'react';
import {ActivityIndicator, View} from 'react-native';
import {styles} from './scale-panel-styles';

const ScalePanelLoading = () => {
  return (
    <View style={styles.loadingOverlay}>
      <ActivityIndicator color="#ffffff" size="large" />
    </View>
  );
};

export default ScalePanelLoading;
