import React, {useState} from 'react';
import {ScrollView, View} from 'react-native';
import Typography from '@knitto/ui/typography';
import {colors} from '@knitto/styles';
import {
  DatePicker,
  MonthPicker,
  MonthYearPicker,
  DateTimePicker,
  TimePicker,
  RangeDatePicker,
} from '@knitto/ui/datepicker';
import Button from '@knitto/ui/button';
import {RangeDateValue} from '@knitto/ui/datepicker/types';
import CollapseView from '@knitto/ui/collapse-view';
import CodeIcon from '@knitto/ui/icon/code';
import Spacer from '@knitto/ui/spacer';
import {styles} from './styles';

const datePickerSnippet = `const [pickerVisible, setPickerVisible] = useState(false);
const [selectedDate, setSelectedDate] = useState('2025-04-19');

return (
  <>
    <DatePicker
      visible={pickerVisible}
      onClose={() => setPickerVisible(false)}
      onDateSelected={date => setSelectedDate(date)}
      value={selectedDate}
    />
    {/* ... other components */}
  </>
);`;

const monthPickerSnippet = `const [monthPickerVisible, setMonthPickerVisible] = useState(false);
const [selectedMonth, setSelectedMonth] = useState('04');

return (
  <>
    <MonthPicker
      visible={monthPickerVisible}
      onClose={() => setMonthPickerVisible(false)}
      onMonthSelected={month => setSelectedMonth(month)}
      value={selectedMonth}
      monthFormat="MM"
    />
    {/* ... other components */}
  </>
);`;

const monthYearPickerSnippet = `const [monthYearPickerVisible, setMonthYearPickerVisible] = useState(false);
const [selectedMonthYear, setSelectedMonthYear] = useState('April 2025');

return (
  <>
    <MonthYearPicker
      visible={monthYearPickerVisible}
      onClose={() => setMonthYearPickerVisible(false)}
      onMonthYearSelected={date => setSelectedMonthYear(date)}
      value={selectedMonthYear}
    />
    {/* ... other components */}
  </>
);`;

const dateTimePickerSnippet = `const [dateTimePickerVisible, setDateTimePickerVisible] = useState(false);
const [selectedDateTime, setSelectedDateTime] = useState('2025-04-20 10:30:22');

return (
  <>
    <DateTimePicker
      visible={dateTimePickerVisible}
      onClose={() => setDateTimePickerVisible(false)}
      onDateTimeSelected={datetime => setSelectedDateTime(datetime)}
      value={selectedDateTime}
      useTwelveHour
    />
    {/* ... other components */}
  </>
);`;

const timePickerSnippet = `const [timePickerVisible, setTimePickerVisible] = useState(false);
const [selectedTime, setSelectedTime] = useState('10:30:22');

return (
  <>
    <TimePicker
      visible={timePickerVisible}
      onClose={() => setTimePickerVisible(false)}
      onTimeSelected={time => setSelectedTime(time)}
      value={selectedTime}
      useTwelveHour
    />
    {/* ... other components */}
  </>
);`;

const rangeDatePickerSnippet = `const [rangePickerVisible, setRangePickerVisible] = useState(false);
const [selectedRange, setSelectedRange] = useState<RangeDateValue>({
    startDate: '2025-04-19',
    endDate: '2025-04-22',
});

return (
  <>
    <RangeDatePicker
      visible={rangePickerVisible}
      dateFormat="YYYY-MM-DD"
      onClose={() => setRangePickerVisible(false)}
      onRangeDateSelected={range => setSelectedRange(range)}
      value={selectedRange}
    />
    {/* ... other components */}
  </>
);`;

interface DatePickerExampleGroupProps {
  title: string;
  codeSnippet: string;
  valueDisplay: React.ReactNode;
  onOpenPicker: () => void;
}

const DatePickerExampleGroup: React.FC<DatePickerExampleGroupProps> = ({
  title,
  codeSnippet,
  valueDisplay,
  onOpenPicker,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const mainContent = (
    <View style={styles.showcaseContainer}>
      <Typography size="reportTitle" style={styles.title}>
        {title}
      </Typography>
      {valueDisplay}
      <Spacer height={12} />
      <Button size="large" onPress={onOpenPicker} styleButton={{width: '100%'}}>
        Open Picker
      </Button>
      <Spacer height={16} />
      <Button
        size="small"
        styleButton={{width: '100%'}}
        LeftIcon={<CodeIcon color={colors['white-100']} size={16} />}
        onPress={() => setIsExpanded(prev => !prev)}>
        Show Code
      </Button>
    </View>
  );

  const collapseContent = (
    <View style={styles.codeSnippetContainer}>
      <Typography style={styles.codeSnippetText}>{codeSnippet}</Typography>
    </View>
  );

  return (
    <CollapseView
      isCollapse={!isExpanded}
      onCollapseChange={collapsed => setIsExpanded(!collapsed)}
      collapseContent={collapseContent}>
      {mainContent}
    </CollapseView>
  );
};

const DatepickerExample = () => {
  const [pickerVisible, setPickerVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState('2025-04-19');

  const [monthPickerVisible, setMonthPickerVisible] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('April');

  const [monthYearPickerVisible, setMonthYearPickerVisible] = useState(false);
  const [selectedMonthYear, setSelectedMonthYear] = useState('April 2025');

  const [dateTimePickerVisible, setDateTimePickerVisible] = useState(false);
  const [selectedDateTime, setSelectedDateTime] = useState(
    '2025-04-19 10:30:22 AM',
  );
  const [timePickerVisible, setTimePickerVisible] = useState(false);
  const [selectedTime, setSelectedTime] = useState('11:08:22 AM');

  const [rangePickerVisible, setRangePickerVisible] = useState(false);
  const [selectedRange, setSelectedRange] = useState<RangeDateValue>({
    startDate: '2025-04-19',
    endDate: '2025-04-22',
  });

  return (
    <>
      <ScrollView contentContainerStyle={styles.container}>
        <DatePickerExampleGroup
          title="DatePicker"
          codeSnippet={datePickerSnippet}
          valueDisplay={<Typography>Date: {selectedDate}</Typography>}
          onOpenPicker={() => setPickerVisible(true)}
        />
        <DatePickerExampleGroup
          title="MonthPicker"
          codeSnippet={monthPickerSnippet}
          valueDisplay={<Typography>Month: {selectedMonth}</Typography>}
          onOpenPicker={() => setMonthPickerVisible(true)}
        />
        <DatePickerExampleGroup
          title="MonthYearPicker"
          codeSnippet={monthYearPickerSnippet}
          valueDisplay={
            <Typography>Month & Year: {selectedMonthYear}</Typography>
          }
          onOpenPicker={() => setMonthYearPickerVisible(true)}
        />
        <DatePickerExampleGroup
          title="DateTimePicker"
          codeSnippet={dateTimePickerSnippet}
          valueDisplay={
            <Typography>Date & Time: {selectedDateTime}</Typography>
          }
          onOpenPicker={() => setDateTimePickerVisible(true)}
        />
        <DatePickerExampleGroup
          title="TimePicker"
          codeSnippet={timePickerSnippet}
          valueDisplay={<Typography>Time: {selectedTime}</Typography>}
          onOpenPicker={() => setTimePickerVisible(true)}
        />
        <DatePickerExampleGroup
          title="RangeDatePicker"
          codeSnippet={rangeDatePickerSnippet}
          valueDisplay={
            <Typography>
              Start: {selectedRange.startDate || '-'} | End:{' '}
              {selectedRange.endDate || '-'}
            </Typography>
          }
          onOpenPicker={() => setRangePickerVisible(true)}
        />
      </ScrollView>

      <DatePicker
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        onDateSelected={date => {
          setSelectedDate(date);
        }}
        value={selectedDate}
      />
      <MonthPicker
        visible={monthPickerVisible}
        onClose={() => setMonthPickerVisible(false)}
        onMonthSelected={month => {
          setSelectedMonth(month);
        }}
        value={selectedMonth}
        monthFormat="MMMM"
      />
      <MonthYearPicker
        visible={monthYearPickerVisible}
        onClose={() => setMonthYearPickerVisible(false)}
        onMonthYearSelected={date => {
          setSelectedMonthYear(date);
        }}
        value={selectedMonthYear}
      />
      <DateTimePicker
        visible={dateTimePickerVisible}
        onClose={() => setDateTimePickerVisible(false)}
        onDateTimeSelected={(datetime: string) => {
          setSelectedDateTime(datetime);
        }}
        value={selectedDateTime}
        useTwelveHour
      />
      <TimePicker
        visible={timePickerVisible}
        onClose={() => setTimePickerVisible(false)}
        onTimeSelected={time => {
          setSelectedTime(time);
        }}
        value={selectedTime}
        useTwelveHour
      />
      <RangeDatePicker
        visible={rangePickerVisible}
        dateFormat="YYYY-MM-DD"
        onClose={() => setRangePickerVisible(false)}
        onRangeDateSelected={range => {
          setSelectedRange(range);
        }}
        value={selectedRange}
      />
    </>
  );
};

export default DatepickerExample;
