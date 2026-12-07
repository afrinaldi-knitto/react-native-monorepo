import React, {useState, useEffect, useCallback, useMemo} from 'react';
import {View, StyleSheet, Pressable} from 'react-native';
import dayjs, {Dayjs} from 'dayjs';
import Modal from '../modal';
import Typography from '../typography';
import Button from '../button';
import CloseIcon from '../icon/close';
import {colors} from '@knitto/styles';
import type {TimePickerProps} from './types';
import TimeContent from './time-content';

const TimePicker: React.FC<TimePickerProps> = ({
  visible,
  onClose,
  onTimeSelected,
  value,
  title = 'Pilih Waktu',
  timeFormat: initialTimeFormat = 'HH:mm:ss',
  mode = 'hourMinuteSecond',
  useTwelveHour = false,
}) => {
  const [pickedTime, setPickedTime] = useState(dayjs());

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

  useEffect(() => {
    if (visible) {
      const initialTime = value ? dayjs(value, timeFormat) : dayjs();
      if (initialTime.isValid()) {
        setPickedTime(initialTime);
      } else {
        setPickedTime(dayjs());
      }
    }
  }, [value, timeFormat, visible]);

  const handleTimeChange = useCallback((time: Dayjs) => {
    setPickedTime(time);
  }, []);

  const handleSave = () => {
    onTimeSelected(pickedTime.format(timeFormat));
    onClose();
  };

  const handlePressNow = () => {
    setPickedTime(dayjs());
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

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      dismissOnBackdropPress
      headerContent={headerContent}
      footerContent={footerContent}
      rounded="medium">
      <View style={styles.content}>
        <TimeContent
          pickedTime={pickedTime}
          onTimeChange={handleTimeChange}
          mode={mode}
          useTwelveHour={useTwelveHour}
          timeFormat={timeFormat}
        />
      </View>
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

export default TimePicker;
