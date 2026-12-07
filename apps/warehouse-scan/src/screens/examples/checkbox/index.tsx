import React, {useState} from 'react';
import {ScrollView, View, Text, ViewStyle} from 'react-native';
import {ScrollView as GestureScrollView} from 'react-native-gesture-handler';
import Typography from '@knitto/ui/typography';
import CollapseView from '@knitto/ui/collapse-view';
import Button from '@knitto/ui/button';
import CodeIcon from '@knitto/ui/icon/code';
import {colors} from '@knitto/styles';
import Spacer from '@knitto/ui/spacer';
import Checkbox from '@knitto/ui/checkbox';
import type {CheckboxSize} from '@knitto/ui/checkbox/types';
import {styles} from './styles';

const codeSnippets = {
  sizes: `
import React, { useState } from 'react';
import { Checkbox } from './path/to/checkbox';

const MyComponent = () => {
  const [checked, setChecked] = useState(true);
  
  return (
    <>
      <Checkbox size="small" value={checked} onValueChange={setChecked}>Small</Checkbox>
      <Checkbox size="medium" value={checked} onValueChange={setChecked}>Medium</Checkbox>
      <Checkbox size="large" value={checked} onValueChange={setChecked}>Large</Checkbox>
    </>
  );
};
  `,
  positions: `
import React, { useState } from 'react';
import { Checkbox } from './path/to/checkbox';

const MyComponent = () => {
  const [checked, setChecked] = useState(true);
  
  return (
    <>
      <Checkbox labelPosition="right" value={checked} onValueChange={setChecked}>Right Label</Checkbox>
      <Checkbox labelPosition="left" value={checked} onValueChange={setChecked}>Left Label</Checkbox>
      <Checkbox disabled value={false}>Disabled Unchecked</Checkbox>
      <Checkbox disabled value={true}>Disabled Checked</Checkbox>
    </>
  );
};
  `,
};

interface CheckboxExampleGroupProps {
  title: string;
  codeSnippet: string;
  children: React.ReactNode;
  containerStyle?: ViewStyle;
}

const CheckboxExampleGroup: React.FC<CheckboxExampleGroupProps> = ({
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

const CheckboxScreen = () => {
  const [sizeState, setSizeState] = useState({
    small: false,
    medium: true,
    large: false,
  });

  const [positionState, setPositionState] = useState({
    right: true,
    left: false,
  });

  const handleSizeChange = (key: keyof typeof sizeState) => {
    setSizeState(prev => ({...prev, [key]: !prev[key]}));
  };

  const handlePositionChange = (key: keyof typeof positionState) => {
    setPositionState(prev => ({...prev, [key]: !prev[key]}));
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}>
      <CheckboxExampleGroup
        title="Sizes"
        codeSnippet={codeSnippets.sizes}
        containerStyle={{alignItems: 'flex-start'}}>
        {(['small', 'medium', 'large'] as CheckboxSize[]).map(size => (
          <Checkbox
            key={size}
            size={size}
            value={sizeState[size]}
            onValueChange={() => handleSizeChange(size)}>
            {size.charAt(0).toUpperCase() + size.slice(1)}
          </Checkbox>
        ))}
      </CheckboxExampleGroup>

      <Spacer height={16} />

      <CheckboxExampleGroup
        title="Label Position & Disabled State"
        codeSnippet={codeSnippets.positions}
        containerStyle={{alignItems: 'flex-start'}}>
        <Checkbox
          labelPosition="right"
          value={positionState.right}
          onValueChange={() => handlePositionChange('right')}>
          Right Label
        </Checkbox>
        <Checkbox
          labelPosition="left"
          value={positionState.left}
          onValueChange={() => handlePositionChange('left')}>
          Left Label
        </Checkbox>
        <Checkbox
          disabled
          value={false}
          onValueChange={() => {}}
          style={{opacity: 0.5}}>
          Disabled Unchecked
        </Checkbox>
        <Checkbox
          disabled
          value={true}
          onValueChange={() => {}}
          style={{opacity: 0.5}}>
          Disabled Checked
        </Checkbox>
      </CheckboxExampleGroup>
    </ScrollView>
  );
};

export default CheckboxScreen;
