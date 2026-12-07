import React, {useState} from 'react';
import {ScrollView, View, Text} from 'react-native';
import {ScrollView as GestureScrollView} from 'react-native-gesture-handler';
import Typography from '@knitto/ui/typography';
import {
  Select,
  SelectWithCheckbox,
  SelectWithRadio,
} from '@knitto/ui/select';
import type {SelectItem} from '@knitto/ui/select/types';
import Spacer from '@knitto/ui/spacer';
import CollapseView from '@knitto/ui/collapse-view';
import Button from '@knitto/ui/button';
import CodeIcon from '@knitto/ui/icon/code';
import {colors} from '@knitto/styles';
import {styles} from './styles';

const DUMMY_DATA: SelectItem[] = Array.from({length: 40}, (_, index) => ({
  label: `KS201127${201 + index}`,
  value: `no${index + 1}`,
}));

const selectSnippets = {
  simple: `
import React, { useState } from 'react';
import { Select } from './components/ui/select';
import type { SelectItem } from './components/ui/select/types.d';

const DUMMY_DATA: SelectItem[] = [/* ...data source... */];

const MyComponent = () => {
  const [selectedValue, setSelectedValue] = useState<SelectItem | null>(null);

  return (
    <Select
      data={DUMMY_DATA}
      value={selectedValue}
      onValueChange={setSelectedValue}
      placeholder="Pilih Nomor Penjualan"
      modalTitle="Nomor Penjualan"
    />
  );
};
  `,
  radio: `
import React, { useState } from 'react';
import { SelectWithRadio } from './components/ui/select';
import type { SelectItem } from './components/ui/select/types.d';

const DUMMY_DATA: SelectItem[] = [/* ...data source... */];

const MyComponent = () => {
  const [selectedValue, setSelectedValue] = useState<SelectItem | null>(null);

  return (
    <SelectWithRadio
      data={DUMMY_DATA}
      value={selectedValue}
      onValueChange={setSelectedValue}
      placeholder="Pilih Nomor Penjualan"
      modalTitle="Nomor Penjualan"
      size="small"
    />
  );
};
  `,
  checkbox: `
import React, { useState } from 'react';
import { SelectWithCheckbox } from './components/ui/select';
import type { SelectItem } from './components/ui/select/types.d';

const DUMMY_DATA: SelectItem[] = [/* ...data source... */];

const MyComponent = () => {
  const [selectedValues, setSelectedValues] = useState<SelectItem[]>([]);

  return (
    <SelectWithCheckbox
      data={DUMMY_DATA}
      value={selectedValues}
      onValueChange={setSelectedValues}
      placeholder="Pilih Nomor Penjualan"
      modalTitle="Nomor Penjualan"
      size="small"
    />
  );
};
  `,
};

interface SelectExampleGroupProps {
  title: string;
  codeSnippet: string;
  children: React.ReactNode;
}

const SelectExampleGroup: React.FC<SelectExampleGroupProps> = ({
  title,
  codeSnippet,
  children,
}) => {
  const [isCodeVisible, setIsCodeVisible] = useState(false);

  const content = (
    <View style={styles.mainContentContainer}>
      <Typography size="reportTitle" style={styles.title}>
        {title}
      </Typography>
      {children}
      <Spacer height={16} />
      <Button
        size="small"
        styleButton={{width: '100%'}}
        LeftIcon={<CodeIcon color={colors['white-100']} size={16} />}
        onPress={() => setIsCodeVisible(prev => !prev)}>
        Show Code
      </Button>
    </View>
  );

  const collapseContent = (
    <View style={styles.codeContainer}>
      <GestureScrollView horizontal showsHorizontalScrollIndicator>
        <Text style={styles.codeText}>{codeSnippet.trim()}</Text>
      </GestureScrollView>
    </View>
  );

  return (
    <CollapseView
      isCollapse={!isCodeVisible}
      onCollapseChange={collapsed => setIsCodeVisible(!collapsed)}
      collapseContent={collapseContent}
      mode="down">
      {content}
    </CollapseView>
  );
};

const SelectionScreen = () => {
  const [selectedSimple, setSelectedSimple] = useState<SelectItem | null>(null);
  const [selectedRadio, setSelectedRadio] = useState<SelectItem | null>(null);
  const [selectedCheckbox, setSelectedCheckbox] = useState<SelectItem[]>([]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}>
      <SelectExampleGroup title="Select" codeSnippet={selectSnippets.simple}>
        <Select
          data={DUMMY_DATA}
          value={selectedSimple}
          onValueChange={setSelectedSimple}
          placeholder="Pilih Nomor Penjualan"
          modalTitle="Nomor Penjualan"
        />
      </SelectExampleGroup>

      <Spacer height={16} />

      <SelectExampleGroup
        title="Select with Radio"
        codeSnippet={selectSnippets.radio}>
        <SelectWithRadio
          data={DUMMY_DATA}
          value={selectedRadio}
          onValueChange={setSelectedRadio}
          placeholder="Pilih Nomor Penjualan"
          modalTitle="Nomor Penjualan"
          size="small"
        />
      </SelectExampleGroup>

      <Spacer height={16} />

      <SelectExampleGroup
        title="Select with Checkbox"
        codeSnippet={selectSnippets.checkbox}>
        <SelectWithCheckbox
          data={DUMMY_DATA}
          value={selectedCheckbox}
          onValueChange={setSelectedCheckbox}
          placeholder="Pilih Nomor Penjualan"
          modalTitle="Nomor Penjualan"
          size="small"
        />
      </SelectExampleGroup>
    </ScrollView>
  );
};

export default SelectionScreen;
