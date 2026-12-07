import React, {useEffect, useMemo, useRef} from 'react';
import {View, StyleSheet, ScrollView, Pressable} from 'react-native';
import type {ScrollViewInstance} from 'react-native';
import dayjs, {Dayjs} from 'dayjs';
import '@knitto/utils/dayjs-setup';
import Typography from '../typography';
import Spacer from '../spacer';
import {colors} from '@knitto/styles';

export const ITEM_HEIGHT = 36;
export const LIST_VIEW_HEIGHT = 200;

const MONTH_INDICES = Array.from({length: 12}, (_, i) => i);

export const clampYear = (d: Dayjs, minY: number, maxY: number): Dayjs => {
  const y = d.year();
  if (y < minY) {
    return d.year(minY);
  }
  if (y > maxY) {
    return d.year(maxY);
  }
  return d;
};

const getMonthLabel = (monthIndex: number): string =>
  dayjs().month(monthIndex).locale('id').format('MMMM');

const PickerRow: React.FC<{
  label: string;
  selected: boolean;
  onPress: () => void;
}> = React.memo(({label, selected, onPress}) => (
  <View style={styles.pickerItemContainer}>
    <Pressable
      android_ripple={{
        color: colors['navy-100'],
        borderless: false,
        foreground: true,
      }}
      style={[
        styles.rowButton,
        {
          backgroundColor: selected ? colors['navy-100'] : colors['white-100'],
        },
      ]}
      onPress={onPress}>
      <Typography
        size="reportContent"
        style={{color: selected ? colors['white-100'] : colors['black-100']}}>
        {label}
      </Typography>
    </Pressable>
  </View>
));

PickerRow.displayName = 'PickerRow';

export interface MonthYearPanelProps {
  draft: Dayjs;
  onDraftChange: (next: Dayjs) => void;
  minYear: number;
  maxYear: number;
  previewFormat?: string;
  visible: boolean;
}

export const MonthYearPanel: React.FC<MonthYearPanelProps> = ({
  draft,
  onDraftChange,
  minYear,
  maxYear,
  previewFormat = 'MMMM YYYY',
  visible,
}) => {
  const [minY, maxY] = useMemo(() => {
    return minYear <= maxYear ? [minYear, maxYear] : [maxYear, minYear];
  }, [minYear, maxYear]);

  const years = useMemo(
    () => Array.from({length: maxY - minY + 1}, (_, i) => minY + i),
    [minY, maxY],
  );

  const monthScrollRef = useRef<ScrollViewInstance | null>(null);
  const yearScrollRef = useRef<ScrollViewInstance | null>(null);

  useEffect(() => {
    if (!visible) {
      return;
    }

    const scrollToItem = (
      ref: React.RefObject<ScrollViewInstance | null>,
      index: number,
    ) => {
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

    const monthIndex = draft.month();
    scrollToItem(monthScrollRef, monthIndex);

    const yearIndex = years.indexOf(draft.year());
    scrollToItem(yearScrollRef, yearIndex);
  }, [visible, draft, years]);

  const previewText = draft.locale('id').format(previewFormat);

  return (
    <View style={styles.wrapper}>
      <View style={styles.previewBadge}>
        <Typography size="reportTitle" style={styles.previewText}>
          {previewText}
        </Typography>
      </View>
      <Spacer height={12} />
      <View style={styles.columnHeaders}>
        <View style={styles.columnHeader}>
          <Typography size="reportTitle" style={styles.columnHeaderText}>
            Bulan
          </Typography>
        </View>
        <View style={styles.columnHeader}>
          <Typography size="reportTitle" style={styles.columnHeaderText}>
            Tahun
          </Typography>
        </View>
      </View>
      <View style={styles.listsRow}>
        <View style={styles.listWrapper}>
          <ScrollView
            ref={monthScrollRef}
            showsVerticalScrollIndicator={false}
            style={styles.scroll}>
            {MONTH_INDICES.map(monthIndex => (
              <PickerRow
                key={monthIndex}
                label={getMonthLabel(monthIndex)}
                selected={draft.month() === monthIndex}
                onPress={() =>
                  onDraftChange(clampYear(draft.month(monthIndex), minY, maxY))
                }
              />
            ))}
          </ScrollView>
        </View>
        <View style={styles.listWrapper}>
          <ScrollView
            ref={yearScrollRef}
            showsVerticalScrollIndicator={false}
            style={styles.scroll}>
            {years.map(year => (
              <PickerRow
                key={year}
                label={String(year)}
                selected={draft.year() === year}
                onPress={() =>
                  onDraftChange(clampYear(draft.year(year), minY, maxY))
                }
              />
            ))}
          </ScrollView>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingBottom: 8,
  },
  previewBadge: {
    backgroundColor: colors['greyish-semi-dark'],
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  previewText: {
    color: colors['navy-100'],
    fontWeight: '600',
  },
  columnHeaders: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  columnHeader: {
    flex: 1,
    alignItems: 'center',
  },
  columnHeaderText: {
    fontWeight: '600',
    color: colors['black-80'],
  },
  listsRow: {
    flexDirection: 'row',
    height: LIST_VIEW_HEIGHT,
  },
  listWrapper: {
    flex: 1,
    height: '100%',
  },
  scroll: {
    flex: 1,
  },
  pickerItemContainer: {
    alignItems: 'center',
    paddingVertical: 2,
    height: ITEM_HEIGHT,
  },
  rowButton: {
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 100,
    height: 32,
    borderRadius: 4,
    overflow: 'hidden',
  },
});

export default MonthYearPanel;
