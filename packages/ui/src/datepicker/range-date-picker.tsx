import React, {useState, useEffect, useCallback} from 'react';
import {View, StyleSheet, Pressable} from 'react-native';
import dayjs, {Dayjs} from 'dayjs';
import Modal from '../modal';
import Typography from '../typography';
import Button from '../button';
import CloseIcon from '../icon/close';
import {colors} from '@knitto/styles';
import type {RangeDatePickerProps, ActiveDateSelection} from './types';
import RangeDateContent from './range-date-content';
import MonthContent from './month-content';
import YearContent from './year-content';
import Spacer from '../spacer';

type InternalMode = 'date' | 'monthOnly' | 'yearOnly';

const RangeDatePicker: React.FC<RangeDatePickerProps> = ({
  visible,
  onClose,
  onRangeDateSelected,
  value,
  title = 'Pilih rentang tanggal',
  dateFormat = 'YYYY-MM-DD',
  startYear = 2020,
  endYear = 2040,
}) => {
  const [displayDate, setDisplayDate] = useState(dayjs());
  const [pickedRange, setPickedRange] = useState<{
    startDate: Dayjs | null;
    endDate: Dayjs | null;
  }>({
    startDate: null,
    endDate: null,
  });
  const [internalMode, setInternalMode] = useState<InternalMode>('date');
  const [activeSelection, setActiveSelection] =
    useState<ActiveDateSelection>('startDate');

  useEffect(() => {
    if (visible) {
      const today = dayjs();
      setDisplayDate(today);

      const initialStartDate =
        value?.startDate && dayjs(value.startDate, dateFormat).isValid()
          ? dayjs(value.startDate, dateFormat)
          : null;
      const initialEndDate =
        value?.endDate && dayjs(value.endDate, dateFormat).isValid()
          ? dayjs(value.endDate, dateFormat)
          : null;

      setPickedRange({
        startDate: initialStartDate,
        endDate: initialEndDate,
      });
      setActiveSelection('startDate');
      setInternalMode('date');
    }
  }, [value, dateFormat, visible]);

  const handleDatePress = useCallback(
    (date: Dayjs) => {
      if (!date.isSame(displayDate, 'month')) {
        setDisplayDate(date);
        return;
      }
      if (activeSelection === 'startDate') {
        setPickedRange(prev => ({...prev, startDate: date}));
        setActiveSelection('endDate');
      } else {
        setPickedRange(prev => ({...prev, endDate: date}));
      }
    },
    [activeSelection, displayDate],
  );

  const handleMonthSelect = useCallback((date: Dayjs) => {
    setDisplayDate(date);
    setInternalMode('date');
  }, []);

  const handleYearSelect = useCallback((date: Dayjs) => {
    setDisplayDate(date);
    setInternalMode('monthOnly');
  }, []);

  const handlePressNow = () => {
    const now = dayjs();
    setDisplayDate(now);
    setInternalMode('date');
  };

  const handleSave = () => {
    onRangeDateSelected({
      startDate: pickedRange.startDate
        ? pickedRange.startDate.format(dateFormat)
        : null,
      endDate: pickedRange.endDate
        ? pickedRange.endDate.format(dateFormat)
        : null,
    });
    onClose();
  };

  const handleClear = () => {
    setPickedRange({startDate: null, endDate: null});
    setActiveSelection('startDate');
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
        <View style={styles.rightFooterActions}>
          <Button
            size="small"
            variant="outlined"
            color="knitto-blue-100"
            rounded="small"
            onPress={handleClear}>
            Clear
          </Button>
          <Button
            size="small"
            rounded="small"
            color="knitto-blue-100"
            onPress={handleSave}
            disabled={!pickedRange.startDate || !pickedRange.endDate}>
            Save
          </Button>
        </View>
      </View>
    </View>
  );

  const renderContent = () => {
    switch (internalMode) {
      case 'date':
        return (
          <RangeDateContent
            displayDate={displayDate}
            pickedRange={pickedRange}
            activeSelection={activeSelection}
            onDatePress={handleDatePress}
            onChangeMonth={changeMonth}
            onSwitchToMonthMode={() => setInternalMode('monthOnly')}
            onSelectMode={setActiveSelection}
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
  rightFooterActions: {
    flexDirection: 'row',
    gap: 8,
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

export default RangeDatePicker;
