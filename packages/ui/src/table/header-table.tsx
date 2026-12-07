import React, {memo, useState} from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
} from 'react-native';
import ChevronIcon from '../icon/chevron';
import type {StylesTable, ToggleState} from './types';

interface IHeaderTable<Header extends string = string> {
  headers: Header[];
  stylesTable: Required<StylesTable>;
  enableSortButton: boolean;
  onSortChange?: (header: Header, state: ToggleState) => void;
}

const HeaderTable = <Header extends string = string>({
  headers,
  stylesTable,
  enableSortButton,
  onSortChange,
}: IHeaderTable<Header>) => {
  const {
    borderColor,
    borderWidth,
    textColor,
    headerBackgroundColor,
    columnWidth,
    columnWidthsByHeader,
    padding,
    headerHeight,
    headerFontSize,
    headerMaxLines,
    headerActiveSortColor,
    headerNotActiveSortColor,
  } = stylesTable;

  const [toggleStates, setToggleStates] = useState<ToggleState[]>(
    new Array(headers.length).fill(0),
  );

  const getCellWidth = (header: string) => {
    if (columnWidthsByHeader && columnWidthsByHeader[header] !== undefined) {
      return columnWidthsByHeader[header];
    }
    return columnWidth;
  };

  const handleToggle = (index: number) => {
    setToggleStates(prevStates => {
      const newState = ((prevStates[index] + 1) % 3) as ToggleState;
      const newStates = prevStates.map((state, i) =>
        i !== index ? 0 : newState,
      );
      if (onSortChange) {
        onSortChange(headers[index], newState);
      }
      return newStates;
    });
  };

  const getChevronColors = (toggleState: ToggleState) => {
    switch (toggleState) {
      case 1:
        return {
          up: headerNotActiveSortColor,
          down: headerActiveSortColor,
        };
      case 2:
        return {
          up: headerActiveSortColor,
          down: headerNotActiveSortColor,
        };
      default:
        return {
          up: headerNotActiveSortColor,
          down: headerNotActiveSortColor,
        };
    }
  };

  return (
    <View
      style={[
        styles.row,
        {
          height: headerHeight,
          backgroundColor: headerBackgroundColor,
        },
      ]}>
      {headers.map((header, index) => {
        const chevronColors = getChevronColors(toggleStates[index]);
        return (
          <TouchableOpacity
            key={`${index}`}
            onPress={() => handleToggle(index)}
            style={[
              styles.containerText,
              getCellWidth(header) === 'auto'
                ? {flex: 1}
                : {width: getCellWidth(header)},
              {
                borderColor,
                borderWidth,
                padding,
              } as StyleProp<TextStyle>,
            ]}>
            <Text
              numberOfLines={headerMaxLines}
              ellipsizeMode="tail"
              style={[{color: textColor, fontSize: headerFontSize}]}>
              {header}
            </Text>
            {enableSortButton && (
              <View style={styles.containerIcon}>
                <ChevronIcon size={12} color={chevronColors.up} rotate="top" />
                <ChevronIcon
                  size={12}
                  color={chevronColors.down}
                  rotate="bottom"
                />
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  containerText: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  containerIcon: {
    paddingStart: 8,
    flexDirection: 'column',
  },
});

export default memo(HeaderTable) as typeof HeaderTable;
