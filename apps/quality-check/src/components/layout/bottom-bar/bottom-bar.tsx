import React, {useEffect, useRef} from 'react';
import {View, Pressable, StyleSheet, Dimensions, Animated} from 'react-native';
import {colors} from '@knitto/styles';
import Typography from '@knitto/ui/typography';
import type {BottomBarProps} from './types';

const {width: windowWidth} = Dimensions.get('window');

const BottomBar: React.FC<BottomBarProps> = ({
  state,
  descriptors,
  navigation,
  mode = 'default',
}) => {
  const {routes, index: activeIndex} = state;
  const tabWidth = windowWidth / routes.length;
  const indicatorPosition = useRef(
    new Animated.Value(activeIndex * tabWidth),
  ).current;

  useEffect(() => {
    Animated.spring(indicatorPosition, {
      toValue: activeIndex * tabWidth,
      damping: 18,
      stiffness: 160,
      mass: 0.8,
      useNativeDriver: true,
    }).start();
  }, [activeIndex, tabWidth, indicatorPosition]);

  return (
    <View style={styles.container}>
      <View style={styles.tabContainer}>
        {routes.map((route, index) => {
          const {options} = descriptors[route.key];
          const hasLabel = options.tabBarLabel !== undefined;
          const label = hasLabel
            ? (options.tabBarLabel as string)
            : options.title !== undefined
            ? options.title
            : route.name;

          const isFocused = activeIndex === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          const activeColor = colors['navy-100'];
          const inactiveColor = '#D2D5DA';
          const color = isFocused ? activeColor : inactiveColor;

          const IconComponent = options.tabBarIcon
            ? options.tabBarIcon({focused: isFocused, color, size: 24})
            : null;

          const LabelComponent = (
            <Typography size="description" style={[styles.label, {color}]}>
              {label}
            </Typography>
          );

          let showIcon = !!IconComponent;
          let showLabel = hasLabel;

          if (mode === 'text') {
            if (!isFocused) {
              showIcon = false;
            }
          } else if (mode === 'icon') {
            if (!isFocused) {
              showLabel = false;
            }
          }

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? {selected: true} : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              onPress={onPress}
              onLongPress={onLongPress}
              style={[styles.tab, {width: tabWidth}]}>
              {showIcon && IconComponent}
              {showLabel && LabelComponent}
            </Pressable>
          );
        })}
      </View>
      <Animated.View
        style={[
          styles.indicator,
          {
            width: tabWidth,
          },
          {
            transform: [{translateX: indicatorPosition}],
          },
        ]}>
        <View style={styles.indicatorInner} />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 56,
    backgroundColor: 'white',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 8,
  },
  tabContainer: {
    flexDirection: 'row',
    flex: 1,
  },
  tab: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
  },
  label: {
    fontSize: 10,
    textTransform: 'uppercase',
  },
  indicator: {
    position: 'absolute',
    bottom: 0,
    height: 4,
    alignItems: 'center',
  },
  indicatorInner: {
    width: 48,
    height: 4,
    backgroundColor: colors['navy-100'],
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
});

export default BottomBar;
