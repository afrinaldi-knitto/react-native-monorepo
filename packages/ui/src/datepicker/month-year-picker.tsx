import React, {useState, useEffect, useCallback} from 'react';
import {View, StyleSheet, Pressable} from 'react-native';
import dayjs, {Dayjs} from 'dayjs';
import Modal from '../modal';
import Typography from '../typography';
import Button from '../button';
import CloseIcon from '../icon/close';
import {colors} from '@knitto/styles';
import type {MonthYearPickerProps} from './types';
import MonthContent from './month-content';
import YearContent from './year-content';
import Spacer from '../spacer';

type InternalMode = 'monthOnly' | 'yearOnly';

const MonthYearPicker: React.FC<MonthYearPickerProps> = ({
  visible,
  onClose,
  onMonthYearSelected,
  value,
  title = 'Pilih Bulan & Tahun',
  monthYearFormat = 'MMMM YYYY',
  startYear = 2020,
  endYear = 2040,
}) => {
  const [displayDate, setDisplayDate] = useState(dayjs());
  const [internalMode, setInternalMode] = useState<InternalMode>('monthOnly');

  useEffect(() => {
    const initialDate = value ? dayjs(value, monthYearFormat) : dayjs();
    if (initialDate.isValid()) {
      setDisplayDate(initialDate);
    } else {
      setDisplayDate(dayjs());
    }
    if (visible) {
      setInternalMode('monthOnly');
    }
  }, [value, monthYearFormat, visible]);

  const handleMonthSelect = useCallback((date: Dayjs) => {
    setDisplayDate(date);
  }, []);

  const handleYearSelect = useCallback((date: Dayjs) => {
    setDisplayDate(date);
    setInternalMode('monthOnly');
  }, []);

  const handleSave = () => {
    onMonthYearSelected(displayDate.format(monthYearFormat));
    onClose();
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
          rounded="small"
          color="knitto-blue-100"
          onPress={handleSave}>
          Save
        </Button>
      </View>
    </View>
  );

  const renderContent = () => {
    switch (internalMode) {
      case 'monthOnly':
        return (
          <View>
            <Button
              disabled
              size="small"
              rounded="small"
              styleButton={styles.displayDateButton}>
              {displayDate.format('MMMM YYYY')}
            </Button>
            <Spacer height={8} />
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
    justifyContent: 'flex-end',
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
  displayDateButton: {
    marginBottom: 8,
    alignSelf: 'flex-start',
    backgroundColor: colors['greyish-semi-dark-50'],
  },
});

export default MonthYearPicker;
