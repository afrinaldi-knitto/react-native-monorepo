import React, {useEffect, useRef, useState} from 'react';
import {View, StyleSheet, Pressable, Animated} from 'react-native';
import Card from '../card';
import type {CollapseViewProps} from './types';
import {colors} from '@knitto/styles';

const ANIMATION_DURATION_MS = 300;

const CollapseView: React.FC<CollapseViewProps> = ({
  children,
  collapseContent,
  mode = 'down',
  isCollapse: isCollapseProp,
  useContentClicked = false,
  onCollapseChange,
  style,
}) => {
  const [internalCollapse, setInternalCollapse] = useState(false);
  const contentHeightRef = useRef(0);

  const isControlled = isCollapseProp !== undefined;
  const isCollapsed = isControlled ? isCollapseProp : internalCollapse;

  const heightAnim = useRef(
    new Animated.Value(isCollapsed ? 0 : 0),
  ).current;
  const opacityAnim = useRef(
    new Animated.Value(isCollapsed ? 0 : 1),
  ).current;

  useEffect(() => {
    const targetHeight = isCollapsed ? 0 : contentHeightRef.current;
    const targetOpacity = isCollapsed ? 0 : 1;

    Animated.parallel([
      Animated.timing(heightAnim, {
        toValue: targetHeight,
        duration: ANIMATION_DURATION_MS,
        useNativeDriver: false,
      }),
      Animated.timing(opacityAnim, {
        toValue: targetOpacity,
        duration: ANIMATION_DURATION_MS,
        useNativeDriver: false,
      }),
    ]).start();
  }, [isCollapsed, heightAnim, opacityAnim]);

  const handleToggle = () => {
    const nextState = !isCollapsed;
    if (!isControlled) {
      setInternalCollapse(nextState);
    }
    if (onCollapseChange) {
      onCollapseChange(nextState);
    }
  };

  const handleContentLayout = (measuredHeight: number) => {
    if (measuredHeight <= 0) {
      return;
    }

    const heightChanged = contentHeightRef.current !== measuredHeight;
    contentHeightRef.current = measuredHeight;

    if (!isCollapsed && heightChanged) {
      heightAnim.setValue(measuredHeight);
      opacityAnim.setValue(1);
    }
  };

  const MainContent = (
    <View>
      {useContentClicked ? (
        <Pressable
          onPress={handleToggle}
          android_ripple={{color: colors['knitto-blue-100']}}
          style={({pressed}) => ({
            opacity: pressed ? 0.8 : 1,
          })}>
          {children}
        </Pressable>
      ) : (
        children
      )}
    </View>
  );

  const CollapseContent = (
    <Animated.View
      style={{
        height: heightAnim,
        opacity: opacityAnim,
        overflow: 'hidden',
      }}>
      <View
        onLayout={event => {
          handleContentLayout(event.nativeEvent.layout.height);
        }}
        style={styles.collapseContentInner}>
        {collapseContent}
      </View>
    </Animated.View>
  );

  return (
    <Card
      style={style}
      rounded="medium"
      header={mode === 'up' ? CollapseContent : undefined}
      footer={mode === 'down' ? CollapseContent : undefined}>
      {MainContent}
    </Card>
  );
};

const styles = StyleSheet.create({
  collapseContentInner: {
    position: 'absolute',
    width: '100%',
  },
});

export default CollapseView;
