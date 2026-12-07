import React, {useState} from 'react';
import {ScrollView, View, Text, ViewStyle} from 'react-native';
import {ScrollView as GestureScrollView} from 'react-native-gesture-handler';
import Typography from '@knitto/ui/typography';
import CollapseView from '@knitto/ui/collapse-view';
import Button from '@knitto/ui/button';
import CodeIcon from '@knitto/ui/icon/code';
import {colors} from '@knitto/styles';
import Spacer from '@knitto/ui/spacer';
import {Radio, RadioGroup} from '@knitto/ui/radio';
import type {RadioItem, RadioSize} from '@knitto/ui/radio/types';
import {styles} from './styles';

const codeSnippets = {
  manualSizes: `
// Manual state management for single selection
const [selectedSize, setSelectedSize] = useState('medium');

<Radio
  size="small"
  value={selectedSize === 'small'}
  onValueChange={() => setSelectedSize('small')}>
  Small
</Radio>
<Radio
  size="medium"
  value={selectedSize === 'medium'}
  onValueChange={() => setSelectedSize('medium')}>
  Medium
</Radio>
<Radio
  size="large"
  value={selectedSize === 'large'}
  onValueChange={() => setSelectedSize('large')}>
  Large
</Radio>
`,
  manualPositions: `
// Manual state management for single selection
const [selectedPosition, setSelectedPosition] = useState('right');

<Radio
  labelPosition="right"
  value={selectedPosition === 'right'}
  onValueChange={() => setSelectedPosition('right')}>
  Right Label
</Radio>
<Radio
  labelPosition="left"
  value={selectedPosition === 'left'}
  onValueChange={() => setSelectedPosition('left')}>
  Left Label
</Radio>
<Radio disabled value={false}>Disabled Unchecked</Radio>
<Radio disabled value={true}>Disabled Checked</Radio>
`,
  groupSizes: `
// Small
const [selectedSmall, setSelectedSmall] = useState(null);
<RadioGroup size="small" selectedIndex={selectedSmall} onChange={setSelectedSmall}>
  <Radio>Small 1</Radio>
  <Radio>Small 2</Radio>
</RadioGroup>

// Medium
const [selectedMedium, setSelectedMedium] = useState(null);
<RadioGroup size="medium" selectedIndex={selectedMedium} onChange={setSelectedMedium}>
  <Radio>Medium 1</Radio>
  <Radio>Medium 2</Radio>
</RadioGroup>

// Large
const [selectedLarge, setSelectedLarge] = useState(null);
<RadioGroup size="large" selectedIndex={selectedLarge} onChange={setSelectedLarge}>
  <Radio>Large 1</Radio>
  <Radio>Large 2</Radio>
</RadioGroup>
`,
  groupPositions: `
// Left Position
const [selectedLeft, setSelectedLeft] = useState(null);
<RadioGroup labelPosition="left" selectedIndex={selectedLeft} onChange={setSelectedLeft}>
  <Radio>Left 1</Radio>
  <Radio>Left 2</Radio>
</RadioGroup>

// Right Position (Disabled)
<RadioGroup labelPosition="right" disabled selectedIndex={0} onChange={() => {}}>
  <Radio>Disabled Right 1</Radio>
  <Radio>Disabled Right 2</Radio>
</RadioGroup>
`,
  groupUncheck: `
const [selectedIndex, setSelectedIndex] = useState(null);

<RadioGroup
  allowUncheck
  selectedIndex={selectedIndex}
  onChange={setSelectedIndex}>
  <Radio>Option 1</Radio>
  <Radio>Option 2</Radio>
</RadioGroup>
`,
};

interface RadioExampleGroupProps {
  title: string;
  codeSnippet: string;
  children: React.ReactNode;
  containerStyle?: ViewStyle;
}

const RadioExampleGroup: React.FC<RadioExampleGroupProps> = ({
  title,
  codeSnippet,
  children,
  containerStyle,
}) => {
  const [isCodeVisible, setIsCodeVisible] = useState(false);

  const content = (
    <View style={styles.mainContentContainer}>
      <Typography size="reportTitle" style={styles.title}>
        {title}
      </Typography>
      <View style={[styles.groupContainer, containerStyle]}>{children}</View>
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

const RadioScreen = () => {
  const [manualSize, setManualSize] = useState<RadioSize>('medium');
  const [manualPosition, setManualPosition] = useState('right');
  const [groupSizeSmall, setGroupSizeSmall] = useState<RadioItem | null>(null);
  const [groupSizeMedium, setGroupSizeMedium] = useState<RadioItem | null>(
    null,
  );
  const [groupSizeLarge, setGroupSizeLarge] = useState<RadioItem | null>(null);
  const [groupPosition, setGroupPosition] = useState<RadioItem | null>(null);
  const [groupUncheck, setGroupUncheck] = useState<RadioItem | null>(null);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}>
      <RadioExampleGroup
        title="Radio - Sizes (Manual Selection)"
        codeSnippet={codeSnippets.manualSizes}
        containerStyle={styles.flexStart}>
        {(['small', 'medium', 'large'] as RadioSize[]).map(size => (
          <Radio
            key={size}
            size={size}
            value={manualSize === size}
            onValueChange={() => setManualSize(size)}>
            {size.charAt(0).toUpperCase() + size.slice(1)}
          </Radio>
        ))}
      </RadioExampleGroup>
      <Spacer height={16} />
      <RadioExampleGroup
        title="Radio - Label Position & Disabled (Manual Selection)"
        codeSnippet={codeSnippets.manualPositions}
        containerStyle={styles.flexStart}>
        <Radio
          labelPosition="right"
          value={manualPosition === 'right'}
          onValueChange={() => setManualPosition('right')}>
          Right Label
        </Radio>
        <Radio
          labelPosition="left"
          value={manualPosition === 'left'}
          onValueChange={() => setManualPosition('left')}>
          Left Label
        </Radio>
        <Radio disabled value={false}>
          Disabled Unchecked
        </Radio>
        <Radio disabled value={true}>
          Disabled Checked
        </Radio>
      </RadioExampleGroup>
      <Spacer height={16} />

      <RadioExampleGroup
        title="RadioGroup - Sizes"
        codeSnippet={codeSnippets.groupSizes}
        containerStyle={styles.flexStart}>
        <Typography>Small:</Typography>
        <RadioGroup
          size="small"
          selectedIndex={groupSizeSmall?.index ?? null}
          onChange={setGroupSizeSmall}>
          <Radio>Small 1</Radio>
          <Radio>Small 2</Radio>
        </RadioGroup>
        <Typography>Medium:</Typography>
        <RadioGroup
          size="medium"
          selectedIndex={groupSizeMedium?.index ?? null}
          onChange={setGroupSizeMedium}>
          <Radio>Medium 1</Radio>
          <Radio>Medium 2</Radio>
        </RadioGroup>
        <Typography>Large:</Typography>
        <RadioGroup
          size="large"
          selectedIndex={groupSizeLarge?.index ?? null}
          onChange={setGroupSizeLarge}>
          <Radio>Large 1</Radio>
          <Radio>Large 2</Radio>
        </RadioGroup>
      </RadioExampleGroup>
      <Spacer height={16} />
      <RadioExampleGroup
        title="RadioGroup - Label Position & Disabled"
        codeSnippet={codeSnippets.groupPositions}
        containerStyle={styles.flexStart}>
        <Typography>Left Position:</Typography>
        <RadioGroup
          labelPosition="left"
          selectedIndex={groupPosition?.index ?? null}
          onChange={setGroupPosition}>
          <Radio>Left 1</Radio>
          <Radio>Left 2</Radio>
        </RadioGroup>
        <Typography>Right Position (Disabled):</Typography>
        <RadioGroup
          labelPosition="right"
          disabled
          selectedIndex={0}
          onChange={() => {}}>
          <Radio>Disabled Right 1</Radio>
          <Radio>Disabled Right 2</Radio>
        </RadioGroup>
      </RadioExampleGroup>
      <Spacer height={16} />
      <RadioExampleGroup
        title="RadioGroup - Allow Uncheck"
        codeSnippet={codeSnippets.groupUncheck}
        containerStyle={styles.flexStart}>
        <RadioGroup
          allowUncheck
          selectedIndex={groupUncheck?.index ?? null}
          onChange={setGroupUncheck}>
          <Radio>Option 1 (Can be unchecked)</Radio>
          <Radio>Option 2 (Can be unchecked)</Radio>
        </RadioGroup>
      </RadioExampleGroup>
    </ScrollView>
  );
};

export default RadioScreen;
