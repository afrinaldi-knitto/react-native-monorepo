import React, {useState, useRef, useCallback, useMemo} from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Dimensions,
  ViewStyle,
  TextStyle,
  ScrollView,
  TouchableWithoutFeedback,
  Modal,
  FlatList,
  StatusBar,
  Platform,
  type ViewInstance,
} from 'react-native';
import {
  DropdownProps,
  DropdownItem,
  DropdownSize,
  DropdownRounded,
} from './types.d';
import Typography from '../typography';
import {colors} from '@knitto/styles';
import ChevronIcon from '../icon/chevron';
import Checkbox from '../checkbox';
import Card from '../card';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

const SIZE_STYLES: Record<
  DropdownSize,
  {height: number; paddingHorizontal: number}
> = {
  small: {height: 40, paddingHorizontal: 12},
  medium: {height: 48, paddingHorizontal: 14},
  large: {height: 56, paddingHorizontal: 16},
};

const ROUNDED_STYLES: Record<DropdownRounded, ViewStyle> = {
  none: {borderRadius: 0},
  tiny: {borderRadius: 2},
  small: {borderRadius: 4},
  medium: {borderRadius: 8},
  large: {borderRadius: 16},
  full: {borderRadius: 999},
};

const MAX_POPOVER_HEIGHT = 200;

interface TriggerPosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

const Dropdown: React.FC<DropdownProps> = ({
  data,
  value,
  onValueChange,
  placeholder = 'Pilih item',
  size = 'medium',
  rounded = 'medium',
  disabled = false,
  style,
  popoverWidth = 'fit',
  selectionMode = 'single',
}) => {
  const [visible, setVisible] = useState(false);
  const [triggerPosition, setTriggerPosition] =
    useState<TriggerPosition | null>(null);
  const triggerRef = useRef<ViewInstance>(null);

  const isMultiple = selectionMode === 'multiple';
  const selectedItems = useMemo(
    () => (isMultiple ? (value as DropdownItem[]) : []),
    [isMultiple, value],
  );
  const selectedItem = !isMultiple ? (value as DropdownItem | null) : null;

  const measureTrigger = useCallback((): Promise<TriggerPosition> => {
    return new Promise(resolve => {
      triggerRef.current?.measure(
        (
          _x: number,
          _y: number,
          width: number,
          height: number,
          pageX: number,
          pageY: number,
        ) => {
        const statusBarHeight =
          Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0;
        resolve({
          x: pageX,
          y: pageY + statusBarHeight,
          width,
          height,
        });
      });
    });
  }, []);

  const handleTriggerPress = async () => {
    if (disabled) return;

    if (visible) {
      setVisible(false);
    } else {
      const position = await measureTrigger();
      setTriggerPosition(position);
      setVisible(true);
    }
  };

  const handleBackdropPress = () => {
    setVisible(false);
  };

  const handleItemPress = useCallback(
    (item: DropdownItem) => {
      if (isMultiple) {
        const isSelected = selectedItems.some(
          selected => selected.value === item.value,
        );
        const newSelectedItems = isSelected
          ? selectedItems.filter(selected => selected.value !== item.value)
          : [...selectedItems, item];
        (onValueChange as (value: DropdownItem[]) => void)(newSelectedItems);
      } else {
        (onValueChange as (value: DropdownItem | null) => void)(item);
        setVisible(false);
      }
    },
    [isMultiple, selectedItems, onValueChange],
  );

  const renderSelectedContent = () => {
    if (isMultiple) {
      if (selectedItems.length === 0) {
        return (
          <Typography size="paragraph" style={styles.placeholderText}>
            {placeholder}
          </Typography>
        );
      }

      if (selectedItems.length > 2) {
        return (
          <View style={styles.chipContainer}>
            <Typography size="reportContent">{`+ ${selectedItems.length} Dipilih`}</Typography>
          </View>
        );
      }

      return (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipArea}>
          {selectedItems.map(item => (
            <View key={item.value} style={styles.chipContainer}>
              <Typography size="reportContent">{item.label}</Typography>
            </View>
          ))}
        </ScrollView>
      );
    } else {
      return (
        <Typography
          style={[styles.text, !selectedItem && styles.placeholderText]}
          numberOfLines={1}>
          {selectedItem?.label || placeholder}
        </Typography>
      );
    }
  };

  const renderItem = useCallback(
    ({item}: {item: DropdownItem}) => {
      if (isMultiple) {
        const isSelected = selectedItems.some(
          selected => selected.value === item.value,
        );
        return (
          <Pressable
            style={styles.itemContainer}
            onPress={() => handleItemPress(item)}>
            <Checkbox
              value={isSelected}
              onValueChange={() => handleItemPress(item)}
              labelPosition="right"
              size="small">
              {item.label}
            </Checkbox>
          </Pressable>
        );
      } else {
        const isSelected = selectedItem?.value === item.value;
        return (
          <Pressable
            style={[styles.itemContainer, isSelected && styles.itemSelected]}
            onPress={() => handleItemPress(item)}>
            <Typography>{item.label}</Typography>
          </Pressable>
        );
      }
    },
    [isMultiple, selectedItems, selectedItem, handleItemPress],
  );

  const containerStyle = [
    styles.container,
    SIZE_STYLES[size],
    ROUNDED_STYLES[rounded],
    disabled && styles.disabled,
    style,
  ];

  let popoverStyle: ViewStyle = {};
  if (triggerPosition) {
    const {x, y, width, height} = triggerPosition;

    const popoverW = popoverWidth === 'fit' ? width : screenWidth - 32;
    const left = popoverWidth === 'fit' ? x : 16;

    const availableSpaceBelow = screenHeight - (y + height);
    const availableSpaceAbove = y;

    const showAbove =
      availableSpaceBelow < MAX_POPOVER_HEIGHT &&
      availableSpaceAbove > availableSpaceBelow;

    if (showAbove) {
      popoverStyle = {
        position: 'absolute',
        bottom: screenHeight - y + 24,
        left,
        width: popoverW,
      };
    } else {
      popoverStyle = {
        position: 'absolute',
        top: y + height - 24,
        left,
        width: popoverW,
      };
    }
  }

  return (
    <View style={styles.wrapper}>
      <Pressable
        ref={triggerRef}
        onPress={handleTriggerPress}
        style={containerStyle}>
        <View style={styles.selectionContent}>{renderSelectedContent()}</View>
        <ChevronIcon
          color={colors['black-100']}
          size={20}
          style={
            visible ? [styles.chevron, styles.chevronRotated] : styles.chevron
          }
        />
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={handleBackdropPress}>
        <TouchableWithoutFeedback onPress={handleBackdropPress}>
          <View style={styles.backdrop}>
            <TouchableWithoutFeedback>
              <View style={[styles.popover, popoverStyle]}>
                <Card rounded="small" style={styles.popoverCard}>
                  <FlatList
                    data={data}
                    renderItem={renderItem}
                    keyExtractor={(item: DropdownItem) => item.value.toString()}
                    extraData={isMultiple ? selectedItems : selectedItem}
                    showsVerticalScrollIndicator={false}
                  />
                </Card>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    zIndex: 1,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors['white-100'],
    borderWidth: 1,
    borderColor: '#D2D5DA',
  },
  selectionContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  text: {
    color: colors['black-100'],
  } as TextStyle,
  placeholderText: {
    color: colors['greyish-down'],
  } as TextStyle,
  chipArea: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
  },
  chipContainer: {
    backgroundColor: '#D9E8F4',
    borderColor: '#005FAF',
    borderWidth: 1,
    borderRadius: 2,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 4,
  },
  disabled: {
    backgroundColor: '#EBEBEB',
    opacity: 0.7,
  },
  chevron: {
    transition: 'transform 0.2s ease',
  } as ViewStyle,
  chevronRotated: {
    transform: [{rotate: '180deg'}],
  } as ViewStyle,
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  popover: {
    maxHeight: MAX_POPOVER_HEIGHT,
  },
  popoverCard: {
    maxHeight: MAX_POPOVER_HEIGHT,
    borderWidth: 2,
    borderColor: colors['knitto-blue-80'],
  },
  itemContainer: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors['greyish-semi-dark'],
  },
  itemSelected: {
    backgroundColor: colors['knitto-blue-60'],
  },
});

export default Dropdown;
