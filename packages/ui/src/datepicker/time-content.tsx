import React, {useMemo, useRef, useEffect} from 'react';
import {View, StyleSheet, ScrollView} from 'react-native';
import type {ScrollViewInstance} from 'react-native';
import Button from '../button';
import {colors} from '@knitto/styles';
import type {TimeContentProps} from './types';
import Typography from '../typography';
import Spacer from '../spacer';

const generateTimeData = (
  max: number,
  isHour12: boolean = false,
  offset: number = 0,
) =>
  Array.from({length: max}, (_, i) => {
    const value = (isHour12 ? i + 1 : i) + offset;
    return String(value).padStart(2, '0');
  });

const ITEM_HEIGHT = 36;

const TimeItem: React.FC<{
  item: string;
  isSelected: boolean;
  onPress: () => void;
}> = React.memo(({item, isSelected, onPress}) => (
  <View style={styles.timeItemContainer}>
    <Button
      size="tiny"
      rounded="small"
      color={isSelected ? 'knitto-blue-100' : 'white-100'}
      textColor={isSelected ? 'white-100' : 'black-100'}
      styleButton={{
        width: 60,
        height: 32,
        borderColor: colors['black-20'],
        borderWidth: 1,
      }}
      styleText={{fontSize: 12}}
      onPress={onPress}>
      {item}
    </Button>
  </View>
));

const TimeContent: React.FC<TimeContentProps> = ({
  pickedTime,
  onTimeChange,
  mode = 'hourMinuteSecond',
  useTwelveHour = false,
  timeFormat,
}) => {
  const hourListRef = useRef<ScrollViewInstance | null>(null);
  const minuteListRef = useRef<ScrollViewInstance | null>(null);
  const secondListRef = useRef<ScrollViewInstance | null>(null);

  const hoursData = useMemo(
    () => generateTimeData(useTwelveHour ? 12 : 24),
    [useTwelveHour],
  );
  const minutesSecondsData = useMemo(() => generateTimeData(60), []);

  useEffect(() => {
    const scrollToItem = (
      ref: React.RefObject<ScrollViewInstance | null>,
      data: string[],
      value: string,
    ) => {
      const index = data.indexOf(value);
      if (ref.current && index !== -1) {
        setTimeout(
          () =>
            ref.current?.scrollTo({
              y: index * ITEM_HEIGHT,
              animated: true,
            }),
          100,
        );
      }
    };

    const hourValue = pickedTime.format(useTwelveHour ? 'hh' : 'HH');
    scrollToItem(hourListRef, hoursData, hourValue);

    if (mode.includes('Minute')) {
      const minuteValue = pickedTime.format('mm');
      scrollToItem(minuteListRef, minutesSecondsData, minuteValue);
    }

    if (mode.includes('Second')) {
      const secondValue = pickedTime.format('ss');
      scrollToItem(secondListRef, minutesSecondsData, secondValue);
    }
  }, [pickedTime, hoursData, minutesSecondsData, mode, useTwelveHour]);

  const handleTimePartChange =
    (part: 'hour' | 'minute' | 'second') => (value: number) => {
      let newTime = pickedTime;
      if (part === 'hour') {
        if (useTwelveHour) {
          const currentPeriod = newTime.format('A');
          const isPM = currentPeriod === 'PM';
          let hour24 = value;
          if (isPM && value !== 12) {
            hour24 += 12;
          } else if (!isPM && value === 12) {
            hour24 = 0;
          }
          newTime = newTime.hour(hour24);
        } else {
          newTime = newTime.hour(value);
        }
      } else {
        newTime = newTime[part](value);
      }
      onTimeChange(newTime);
    };

  const handlePeriodChange = (period: 'AM' | 'PM') => {
    const currentHour = pickedTime.hour();
    let newHour = currentHour;
    if (period === 'PM' && currentHour < 12) {
      newHour += 12;
    } else if (period === 'AM' && currentHour >= 12) {
      newHour -= 12;
    }
    onTimeChange(pickedTime.hour(newHour));
  };

  const renderTimeList = (
    listRef: React.RefObject<ScrollViewInstance | null>,
    data: string[],
    selectedValue: string,
    onSelect: (value: number) => void,
  ) => {
    return (
      <View style={styles.listWrapper}>
        <ScrollView ref={listRef} showsVerticalScrollIndicator={false}>
          {data.map(item => (
            <TimeItem
              key={item}
              item={item}
              isSelected={item === selectedValue}
              onPress={() => onSelect(parseInt(item, 10))}
            />
          ))}
        </ScrollView>
      </View>
    );
  };

  const currentHour = pickedTime.format(useTwelveHour ? 'hh' : 'HH');
  const currentMinute = pickedTime.format('mm');
  const currentSecond = pickedTime.format('ss');
  const currentPeriod = pickedTime.format('A');

  return (
    <View style={styles.container}>
      <Button
        disabled
        size="small"
        rounded="small"
        styleButton={styles.displayTimeButton}>
        {pickedTime.format(timeFormat)}
      </Button>
      <Spacer height={8} />
      <View style={styles.timeListsContainer}>
        {renderTimeList(
          hourListRef,
          hoursData,
          currentHour,
          handleTimePartChange('hour'),
        )}
        {mode.includes('Minute') && (
          <>
            <Typography style={styles.separator}>:</Typography>
            {renderTimeList(
              minuteListRef,
              minutesSecondsData,
              currentMinute,
              handleTimePartChange('minute'),
            )}
          </>
        )}
        {mode.includes('Second') && (
          <>
            <Typography style={styles.separator}>:</Typography>
            {renderTimeList(
              secondListRef,
              minutesSecondsData,
              currentSecond,
              handleTimePartChange('second'),
            )}
          </>
        )}
      </View>
      {useTwelveHour && (
        <View style={styles.periodContainer}>
          <Button
            size="small"
            color={currentPeriod === 'AM' ? 'knitto-blue-100' : 'white-100'}
            onPress={() => handlePeriodChange('AM')}
            styleButton={styles.periodButton}>
            AM
          </Button>
          <Button
            size="small"
            color={currentPeriod === 'PM' ? 'knitto-blue-100' : 'white-100'}
            onPress={() => handlePeriodChange('PM')}
            styleButton={styles.periodButton}>
            PM
          </Button>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: colors['greyish-semi-dark'],
    borderRadius: 8,
    padding: 8,
  },
  displayTimeButton: {
    backgroundColor: colors['greyish-semi-dark-50'],
    width: '100%',
  },
  timeListsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: 150,
  },
  listWrapper: {
    height: '100%',
    flex: 1,
  },
  timeItemContainer: {
    alignItems: 'center',
    paddingVertical: 2,
    height: ITEM_HEIGHT,
  },
  separator: {
    fontSize: 24,
    color: colors['black-60'],
    marginHorizontal: 4,
    alignSelf: 'center',
  },
  periodContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
  },
  periodButton: {
    flex: 1,
    borderColor: colors['knitto-blue-100'],
    borderWidth: 1,
  },
});

export default TimeContent;
