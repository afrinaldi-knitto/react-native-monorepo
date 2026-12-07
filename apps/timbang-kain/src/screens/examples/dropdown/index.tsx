import React, {useState} from 'react';
import {ScrollView, View, Text} from 'react-native';
import {ScrollView as GestureScrollView} from 'react-native-gesture-handler';
import Typography from '@knitto/ui/typography';
import Dropdown from '@knitto/ui/dropdown';
import type {DropdownItem} from '@knitto/ui/dropdown/types';
import Spacer from '@knitto/ui/spacer';
import CollapseView from '@knitto/ui/collapse-view';
import Button from '@knitto/ui/button';
import CodeIcon from '@knitto/ui/icon/code';
import {colors} from '@knitto/styles';
import {styles} from './styles';

const DUMMY_DATA: DropdownItem[] = Array.from({length: 40}, (_, index) => ({
  label: `KS201127${201 + index}`,
  value: `no${index + 1}`,
}));

const dropdownSnippets = {
  single: `
import React, { useState } from 'react';
import Dropdown from './components/ui/dropdown';
import type { DropdownItem } from './components/ui/dropdown/types.d';

const DUMMY_DATA: DropdownItem[] = [/* ...data source... */];

const MyComponent = () => {
  const [selectedValue, setSelectedValue] = useState<DropdownItem | null>(null);

  return (
    <Dropdown
      data={DUMMY_DATA}
      value={selectedValue}
      onValueChange={setSelectedValue}
      placeholder="Pilih Nomor Penjualan"
      size="medium"
      popoverWidth="fit"
      selectionMode="single"
    />
  );
};
  `,
  multiple: `
import React, { useState } from 'react';
import Dropdown from './components/ui/dropdown';
import type { DropdownItem } from './components/ui/dropdown/types.d';

const DUMMY_DATA: DropdownItem[] = [/* ...data source... */];

const MyComponent = () => {
  const [selectedValues, setSelectedValues] = useState<DropdownItem[]>([]);

  return (
    <Dropdown
      data={DUMMY_DATA}
      value={selectedValues}
      onValueChange={setSelectedValues}
      placeholder="Pilih Nomor Penjualan"
      size="medium"
      popoverWidth="full"
      selectionMode="multiple"
    />
  );
};
  `,
  sizes: `
<Dropdown size="small" data={data} value={value} onValueChange={setValue} />
<Dropdown size="medium" data={data} value={value} onValueChange={setValue} />
<Dropdown size="large" data={data} value={value} onValueChange={setValue} />
  `,
  popoverWidth: `
<Dropdown popoverWidth="fit" data={data} value={value} onValueChange={setValue} />
<Dropdown popoverWidth="full" data={data} value={value} onValueChange={setValue} />
  `,
};

interface DropdownExampleGroupProps {
  title: string;
  codeSnippet: string;
  children: React.ReactNode;
}

const DropdownExampleGroup: React.FC<DropdownExampleGroupProps> = ({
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

const DropdownScreen = () => {
  const [selectedSingle, setSelectedSingle] = useState<DropdownItem | null>(
    null,
  );
  const [selectedMultiple, setSelectedMultiple] = useState<DropdownItem[]>([]);
  const [selectedSmall, setSelectedSmall] = useState<DropdownItem | null>(null);
  const [selectedMedium, setSelectedMedium] = useState<DropdownItem | null>(
    null,
  );
  const [selectedLarge, setSelectedLarge] = useState<DropdownItem | null>(null);
  const [selectedFit, setSelectedFit] = useState<DropdownItem | null>(null);
  const [selectedFull, setSelectedFull] = useState<DropdownItem | null>(null);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}>
      <DropdownExampleGroup
        title="Single Selection"
        codeSnippet={dropdownSnippets.single}>
        <Dropdown
          data={DUMMY_DATA}
          value={selectedSingle}
          onValueChange={setSelectedSingle}
          placeholder="Pilih Nomor Penjualan"
          popoverWidth="fit"
          selectionMode="single"
        />
      </DropdownExampleGroup>

      <Spacer height={16} />

      <DropdownExampleGroup
        title="Multiple Selection"
        codeSnippet={dropdownSnippets.multiple}>
        <Dropdown
          data={DUMMY_DATA}
          value={selectedMultiple}
          onValueChange={setSelectedMultiple}
          placeholder="Pilih Nomor Penjualan"
          popoverWidth="full"
          selectionMode="multiple"
        />
      </DropdownExampleGroup>

      <Spacer height={16} />

      <DropdownExampleGroup
        title="Dropdown Sizes"
        codeSnippet={dropdownSnippets.sizes}>
        <View style={styles.sizeContainer}>
          <Dropdown
            data={DUMMY_DATA}
            value={selectedSmall}
            onValueChange={setSelectedSmall}
            placeholder="Small"
            size="small"
            popoverWidth="fit"
          />
          <Dropdown
            data={DUMMY_DATA}
            value={selectedMedium}
            onValueChange={setSelectedMedium}
            placeholder="Medium"
            size="medium"
            popoverWidth="fit"
          />
          <Dropdown
            data={DUMMY_DATA}
            value={selectedLarge}
            onValueChange={setSelectedLarge}
            placeholder="Large"
            size="large"
            popoverWidth="fit"
          />
        </View>
      </DropdownExampleGroup>

      <Spacer height={16} />

      <DropdownExampleGroup
        title="Popover Width"
        codeSnippet={dropdownSnippets.popoverWidth}>
        <View style={styles.widthContainer}>
          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              justifyContent: 'flex-end',
            }}>
            <View style={styles.widthHalf}>
              <Dropdown
                data={DUMMY_DATA}
                value={selectedFit}
                onValueChange={setSelectedFit}
                placeholder="Fit Width"
                popoverWidth="fit"
              />
            </View>
          </View>
          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              justifyContent: 'flex-end',
            }}>
            <View style={styles.widthHalf}>
              <Dropdown
                data={DUMMY_DATA}
                value={selectedFull}
                onValueChange={setSelectedFull}
                placeholder="Full Width"
                popoverWidth="full"
              />
            </View>
          </View>
        </View>
      </DropdownExampleGroup>
    </ScrollView>
  );
};

export default DropdownScreen;
