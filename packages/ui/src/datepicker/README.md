# DatePicker

### Properties

| Name             | Type                     | Description                                                                                             |
| :--------------- | :----------------------- | :------------------------------------------------------------------------------------------------------ |
| `visible`        | `boolean`                | Mengontrol visibilitas modal. `true` untuk menampilkan, `false` untuk menyembunyikan.                   |
| `onClose`        | `() => void`             | Fungsi callback yang dipanggil saat modal diminta untuk ditutup.                                        |
| `onDateSelected` | `(date: string) => void` | Callback yang dipanggil saat tombol "Save" ditekan, mengembalikan tanggal terpilih dalam format string. |
| `value`          | `string`                 | Nilai tanggal awal yang ditampilkan saat picker dibuka. Harus cocok dengan `dateFormat`.                |
| `title`          | `string`                 | Judul yang ditampilkan di header modal. Default: `'Pilih tanggal'`.                                     |
| `dateFormat`     | `string`                 | Format tanggal yang digunakan untuk `value` dan `onDateSelected`. Default: `'YYYY-MM-DD'`.              |
| `startYear`      | `number`                 | Tahun paling awal yang bisa dipilih dalam tampilan tahun. Default: `2020`.                              |
| `endYear`        | `number`                 | Tahun paling akhir yang bisa dipilih dalam tampilan tahun. Default: `2040`.                             |

### Contoh Implementasi

```tsx
const [pickerVisible, setPickerVisible] = useState(false);
const [selectedDate, setSelectedDate] = useState('2025-04-19');

<DatePicker
  visible={pickerVisible}
  onClose={() => setPickerVisible(false)}
  onDateSelected={setSelectedDate}
  value={selectedDate}
  title="Pilih Tanggal Acara"
/>;
```

# DateTimePicker

### Properties

| Name                 | Type                                           | Description                                                                                   |
| :------------------- | :--------------------------------------------- | :-------------------------------------------------------------------------------------------- |
| `visible`            | `boolean`                                      | Mengontrol visibilitas modal.                                                                 |
| `onClose`            | `() => void`                                   | Callback yang dipanggil saat modal ditutup.                                                   |
| `onDateTimeSelected` | `(dateTime: string) => void`                   | Callback yang dipanggil saat tombol "Save" ditekan, mengembalikan tanggal dan waktu terpilih. |
| `value`              | `string`                                       | Nilai tanggal dan waktu awal. Harus cocok dengan gabungan `dateFormat` dan `timeFormat`.      |
| `title`              | `string`                                       | Judul modal. Default: `'Pilih tanggal & waktu'`.                                              |
| `dateFormat`         | `string`                                       | Format bagian tanggal. Default: `'YYYY-MM-DD'`.                                               |
| `timeFormat`         | `string`                                       | Format bagian waktu. Default: `'HH:mm:ss'`.                                                   |
| `startYear`          | `number`                                       | Tahun awal untuk pemilihan. Default: `2020`.                                                  |
| `endYear`            | `number`                                       | Tahun akhir untuk pemilihan. Default: `2040`.                                                 |
| `mode`               | `'hourMinuteSecond' \| 'hourMinute' \| 'hour'` | Menentukan komponen waktu yang ditampilkan. Default: `'hourMinuteSecond'`.                    |
| `useTwelveHour`      | `boolean`                                      | Jika `true`, menggunakan format waktu 12 jam (AM/PM). Default: `false`.                       |

### Contoh Implementasi

```tsx
const [dateTimePickerVisible, setDateTimePickerVisible] = useState(false);
const [selectedDateTime, setSelectedDateTime] = useState('2025-04-22 10:30:00');

<DateTimePicker
  visible={dateTimePickerVisible}
  onClose={() => setDateTimePickerVisible(false)}
  onDateTimeSelected={setSelectedDateTime}
  value={selectedDateTime}
/>;
```

## TimePicker

### Properties

| Name             | Type                                           | Description                                                                       |
| :--------------- | :--------------------------------------------- | :-------------------------------------------------------------------------------- |
| `visible`        | `boolean`                                      | Mengontrol visibilitas modal.                                                     |
| `onClose`        | `() => void`                                   | Callback yang dipanggil saat modal ditutup.                                       |
| `onTimeSelected` | `(time: string) => void`                       | Callback yang dipanggil saat tombol "Save" ditekan, mengembalikan waktu terpilih. |
| `value`          | `string`                                       | Nilai waktu awal. Harus cocok dengan `timeFormat`.                                |
| `title`          | `string`                                       | Judul modal. Default: `'Pilih Waktu'`.                                            |
| `timeFormat`     | `string`                                       | Format waktu yang digunakan. Default: `'HH:mm:ss'`.                               |
| `mode`           | `'hourMinuteSecond' \| 'hourMinute' \| 'hour'` | Menentukan komponen waktu yang ditampilkan. Default: `'hourMinuteSecond'`.        |
| `useTwelveHour`  | `boolean`                                      | Jika `true`, menggunakan format waktu 12 jam (AM/PM). Default: `false`.           |

### Contoh Implementasi

```tsx
const [timePickerVisible, setTimePickerVisible] = useState(false);
const [selectedTime, setSelectedTime] = useState('14:45:15');

<TimePicker
  visible={timePickerVisible}
  onClose={() => setTimePickerVisible(false)}
  onTimeSelected={setSelectedTime}
  value={selectedTime}
  useTwelveHour
/>;
```

# RangeDatePicker

### Properties

| Name                  | Type                              | Description                                                                                                       |
| :-------------------- | :-------------------------------- | :---------------------------------------------------------------------------------------------------------------- |
| `visible`             | `boolean`                         | Mengontrol visibilitas modal.                                                                                     |
| `onClose`             | `() => void`                      | Callback yang dipanggil saat modal ditutup.                                                                       |
| `onRangeDateSelected` | `(range: RangeDateValue) => void` | Callback yang dipanggil saat tombol "Save" ditekan, mengembalikan objek `{startDate, endDate}`.                   |
| `value`               | `RangeDateValue`                  | Nilai rentang tanggal awal. `RangeDateValue` adalah objek `{startDate: string \| null, endDate: string \| null}`. |
| `title`               | `string`                          | Judul modal. Default: `'Pilih rentang tanggal'`.                                                                  |
| `dateFormat`          | `string`                          | Format tanggal yang digunakan. Default: `'YYYY-MM-DD'`.                                                           |
| `startYear`           | `number`                          | Tahun awal untuk pemilihan. Default: `2020`.                                                                      |
| `endYear`             | `number`                          | Tahun akhir untuk pemilihan. Default: `2040`.                                                                     |

### Contoh Implementasi

```tsx
const [rangePickerVisible, setRangePickerVisible] = useState(false);
const [selectedRange, setSelectedRange] = useState<RangeDateValue>({
  startDate: '2025-05-10',
  endDate: '2025-05-20',
});

<RangeDatePicker
  visible={rangePickerVisible}
  onClose={() => setRangePickerVisible(false)}
  onRangeDateSelected={setSelectedRange}
  value={selectedRange}
/>;
```

---

# MonthPicker

### Properties

| Name              | Type                             | Description                                                                                           |
| :---------------- | :------------------------------- | :---------------------------------------------------------------------------------------------------- |
| `visible`         | `boolean`                        | Mengontrol visibilitas modal.                                                                         |
| `onClose`         | `() => void`                     | Callback yang dipanggil saat modal ditutup.                                                           |
| `onMonthSelected` | `(month: string) => void`        | Callback yang dipanggil saat tombol "Save" ditekan, mengembalikan bulan terpilih dalam format string. |
| `value`           | `string`                         | Nilai bulan awal. Harus cocok dengan `monthFormat`.                                                   |
| `title`           | `string`                         | Judul modal. Default: `'Pilih Bulan'`.                                                                |
| `monthFormat`     | `'M' \| 'MM' \| 'MMM' \| 'MMMM'` | Format bulan yang digunakan. Default: `'MM'`.                                                         |

### Contoh Implementasi

```tsx
const [monthPickerVisible, setMonthPickerVisible] = useState(false);
const [selectedMonth, setSelectedMonth] = useState('04');

<MonthPicker
  visible={monthPickerVisible}
  onClose={() => setMonthPickerVisible(false)}
  onMonthSelected={setSelectedMonth}
  value={selectedMonth}
  monthFormat="MM"
/>;
```

# MonthYearPicker

### Properties

| Name                  | Type                     | Description                                                                                 |
| :-------------------- | :----------------------- | :------------------------------------------------------------------------------------------ |
| `visible`             | `boolean`                | Mengontrol visibilitas modal.                                                               |
| `onClose`             | `() => void`             | Callback yang dipanggil saat modal ditutup.                                                 |
| `onMonthYearSelected` | `(date: string) => void` | Callback yang dipanggil saat tombol "Save" ditekan, mengembalikan bulan dan tahun terpilih. |
| `value`               | `string`                 | Nilai awal. Harus cocok dengan `monthYearFormat`.                                           |
| `title`               | `string`                 | Judul modal. Default: `'Pilih Bulan & Tahun'`.                                              |
| `monthYearFormat`     | `string`                 | Format yang digunakan untuk `value` dan `onMonthYearSelected`. Default: `'MMMM YYYY'`.      |
| `startYear`           | `number`                 | Tahun awal untuk pemilihan. Default: `2020`.                                                |
| `endYear`             | `number`                 | Tahun akhir untuk pemilihan. Default: `2040`.                                               |

### Contoh Implementasi

```tsx
const [monthYearPickerVisible, setMonthYearPickerVisible] = useState(false);
const [selectedMonthYear, setSelectedMonthYear] = useState('April 2025');

<MonthYearPicker
  visible={monthYearPickerVisible}
  onClose={() => setMonthYearPickerVisible(false)}
  onMonthYearSelected={setSelectedMonthYear}
  value={selectedMonthYear}
/>;
```
