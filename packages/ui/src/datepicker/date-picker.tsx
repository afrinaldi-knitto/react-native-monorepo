import React, {
  useState,
  useEffect,
  useCallback,
  useLayoutEffect,
} from 'react';
import {View, StyleSheet, Pressable} from 'react-native';
import dayjs, {Dayjs} from 'dayjs';
import '@knitto/utils/dayjs-setup';
import Modal from '../modal';
import Typography from '../typography';
import Button from '../button';
import CloseIcon from '../icon/close';
import {colors} from '@knitto/styles';
import type {DatePickerProps} from './types';
import DateContent from './date-content';
import MonthYearPanel, {clampYear} from './month-year-panel';

type InternalMode = 'date' | 'monthYear';

const DatePicker: React.FC<DatePickerProps> = ({
  visible,
  onClose,
  onDateSelected,
  value,
  title = 'Pilih tanggal',
  dateFormat = 'YYYY-MM-DD',
  startYear = 2020,
  endYear = 2040,
}) => {
  const [displayDate, setDisplayDate] = useState(() => dayjs().locale('id'));
  const [pickedDate, setPickedDate] = useState(() => dayjs().locale('id'));
  const [internalMode, setInternalMode] = useState<InternalMode>('date');
  const [monthYearDraft, setMonthYearDraft] = useState<Dayjs>(() =>
    dayjs().locale('id'),
  );

  useEffect(() => {
    const initialDate = value ? dayjs(value, dateFormat) : dayjs();
    if (initialDate.isValid()) {
      const localized = initialDate.locale('id');
      setDisplayDate(localized);
      setPickedDate(localized);
    } else {
      const now = dayjs().locale('id');
      setDisplayDate(now);
      setPickedDate(now);
    }
    if (visible) {
      setInternalMode('date');
    }
  }, [value, dateFormat, visible]);

  useLayoutEffect(() => {
    if (!visible || internalMode !== 'monthYear') {
      return;
    }
    setMonthYearDraft(displayDate.locale('id'));
  }, [visible, internalMode, displayDate]);

  const handleDatePress = useCallback(
    (date: Dayjs) => {
      const d = date.locale('id');
      if (d.isSame(displayDate, 'month')) {
        setPickedDate(d);
      } else {
        setDisplayDate(d);
      }
    },
    [displayDate],
  );

  const handleSave = () => {
    onDateSelected(pickedDate.format(dateFormat));
    onClose();
  };

  const handlePressNow = () => {
    const now = dayjs().locale('id');
    setDisplayDate(now);
    setPickedDate(now);
    setInternalMode('date');
  };

  const handlePilihMonthYear = () => {
    const d = monthYearDraft;
    const target = displayDate.year(d.year()).month(d.month()).locale('id');
    const maxDay = target.daysInMonth();
    const day = Math.min(displayDate.date(), maxDay);
    setDisplayDate(target.date(day).locale('id'));
    setInternalMode('date');
  };

  const handleFooterNow = () => {
    if (internalMode === 'monthYear') {
      setMonthYearDraft(clampYear(dayjs().locale('id'), startYear, endYear));
      return;
    }
    handlePressNow();
  };

  const handleFooterPrimary = () => {
    if (internalMode === 'monthYear') {
      handlePilihMonthYear();
      return;
    }
    handleSave();
  };

  const changeMonth = (amount: number) => {
    setDisplayDate(prev => prev.add(amount, 'month').locale('id'));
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
          textColor="navy-100"
          onPress={handleFooterNow}>
          Now
        </Button>
        <Button
          size="small"
          rounded="small"
          color="navy-100"
          onPress={handleFooterPrimary}>
          {internalMode === 'monthYear' ? 'Pilih' : 'Simpan'}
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
            pickedDate={pickedDate}
            onDatePress={handleDatePress}
            onChangeMonth={changeMonth}
            onSwitchToMonthMode={() => setInternalMode('monthYear')}
          />
        );
      case 'monthYear':
        return (
          <MonthYearPanel
            draft={monthYearDraft}
            onDraftChange={setMonthYearDraft}
            minYear={startYear}
            maxYear={endYear}
            previewFormat="MMMM YYYY"
            visible={visible && internalMode === 'monthYear'}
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
});

export default DatePicker;
