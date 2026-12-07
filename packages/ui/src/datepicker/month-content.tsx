import React from 'react';
import {View, StyleSheet, FlatList} from 'react-native';
import dayjs from 'dayjs';
import Button from '../button';
import {colors} from '@knitto/styles';
import type {DatePickerContentProps} from './types';

const MONTHS = Array.from({length: 12}, (_, i) =>
  dayjs().month(i).format('MMMM'),
);

const MonthContent: React.FC<
  Pick<DatePickerContentProps, 'displayDate' | 'onMonthSelect'>
> = ({displayDate, onMonthSelect}) => {
  const handleMonthPress = (monthIndex: number) => {
    onMonthSelect(displayDate.month(monthIndex));
  };

  const renderMonthItem = ({item, index}: {item: string; index: number}) => {
    const isSelected = index === displayDate.month();
    return (
      <View style={styles.monthContainer}>
        <Button
          size="small"
          rounded="small"
          color={isSelected ? 'knitto-blue-100' : 'white-100'}
          textColor={isSelected ? 'white-100' : 'black-100'}
          styleText={{fontSize: 11}}
          onPress={() => handleMonthPress(index)}>
          {item}
        </Button>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={MONTHS}
        renderItem={renderMonthItem}
        keyExtractor={item => item}
        numColumns={3}
        key={'month-list'}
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
  },
  monthContainer: {
    flex: 1 / 3,
  },
});

export default MonthContent;
