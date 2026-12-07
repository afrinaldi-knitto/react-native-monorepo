import type { StyleProp, ViewStyle } from 'react-native';
import type { Dayjs } from 'dayjs';

export type DatePickerMode =
  | 'date'
  | 'monthOnly'
  | 'yearOnly'
  | 'timeOnly'
  | 'monthYearOnly';

export interface DatePickerProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  value?: string;
  dateFormat?: string;
  onDateSelected: (date: string) => void;
  style?: StyleProp<ViewStyle>;
  startYear?: number;
  endYear?: number;
}
export type DateTimePickerMode = 'hourMinuteSecond' | 'hourMinute' | 'hour';
export interface DateTimePickerProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  value?: string;
  dateFormat?: string;
  timeFormat?: string;
  onDateTimeSelected: (dateTime: string) => void;
  startYear?: number;
  endYear?: number;
  mode?: DateTimePickerMode;
  useTwelveHour?: boolean;
}

export interface TimePickerProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  value?: string;
  timeFormat?: string;
  onTimeSelected: (time: string) => void;
  mode?: DateTimePickerMode;
  useTwelveHour?: boolean;
}

export interface MonthPickerProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  value?: string;
  monthFormat?: 'M' | 'MM' | 'MMM' | 'MMMM';
  onMonthSelected: (month: string) => void;
}

export interface MonthYearPickerProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  value?: string;
  monthYearFormat?: string;
  callbackMonthYearFormat?: string;
  onMonthYearSelected: (date: string) => void;
  startYear?: number;
  endYear?: number;
}

export interface DatePickerContentProps {
  displayDate: Dayjs;
  pickedDate: Dayjs;
  onDatePress: (date: Dayjs) => void;
  onMonthSelect: (date: Dayjs) => void;
  onYearSelect: (date: Dayjs) => void;
  onChangeMonth: (amount: number) => void;
  onSwitchToMonthMode: () => void;
  onSwitchToYearMode: () => void;
  startYear?: number;
  endYear?: number;
}

export interface RangeDateValue {
  startDate: string | null;
  endDate: string | null;
}

export interface RangeDatePickerProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  value?: RangeDateValue;
  dateFormat?: string;
  onRangeDateSelected: (range: RangeDateValue) => void;
  startYear?: number;
  endYear?: number;
}

export type ActiveDateSelection = 'startDate' | 'endDate';

export interface RangeDateContentProps {
  displayDate: Dayjs;
  pickedRange: {
    startDate: Dayjs | null;
    endDate: Dayjs | null;
  };
  activeSelection: ActiveDateSelection;
  onDatePress: (date: Dayjs) => void;
  onChangeMonth: (amount: number) => void;
  onSwitchToMonthMode: () => void;
  onSelectMode: (mode: ActiveDateSelection) => void;
}

export type TimeContentProps = Pick<
  DateTimePickerProps,
  'mode' | 'useTwelveHour' | 'timeFormat'
> & {
  pickedTime: Dayjs;
  onTimeChange: (time: Dayjs) => void;
};

export type YearItemProps = {
  item: number;
  isSelected: boolean;
  onPress: (year: number) => void;
};
