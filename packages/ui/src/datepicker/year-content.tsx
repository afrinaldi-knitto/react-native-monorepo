import React, {useCallback, useMemo} from 'react';
import {View, StyleSheet} from 'react-native';
import Button from '../button';
import {colors} from '@knitto/styles';
import type {DatePickerContentProps, YearItemProps} from './types';
import {FlashList} from '@shopify/flash-list';

const YearItem: React.FC<YearItemProps> = React.memo(
  ({item, isSelected, onPress}) => {
    return (
      <View style={styles.yearContainer}>
        <Button
          size="small"
          rounded="small"
          color={isSelected ? 'knitto-blue-100' : 'white-100'}
          textColor={isSelected ? 'white-100' : 'black-100'}
          onPress={() => onPress(item)}
          styleButton={styles.yearButton}>
          {item.toString()}
        </Button>
      </View>
    );
  },
  arePropsEqual,
);

function arePropsEqual(prevProps: YearItemProps, nextProps: YearItemProps) {
  return (
    prevProps.item === nextProps.item &&
    prevProps.isSelected === nextProps.isSelected
  );
}

const YearContent: React.FC<
  Pick<
    DatePickerContentProps,
    'displayDate' | 'onYearSelect' | 'startYear' | 'endYear'
  >
> = ({displayDate, onYearSelect, startYear, endYear}) => {
  const years = useMemo(() => {
    if (!startYear || !endYear) return [];
    const yearArray = [];
    for (let i = startYear; i <= endYear; i++) {
      yearArray.push(i);
    }
    return yearArray;
  }, [startYear, endYear]);

  const handleYearPress = useCallback(
    (year: number) => {
      onYearSelect(displayDate.year(year));
    },
    [displayDate, onYearSelect],
  );

  const renderYearItem = useCallback(
    ({item}: {item: number}) => {
      const isSelected = item === displayDate.year();
      return (
        <YearItem
          item={item}
          isSelected={isSelected}
          onPress={handleYearPress}
        />
      );
    },
    [displayDate, handleYearPress],
  );

  const initialScrollIndex = useMemo(() => {
    const yearIndex = years.indexOf(displayDate.year());
    return yearIndex > -1 ? yearIndex : 0;
  }, [years, displayDate]);

  return (
    <View style={styles.container}>
      <FlashList
        data={years}
        renderItem={renderYearItem}
        keyExtractor={item => item.toString()}
        numColumns={3}
        key={'year-list'}
        initialScrollIndex={initialScrollIndex}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 4,
    borderWidth: 1,
    borderColor: colors['greyish-semi-dark'],
    borderRadius: 8,
    height: 250,
  },
  yearContainer: {
    flex: 1 / 3,
    padding: 4,
  },
  yearButton: {
    width: '100%',
    borderColor: colors['knitto-blue-100'],
  },
});

export default YearContent;
