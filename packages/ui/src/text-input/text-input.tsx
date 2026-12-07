import React, {useRef, useImperativeHandle} from 'react';
import {
  View,
  TextInput as RNTextInput,
  StyleSheet,
  Pressable,
  ViewStyle,
  StyleProp,
  type FocusEvent,
  type TextInputInstance,
  type ViewInstance,
} from 'react-native';
import {useModalKeyboardContext} from '../modal/modal-keyboard-context';
import {colors} from '@knitto/styles';
import CloseIcon from '../icon/close';
import type {
  CustomTextInputProps,
  TextInputRef,
  TextInputSize,
  TextInputRounded,
} from './types.d';

const SIZE_STYLES: Record<
  TextInputSize,
  {height: number; paddingHorizontal: number; fontSize: number; gap: number}
> = {
  small: {height: 40, paddingHorizontal: 12, fontSize: 14, gap: 8},
  medium: {height: 48, paddingHorizontal: 14, fontSize: 14, gap: 10},
  large: {height: 56, paddingHorizontal: 16, fontSize: 16, gap: 12},
};

const ROUNDED_STYLES: Record<TextInputRounded, ViewStyle> = {
  none: {borderRadius: 0},
  small: {borderRadius: 4},
  medium: {borderRadius: 8},
  large: {borderRadius: 12},
  full: {borderRadius: 999},
};

const TextInput = React.forwardRef<TextInputRef, CustomTextInputProps>(
  (
    {
      variant = 'filled',
      size = 'medium',
      rounded = 'medium',
      disabled = false,
      LeftIcon,
      RightIcon,
      useClearIcon = false,
      useScanMode = false,
      style,
      inputStyle,
      multiline = false,
      value,
      onChangeText,
      onFocus,
      ...rest
    },
    ref,
  ) => {
    const internalRef = useRef<TextInputInstance>(null);
    const containerRef = useRef<ViewInstance>(null);
    const modalKeyboardContext = useModalKeyboardContext();

    const handleClear = () => {
      if (onChangeText) {
        onChangeText('');
        internalRef.current?.blur();
      }
    };

    const handleFocus = (event: FocusEvent) => {
      if (modalKeyboardContext) {
        containerRef.current?.measureInWindow((_, y, __, height) => {
          modalKeyboardContext.reportFocusedInputFrame({y, height});
        });
      }
      onFocus?.(event);
    };

    const handleTextChange = (text: string) => {
      if (useScanMode) {
        // Dalam scan mode, user tidak bisa mengubah input melalui keyboard
        // Input value hanya di set melalui props value
        return;
      }

      if (onChangeText) {
        onChangeText(text);
      }
    };

    useImperativeHandle(ref, () => ({
      focus: () => internalRef.current?.focus(),
      blur: () => internalRef.current?.blur(),
      clear: handleClear,
      isFocused: () => internalRef.current?.isFocused() ?? false,
    }));

    const showClearIcon =
      useClearIcon && !disabled && value && value.length > 0;
    const sizeStyle = SIZE_STYLES[size];

    const baseContainerStyle: StyleProp<ViewStyle> = [
      styles.container,
      {gap: sizeStyle.gap},
      variant === 'filled' ? styles.filled : styles.outlined,
      ROUNDED_STYLES[rounded],
      {paddingHorizontal: sizeStyle.paddingHorizontal},
      disabled ? styles.disabled : {},
      multiline ? styles.multilineContainer : {height: sizeStyle.height},
      style,
    ];

    return (
      <View ref={containerRef} style={baseContainerStyle}>
        {LeftIcon && <View style={styles.iconSlot}>{LeftIcon}</View>}
        <RNTextInput
          ref={internalRef}
          style={[
            styles.input,
            {
              fontSize: sizeStyle.fontSize,
              textAlignVertical: multiline ? 'top' : 'center',
            },
            inputStyle,
          ]}
          placeholderTextColor={colors['black-40']}
          editable={!disabled}
          multiline={multiline}
          value={value}
          onChangeText={handleTextChange}
          onFocus={handleFocus}
          showSoftInputOnFocus={!useScanMode}
          {...rest}
        />
        {(showClearIcon || RightIcon) && (
          <View style={[styles.iconSlot, {gap: sizeStyle.gap / 2}]}>
            {showClearIcon && (
              <Pressable onPress={handleClear}>
                <CloseIcon
                  size={sizeStyle.fontSize + 8}
                  color={colors['black-80']}
                />
              </Pressable>
            )}
            {RightIcon}
          </View>
        )}
      </View>
    );
  },
);

TextInput.displayName = 'TextInput';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors['white-100'],
  },
  multilineContainer: {
    alignItems: 'flex-start',
    paddingVertical: 12,
  },
  input: {
    flex: 1,
    padding: 0,
    fontFamily: 'SourceSansPro-Regular',
    lineHeight: 24,
    letterSpacing: 0.24,
    color: colors['black-100'],
  },
  filled: {
    borderWidth: 0,
  },
  outlined: {
    borderWidth: 1,
    borderColor: colors['black-40'],
  },
  disabled: {
    backgroundColor: colors['greyish-down'],
  },
  iconSlot: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default TextInput;
