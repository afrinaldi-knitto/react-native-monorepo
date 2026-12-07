import React, {useMemo} from 'react';
import {View, StyleSheet, Dimensions, Pressable} from 'react-native';
import dayjs, {Dayjs} from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import Typography from '../typography';
import Button from '../button';
import ChevronIcon from '../icon/chevron';
import {colors} from '@knitto/styles';
import type {RangeDateContentProps} from './types';
import Spacer from '../spacer';

dayjs.extend(isBetween);
dayjs.extend(isSameOrBefore);

const {width: screenWidth} = Dimensions.get('window');
const DAY_BOX_SIZE = Math.floor((screenWidth * 0.8 - 32) / 7);

const RangeDateContent: React.FC<RangeDateContentProps> = ({
  displayDate,
  pickedRange,
  activeSelection,
  onDatePress,
  onChangeMonth,
  onSwitchToMonthMode,
  onSelectMode,
}) => {
  const calendarGrid = useMemo(() => {
    const firstDayOfMonth = displayDate.startOf('month');
    const startDay = firstDayOfMonth.startOf('week');
    const grid: Dayjs[] = [];
    let currentDay = startDay;
    for (let i = 0; i < 42; i++) {
      grid.push(currentDay);
      currentDay = currentDay.add(1, 'day');
    }
    return grid;
  }, [displayDate]);

  const startDate = pickedRange.startDate ? dayjs(pickedRange.startDate) : null;
  const endDate = pickedRange.endDate ? dayjs(pickedRange.endDate) : null;

  return (
    <View style={styles.dateContainer}>
      <View style={styles.displayContainer}>
        <Button
          size="small"
          rounded="small"
          variant={activeSelection === 'startDate' ? 'filled' : 'outlined'}
          onPress={() => onSelectMode('startDate')}
          styleButton={styles.displayDateButton}>
          {startDate ? startDate.format('DD MMM YYYY') : 'Start Date'}
        </Button>
        <Typography style={styles.separator}>-</Typography>
        <Button
          size="small"
          rounded="small"
          variant={activeSelection === 'endDate' ? 'filled' : 'outlined'}
          onPress={() => onSelectMode('endDate')}
          styleButton={styles.displayDateButton}>
          {endDate ? endDate.format('DD MMM YYYY') : 'End Date'}
        </Button>
      </View>

      <View style={styles.monthNavigator}>
        <Button
          variant="outlined"
          size="small"
          onPress={() => onChangeMonth(-1)}
          styleButton={styles.navButton}
          rounded="small"
          Icon={
            <ChevronIcon
              rotate="left"
              color={colors['knitto-blue-100']}
              size={16}
            />
          }
        />
        <Button
          variant="outlined"
          size="small"
          rounded="small"
          styleButton={styles.monthYearButton}
          onPress={onSwitchToMonthMode}>
          {displayDate.format('MMMM YYYY')}
        </Button>
        <Button
          variant="outlined"
          size="small"
          onPress={() => onChangeMonth(1)}
          styleButton={styles.navButton}
          rounded="small"
          Icon={
            <ChevronIcon
              rotate="right"
              color={colors['knitto-blue-100']}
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

      <View style={styles.calendarGrid}>
        {calendarGrid.map(item => {
          const isCurrentMonth = item.isSame(displayDate, 'month');
          const isSunday = item.day() === 0;
          const isToday = item.isSame(dayjs(), 'day');

          const isStartDate = startDate && item.isSame(startDate, 'day');
          const isEndDate = endDate && item.isSame(endDate, 'day');
          const isInRange =
            startDate && endDate && item.isBetween(startDate, endDate, 'day');

          let isDisabled = false;
          if (activeSelection === 'endDate' && startDate) {
            isDisabled = item.isSameOrBefore(startDate, 'day');
          } else if (activeSelection === 'startDate' && endDate) {
            isDisabled = item.isAfter(endDate, 'day');
          }

          const textStyle: any[] = [styles.dayText];
          const boxStyle: any[] = [styles.dayBox];

          if (isSunday) {
            textStyle.push(styles.sundayText);
          }
          if (!isCurrentMonth) {
            textStyle.push(styles.otherMonthText);
          }
          if (isDisabled) {
            boxStyle.push(styles.disabledBox);
            textStyle.push(styles.disabledText);
          }

          if (isStartDate || isEndDate || isInRange) {
            textStyle.push(styles.pickedDayText);
            if (isStartDate) {
              boxStyle.push(styles.startDateBox);
            } else if (isEndDate) {
              boxStyle.push(styles.endDateBox);
            } else {
              boxStyle.push(styles.inRangeBox);
            }
            if (!isCurrentMonth) {
              boxStyle.push({opacity: 0.6});
            }
          } else if (isToday) {
            boxStyle.push(styles.todayBox);
          }

          return (
            <Pressable
              key={item.toISOString()}
              style={boxStyle}
              onPress={() => !isDisabled && onDatePress(item)}
              disabled={isDisabled}>
              <Typography style={textStyle}>{item.format('D')}</Typography>
            </Pressable>
          );
        })}
      </View>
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
    marginBottom: 8,
    gap: 8,
  },
  displayDateButton: {
    flex: 1,
  },
  separator: {
    fontSize: 16,
    color: colors['black-60'],
  },
  monthNavigator: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 16,
  },
  navButton: {
    borderColor: colors['knitto-blue-100'],
    backgroundColor: colors['knitto-blue-60'],
  },
  monthYearButton: {
    flex: 1,
    marginHorizontal: 8,
    borderColor: colors['knitto-blue-100'],
    backgroundColor: colors['knitto-blue-60'],
  },
  dayHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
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
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    rowGap: 1,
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
  pickedDayText: {
    color: colors['white-100'],
    fontWeight: 'bold',
  },
  inRangeBox: {
    backgroundColor: colors['knitto-blue-100'],
    borderRadius: 0,
  },
  startDateBox: {
    backgroundColor: colors['knitto-blue-100'],
    borderTopStartRadius: 16,
    borderBottomStartRadius: 16,
  },
  endDateBox: {
    backgroundColor: colors['knitto-blue-100'],
    borderTopEndRadius: 16,
    borderBottomEndRadius: 16,
  },
  todayBox: {
    backgroundColor: colors['greyish-semi-dark'],
    borderRadius: 4,
  },
  otherMonthText: {
    color: colors['black-40'],
  },
  sundayText: {
    color: 'red',
  },
  disabledBox: {
    backgroundColor: '#f8f8f8',
  },
  disabledText: {
    color: '#ccc',
  },
});

export default RangeDateContent;
