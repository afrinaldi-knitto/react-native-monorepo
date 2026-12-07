import React, {useState, useEffect, useCallback, useMemo} from 'react';
import {View, StyleSheet, Pressable} from 'react-native';
import dayjs, {Dayjs} from 'dayjs';
import Modal from '../modal';
import Typography from '../typography';
import Button from '../button';
import CloseIcon from '../icon/close';
import {colors} from '@knitto/styles';
import type {DateTimePickerProps} from './types';
import DateContent from './date-content';
import MonthContent from './month-content';
import YearContent from './year-content';
import TimeContent from './time-content';
import Spacer from '../spacer';

type InternalMode = 'date' | 'monthOnly' | 'yearOnly' | 'time';

const DateTimePicker: React.FC<DateTimePickerProps> = ({
  visible,
  onClose,
  onDateTimeSelected,
  value,
  title = 'Pilih tanggal & waktu',
  dateFormat = 'YYYY-MM-DD',
  timeFormat: initialTimeFormat = 'HH:mm:ss',
  startYear = 2020,
  endYear = 2040,
  mode = 'hourMinuteSecond',
  useTwelveHour = false,
}) => {
  const [displayDate, setDisplayDate] = useState(dayjs());
  const [pickedDateTime, setPickedDateTime] = useState(dayjs());
  const [internalMode, setInternalMode] = useState<InternalMode>('date');

  const timeFormat = useMemo(() => {
    let format = initialTimeFormat;
    if (useTwelveHour) {
      format = format.replace('HH', 'hh');
      if (!format.includes('A')) {
        format = `${format} A`;
      }
    }
    return format;
  }, [initialTimeFormat, useTwelveHour]);

  const combinedFormat = `${dateFormat} ${timeFormat}`;

  useEffect(() => {
    const initialDateTime = value ? dayjs(value, combinedFormat) : dayjs();
    if (initialDateTime.isValid()) {
      setDisplayDate(initialDateTime);
      setPickedDateTime(initialDateTime);
    } else {
      const fallbackDate = dayjs();
      setDisplayDate(fallbackDate);
      setPickedDateTime(fallbackDate);
    }
    if (visible) {
      setInternalMode('date');
    }
  }, [value, combinedFormat, visible]);

  const handleDatePress = useCallback(
    (date: Dayjs) => {
      const newDateTime = pickedDateTime
        .year(date.year())
        .month(date.month())
        .date(date.date());
      if (date.isSame(displayDate, 'month')) {
        setPickedDateTime(newDateTime);
      } else {
        setDisplayDate(newDateTime);
      }
    },
    [displayDate, pickedDateTime],
  );

  const handleTimeChange = useCallback(
    (time: Dayjs) => {
      const newDateTime = pickedDateTime
        .hour(time.hour())
        .minute(time.minute())
        .second(time.second());
      setPickedDateTime(newDateTime);
    },
    [pickedDateTime],
  );

  const handleMonthSelect = useCallback((date: Dayjs) => {
    setDisplayDate(date);
    setInternalMode('date');
  }, []);

  const handleYearSelect = useCallback((date: Dayjs) => {
    setDisplayDate(date);
    setInternalMode('monthOnly');
  }, []);

  const handleSave = () => {
    onDateTimeSelected(pickedDateTime.format(combinedFormat));
    onClose();
  };

  const handlePressNow = () => {
    const now = dayjs();
    setDisplayDate(now);
    setPickedDateTime(now);
    setInternalMode('date');
  };

  const changeMonth = (amount: number) => {
    setDisplayDate(prev => prev.add(amount, 'month'));
  };

  const headerContent = (
    <View style={styles.header}>
      <Typography size="reportTitle" style={styles.titleText}>
        {title}
      </Typography>
      <Pressable onPress={onClose} hitSlop={10}>
        <CloseIcon color={colors['black-80']} size={24} />
      </Pressable>
    </View>
  );

  const handleFooterButtonPress = () => {
    if (internalMode === 'time') {
      setInternalMode('date');
    } else {
      handleSave();
    }
  };

  const footerContent = (
    <View style={styles.footer}>
      <View style={styles.divider} />
      <View style={styles.footerActions}>
        <Button
          size="small"
          variant="filled"
          color="white-100"
          onPress={handlePressNow}>
          Now
        </Button>
        <Button
          size="small"
          rounded="small"
          color="knitto-blue-100"
          onPress={handleFooterButtonPress}>
          {internalMode === 'time' ? 'Next' : 'Save'}
        </Button>
      </View>
    </View>
  );

  const renderContent = () => {
    switch (internalMode) {
      case 'date':
        return (
          <DateContent
            displayDate={displayDate}
            pickedDate={pickedDateTime}
            onDatePress={handleDatePress}
            onChangeMonth={changeMonth}
            onSwitchToMonthMode={() => setInternalMode('monthOnly')}
            pickedTime={pickedDateTime}
            onSwitchToTimeMode={() => setInternalMode('time')}
            timeFormat={timeFormat}
          />
        );
      case 'monthOnly':
        return (
          <View>
            <Button
              variant="outlined"
              size="small"
              rounded="small"
              styleButton={styles.monthYearButton}
              onPress={() => setInternalMode('yearOnly')}>
              {displayDate.format('YYYY')}
            </Button>
            <Spacer height={8} />
            <MonthContent
              displayDate={displayDate}
              onMonthSelect={handleMonthSelect}
            />
          </View>
        );
      case 'yearOnly':
        return (
          <YearContent
            displayDate={displayDate}
            onYearSelect={handleYearSelect}
            startYear={startYear}
            endYear={endYear}
          />
        );
      case 'time':
        return (
          <TimeContent
            pickedTime={pickedDateTime}
            onTimeChange={handleTimeChange}
            mode={mode}
            useTwelveHour={useTwelveHour}
            timeFormat={timeFormat}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      dismissOnBackdropPress
      headerContent={headerContent}
      footerContent={footerContent}
      rounded="medium">
      <View style={styles.content}>{renderContent()}</View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  titleText: {
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'column',
  },
  divider: {
    height: 1,
    width: '100%',
    backgroundColor: colors['greyish-semi-dark'],
  },
  footerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  monthYearButton: {
    borderColor: colors['knitto-blue-100'],
    backgroundColor: colors['knitto-blue-60'],
  },
});

export default DateTimePicker;
