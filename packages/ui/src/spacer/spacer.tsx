import React from 'react';
import {View} from 'react-native';
import type {SpacerProps} from './types';

const Spacer = ({width = 0, height = 0}: SpacerProps) => (
  <View style={{width: width, height: height}} />
);

export default Spacer;
