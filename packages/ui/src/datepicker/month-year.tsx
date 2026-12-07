import React, {useLayoutEffect, useMemo, useState} from 'react';
import {View, StyleSheet} from 'react-native';
import dayjs, {Dayjs} from 'dayjs';
import '@knitto/utils/dayjs-setup';
import Modal from '../modal';
import Typography from '../typography';
import Button from '../button';
import {colors} from '@knitto/styles';
import type {MonthYearPickerProps} from './types';
import MonthYearPanel, {clampYear} from './month-year-panel';

const isValidMonthYearFormat = (format: string): boolean => {
  if (!format.trim()) {
    return false;
  }
  const stripped = format.replace(/\[.*?\]/g, '');
  const hasYear = /Y{1,4}/.test(stripped);
  const withoutYears = stripped.replace(/Y{1,4}/g, '');
  const hasMonth =
    /MMMM|MMM|M|MM/.test(withoutYears) ||
    /(^|[^M])M([^M]|$)/.test(withoutYears);
  return hasYear && hasMonth;
};

const resolveEffectiveFormat = (
  monthYearFormat: string | undefined,
): string => {
  const candidate = monthYearFormat ?? 'MMMM YYYY';
  if (!isValidMonthYearFormat(candidate)) {
    return 'MMMM YYYY';
  }
  return candidate;
};

export const resolveMonthYearOutputFormat = (
  monthYearFormat: string | undefined,
  callbackMonthYearFormat: string | undefined,
): string => {
  const effectiveDisplay = resolveEffectiveFormat(monthYearFormat);
  if (!callbackMonthYearFormat?.trim()) {
    return effectiveDisplay;
  }
  const trimmed = callbackMonthYearFormat.trim();
  return isValidMonthYearFormat(trimmed) ? trimmed : effectiveDisplay;
};

const parseDraft = (
  value: string | undefined,
  effectiveFormat: string,
  minY: number,
  maxY: number,
): Dayjs => {
  let base: Dayjs;
  if (value && value.trim()) {
    const parsed = dayjs(value, effectiveFormat, true);
    base = parsed.isValid() ? parsed : dayjs();
  } else {
    base = dayjs();
  }
  return clampYear(base.locale('id'), minY, maxY);
};

export const MonthYearModal: React.FC<MonthYearPickerProps> = ({
  visible,
  onClose,
  onMonthYearSelected,
  value,
  title = 'Pilih Periode',
  monthYearFormat = 'MMMM YYYY',
  callbackMonthYearFormat,
  startYear,
  endYear,
}) => {
  const effectiveFormat = useMemo(
    () => resolveEffectiveFormat(monthYearFormat),
    [monthYearFormat],
  );

  const outputFormat = useMemo(
    () =>
      resolveMonthYearOutputFormat(monthYearFormat, callbackMonthYearFormat),
    [monthYearFormat, callbackMonthYearFormat],
  );

  const [minY, maxY] = useMemo(() => {
    const s = startYear ?? dayjs().year() - 10;
    const e = endYear ?? dayjs().year() + 10;
    return s <= e ? [s, e] : [e, s];
  }, [startYear, endYear]);

  const [draft, setDraft] = useState<Dayjs>(() => dayjs().locale('id'));

  useLayoutEffect(() => {
    if (!visible) {
      return;
    }
    setDraft(parseDraft(value, effectiveFormat, minY, maxY));
  }, [visible, value, effectiveFormat, minY, maxY]);

  const handleNow = () => {
    setDraft(clampYear(dayjs().locale('id'), minY, maxY));
  };

  const handleSave = () => {
    onMonthYearSelected(draft.locale('id').format(outputFormat));
    onClose();
  };

  const headerContent = (
    <View style={styles.header}>
      <Typography size="strong" style={styles.titleText}>
        {title}
      </Typography>
    </View>
  );

  const footerContent = (
    <View style={styles.footer}>
      <View style={styles.footerActions}>
        <Button
          color="white-100"
          size="small"
          rounded="small"
          styleText={{color: colors['navy-100']}}
          onPress={handleNow}>
          Now
        </Button>
        <Button
          size="small"
          rounded="small"
          color="navy-100"
          onPress={handleSave}>
          Simpan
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
      <View style={styles.body}>
        <MonthYearPanel
          draft={draft}
          onDraftChange={setDraft}
          minYear={minY}
          maxYear={maxY}
          previewFormat={effectiveFormat}
          visible={visible}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    alignItems: 'flex-start',
  },
  titleText: {
    fontWeight: '600',
  },
  body: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  footerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

export default MonthYearModal;
