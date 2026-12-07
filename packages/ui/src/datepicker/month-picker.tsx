import React, {useState, useEffect} from 'react';
import {View, StyleSheet, Pressable, FlatList} from 'react-native';
import dayjs from 'dayjs';
import Modal from '../modal';
import Typography from '../typography';
import Button from '../button';
import CloseIcon from '../icon/close';
import {colors} from '@knitto/styles';
import type {MonthPickerProps} from './types';

const MONTHS = Array.from({length: 12}, (_, i) =>
  dayjs().month(i).format('MMMM'),
);

const MonthPicker: React.FC<MonthPickerProps> = ({
  visible,
  onClose,
  onMonthSelected,
  value,
  title = 'Pilih Bulan',
  monthFormat = 'MM',
}) => {
  const [pickedMonth, setPickedMonth] = useState(0);

  useEffect(() => {
    if (visible) {
      const initialMonth = value ? dayjs(value, monthFormat) : dayjs();
      if (initialMonth.isValid()) {
        setPickedMonth(initialMonth.month());
      } else {
        setPickedMonth(dayjs().month());
      }
    }
  }, [value, monthFormat, visible]);

  const handleSave = () => {
    const selectedMonthString = dayjs().month(pickedMonth).format(monthFormat);
    onMonthSelected(selectedMonthString);
    onClose();
  };

  const renderMonthItem = ({item, index}: {item: string; index: number}) => {
    const isSelected = index === pickedMonth;
    return (
      <View style={styles.monthContainer}>
        <Button
          size="small"
          rounded="small"
          color={isSelected ? 'knitto-blue-100' : 'white-100'}
          textColor={isSelected ? 'white-100' : 'black-100'}
          styleText={{fontSize: 11}}
          onPress={() => setPickedMonth(index)}>
          {item}
        </Button>
      </View>
    );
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

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      dismissOnBackdropPress
      headerContent={headerContent}
      footerContent={footerContent}
      rounded="medium">
      <View style={styles.content}>
        <View style={styles.monthGridContainer}>
          <FlatList
            data={MONTHS}
            renderItem={renderMonthItem}
            keyExtractor={item => item}
            numColumns={3}
            key={'month-list-picker'}
          />
        </View>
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
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  displayDateButton: {
    marginBottom: 8,
    alignSelf: 'flex-start',
    backgroundColor: colors['greyish-semi-dark-50'],
  },
  monthGridContainer: {
    padding: 4,
    borderWidth: 1,
    borderColor: colors['greyish-semi-dark'],
    borderRadius: 8,
  },
  monthContainer: {
    flex: 1 / 3,
  },
});

export default MonthPicker;
