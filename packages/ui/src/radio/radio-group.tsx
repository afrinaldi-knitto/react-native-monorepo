import React, {useEffect} from 'react';
import {View, StyleSheet, StyleProp, ViewStyle} from 'react-native';
import {RadioGroupProps, RadioProps} from './types';

const RadioGroup: React.FC<RadioGroupProps> = ({
  selectedIndex,
  onChange,
  children,
  layout = 'vertical',
  allowUncheck = false,
  style,
  size,
  labelPosition,
  disabled,
}) => {
  useEffect(() => {
    if (!allowUncheck && selectedIndex === null) {
      const firstChild = React.Children.toArray(children)[0];
      let textValue: string | undefined;

      if (React.isValidElement<RadioProps>(firstChild)) {
        if (typeof firstChild.props.children === 'string') {
          textValue = firstChild.props.children;
        }
      }
      onChange({index: 0, text: textValue});
    }
  }, [allowUncheck, selectedIndex, onChange, children]);

  const handlePress = (index: number) => {
    const childArray = React.Children.toArray(children);
    const child = childArray[index];
    let textValue: string | undefined;

    if (React.isValidElement<RadioProps>(child)) {
      if (typeof child.props.children === 'string') {
        textValue = child.props.children;
      }
    }

    if (allowUncheck && selectedIndex === index) {
      onChange(null);
    } else {
      onChange({index, text: textValue});
    }
  };

  const containerStyle: StyleProp<ViewStyle> = [
    styles.container,
    layout === 'horizontal' && styles.horizontalContainer,
    style,
  ];

  return (
    <View style={containerStyle}>
      {React.Children.map(children, (child, index) => {
        if (!React.isValidElement<RadioProps>(child)) {
          return null;
        }
        return React.cloneElement(child, {
          size,
          labelPosition,
          disabled,
          ...child.props,
          value: selectedIndex === index,
          onPress: () => handlePress(index),
        });
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  horizontalContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
});

export default RadioGroup;
