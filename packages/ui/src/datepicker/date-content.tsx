import React, {useCallback, useMemo} from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Dimensions,
  Pressable,
  TouchableOpacity,
} from 'react-native';
import {Dayjs} from 'dayjs';
import dayjs from 'dayjs';
import '@knitto/utils/dayjs-setup';
import Typography from '../typography';
import Button from '../button';
import {colors} from '@knitto/styles';
import type {DatePickerContentProps} from './types';
import Spacer from '../spacer';
import ChevronLineIcon from '../icon/chevron-line';

const {width: screenWidth} = Dimensions.get('window');
const DAY_BOX_SIZE = Math.floor((screenWidth * 0.8 - 32) / 7);

const DateContent: React.FC<
  Pick<
    DatePickerContentProps,
    | 'displayDate'
    | 'pickedDate'
    | 'onDatePress'
    | 'onChangeMonth'
    | 'onSwitchToMonthMode'
  > & {
    pickedTime?: Dayjs;
    onSwitchToTimeMode?: () => void;
    timeFormat?: string;
  }
> = ({
  displayDate,
  pickedDate,
  onDatePress,
  onChangeMonth,
  onSwitchToMonthMode,
  pickedTime,
  onSwitchToTimeMode,
  timeFormat,
}) => {
  const calendarGrid = useMemo(() => {
    const firstDayOfMonth = displayDate.locale('en').startOf('month');
    const startDay = firstDayOfMonth.startOf('week');
    const grid: Dayjs[] = [];
    let currentDay = startDay;
    for (let i = 0; i < 42; i++) {
      grid.push(currentDay.locale('id'));
      currentDay = currentDay.add(1, 'day');
    }
    return grid;
  }, [displayDate]);

  const renderDateItem = useCallback(
    ({item}: {item: Dayjs}) => {
      const isPicked = item.isSame(pickedDate, 'day');
      const isToday = item.isSame(dayjs(), 'day');
      const isCurrentMonth = item.isSame(displayDate, 'month');
      const isSunday = item.day() === 0;

      const textStyle: any[] = [styles.dayText];
      const boxStyle: any[] = [styles.dayBox];

      if (isSunday) textStyle.push(styles.sundayText);
      if (!isCurrentMonth) textStyle.push(styles.otherMonthText);

      if (isPicked) {
        boxStyle.push(styles.pickedDayBox);
        if (!isCurrentMonth) {
          boxStyle.push({opacity: 0.6});
        }
      } else if (isToday) {
        boxStyle.push(styles.todayBox);
      }

      return (
        <Pressable style={boxStyle} onPress={() => onDatePress(item)}>
          <Typography style={textStyle}>{item.format('D')}</Typography>
        </Pressable>
      );
    },
    [pickedDate, displayDate, onDatePress],
  );

  return (
    <View style={styles.dateContainer}>
      <View style={styles.displayContainer}>
        <Button
          disabled
          size="tiny"
          rounded="small"
          styleButton={styles.displayDateButton}>
          <Typography size="reportTitle" style={{color: colors['navy-100']}}>
            {pickedDate.locale('id').format('DD MMMM YYYY')}
          </Typography>
        </Button>
        {pickedTime && onSwitchToTimeMode && timeFormat && (
          <>
            <Typography style={styles.separator}>:</Typography>
            <Button
              size="small"
              rounded="small"
              variant="outlined"
              onPress={onSwitchToTimeMode}
              styleButton={styles.displayTimeButton}>
              {pickedTime.format(timeFormat)}
            </Button>
          </>
        )}
      </View>

      <View style={styles.monthNavigator}>
        <Button
          variant="outlined"
          size="small"
          onPress={() => onChangeMonth(-1)}
          styleButton={styles.navButton}
          rounded="small"
          Icon={
            <ChevronLineIcon
              rotate="left"
              color={colors['white-100']}
              size={16}
            />
          }
        />
        <TouchableOpacity
          style={styles.monthYearButton}
          onPress={onSwitchToMonthMode}>
          <Typography
            size="reportTitle"
            style={{color: colors['navy-100'], textAlign: 'center'}}>
            {displayDate.locale('id').format('MMMM    YYYY')}
          </Typography>
        </TouchableOpacity>
        <Button
          variant="outlined"
          size="small"
          onPress={() => onChangeMonth(1)}
          styleButton={styles.navButton}
          rounded="small"
          Icon={
            <ChevronLineIcon
              rotate="right"
              color={colors['white-100']}
              size={16}
            />
          }
        />
      </View>

      <View style={styles.dayHeaderContainer}>
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
          <Typography
            key={day}
            size="reportContent"
            style={[styles.dayHeaderText, day === 'Su' && styles.sundayText]}>
            {day}
          </Typography>
        ))}
      </View>
      <View style={styles.divider} />
      <Spacer height={4} />

      <FlatList
        data={calendarGrid}
        renderItem={renderDateItem}
        keyExtractor={item => item.toISOString()}
        numColumns={7}
        scrollEnabled={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  dateContainer: {
    alignItems: 'center',
  },
  displayContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  displayDateButton: {
    backgroundColor: colors['greyish-semi-dark-50'],
    paddingHorizontal: 16,
    borderWidth: 0,
  },
  separator: {
    marginHorizontal: 8,
    fontSize: 16,
  },
  displayTimeButton: {
    borderColor: colors['knitto-blue-100'],
    backgroundColor: colors['knitto-blue-60'],
  },
  monthNavigator: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 16,
  },
  navButton: {
    width: 34,
    height: 34,
    backgroundColor: colors['navy-100'],
  },
  monthYearButton: {
    flex: 1,
    height: 34,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginHorizontal: 8,
  },
  dayHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 8,
  },
  dayHeaderText: {
    fontWeight: 'bold',
    width: DAY_BOX_SIZE,
    textAlign: 'center',
    fontSize: 11,
    color: colors['black-100'],
  },
  divider: {
    height: 1,
    width: '100%',
    backgroundColor: colors['greyish-semi-dark'],
  },
  dayBox: {
    width: DAY_BOX_SIZE,
    height: DAY_BOX_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayText: {
    color: colors['black-100'],
    fontSize: 11,
  },
  pickedDayBox: {
    backgroundColor: colors['knitto-blue-40'],
    borderWidth: 1,
    borderColor: colors['navy-100'],
  },
  todayBox: {
    backgroundColor: colors['greyish-semi-dark'],
  },
  otherMonthText: {
    color: colors['black-40'],
  },
  sundayText: {
    color: 'red',
  },
});

export default DateContent;
