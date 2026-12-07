import React from 'react';
import {View, Pressable, StyleSheet, Animated, Dimensions} from 'react-native';
import {colors} from '@knitto/styles';
import Typography from '@knitto/ui/typography';
import type {TopTabsProps} from './types';

const {width: windowWidth} = Dimensions.get('window');

const TopTabs: React.FC<TopTabsProps> = ({
  state,
  descriptors,
  navigation,
  position,
  mode = 'default',
}) => {
  const {routes} = state;
  const tabWidth = windowWidth / routes.length;

  const indicatorTranslateX = position.interpolate({
    inputRange: routes.map((_, i) => i),
    outputRange: routes.map((_, i) => i * tabWidth),
  });

  return (
    <View style={styles.container}>
      <View style={styles.tabContainer}>
        {state.routes.map((route, index) => {
          const {options} = descriptors[route.key];
          const label =
            options.tabBarLabel !== undefined
              ? (options.tabBarLabel as string)
              : options.title !== undefined
              ? options.title
              : route.name;

          const isFocused = state.index === index;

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

          const color = isFocused ? colors['knitto-blue-100'] : '#6F738C';
          const hasLabel = options.tabBarLabel !== undefined;

          const IconComponent = options.tabBarIcon
            ? options.tabBarIcon({focused: isFocused, color})
            : null;

          const LabelComponent = (
            <Typography size="paragraph" style={{color}}>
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
              style={styles.tab}>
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
            transform: [{translateX: indicatorTranslateX}],
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tabContainer: {
    flexDirection: 'row',
    height: 48,
  },
  tab: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  indicator: {
    height: 4,
    backgroundColor: colors['knitto-blue-100'],
    borderTopStartRadius: 999,
    borderTopEndRadius: 999,
  },
});

export default TopTabs;
