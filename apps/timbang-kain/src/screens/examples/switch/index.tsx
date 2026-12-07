import React, {useState} from 'react';
import {ScrollView, View, Text, ViewStyle} from 'react-native';
import {ScrollView as GestureScrollView} from 'react-native-gesture-handler';
import Typography from '@knitto/ui/typography';
import CollapseView from '@knitto/ui/collapse-view';
import Button from '@knitto/ui/button';
import CodeIcon from '@knitto/ui/icon/code';
import {colors} from '@knitto/styles';
import Spacer from '@knitto/ui/spacer';
import Switch from '@knitto/ui/switch';
import type {SwitchSize} from '@knitto/ui/switch/types';
import {styles} from './styles';

const codeSnippets = {
  withLabel: `
<Switch size="small" value={isChecked} onValueChange={setIsChecked}>Small Switch</Switch>
<Switch size="medium" value={isChecked} onValueChange={setIsChecked}>Medium Switch</Switch>
<Switch size="large" value={isChecked} onValueChange={setIsChecked}>Large Switch</Switch>
  `,
  withoutLabel: `
<Switch size="small" value={isChecked} onValueChange={setIsChecked} />
<Switch size="medium" value={isChecked} onValueChange={setIsChecked} />
<Switch size="large" value={isChecked} onValueChange={setIsChecked} />
  `,
  positions: `
<Switch labelPosition="right" value={isChecked} onValueChange={setIsChecked}>Right Label</Switch>
<Switch labelPosition="left" value={isChecked} onValueChange={setIsChecked}>Left Label</Switch>
<Switch disabled value={false}>Disabled Off</Switch>
<Switch disabled value={true}>Disabled On</Switch>
  `,
};

interface SwitchExampleGroupProps {
  title: string;
  codeSnippet: string;
  children: React.ReactNode;
  containerStyle?: ViewStyle;
}

const SwitchExampleGroup: React.FC<SwitchExampleGroupProps> = ({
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

const SwitchScreen = () => {
  const [states, setStates] = useState({
    labelSmall: false,
    labelMedium: true,
    labelLarge: false,
    noLabelSmall: false,
    noLabelMedium: true,
    noLabelLarge: false,
    posRight: true,
    posLeft: false,
  });

  const toggleSwitch = (key: keyof typeof states) => {
    setStates(prev => ({...prev, [key]: !prev[key]}));
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}>
      <SwitchExampleGroup
        title="Sizes with Label"
        codeSnippet={codeSnippets.withLabel}
        containerStyle={styles.flexStart}>
        <Switch
          size="small"
          value={states.labelSmall}
          onValueChange={() => toggleSwitch('labelSmall')}>
          Small
        </Switch>
        <Switch
          size="medium"
          value={states.labelMedium}
          onValueChange={() => toggleSwitch('labelMedium')}>
          Medium
        </Switch>
        <Switch
          size="large"
          value={states.labelLarge}
          onValueChange={() => toggleSwitch('labelLarge')}>
          Large
        </Switch>
      </SwitchExampleGroup>

      <Spacer height={16} />

      <SwitchExampleGroup
        title="Sizes without Label"
        codeSnippet={codeSnippets.withoutLabel}>
        {(['small', 'medium', 'large'] as SwitchSize[]).map(size => (
          <Switch
            key={`no-label-${size}`}
            size={size}
            value={
              states[
                `noLabel${
                  size.charAt(0).toUpperCase() + size.slice(1)
                }` as keyof typeof states
              ]
            }
            onValueChange={() =>
              toggleSwitch(
                `noLabel${
                  size.charAt(0).toUpperCase() + size.slice(1)
                }` as keyof typeof states,
              )
            }
          />
        ))}
      </SwitchExampleGroup>

      <Spacer height={16} />

      <SwitchExampleGroup
        title="Label Position & Disabled State"
        codeSnippet={codeSnippets.positions}
        containerStyle={styles.flexStart}>
        <Switch
          labelPosition="right"
          value={states.posRight}
          onValueChange={() => toggleSwitch('posRight')}>
          Right Label
        </Switch>
        <Switch
          labelPosition="left"
          value={states.posLeft}
          onValueChange={() => toggleSwitch('posLeft')}>
          Left Label
        </Switch>
        <Switch disabled value={false} onValueChange={() => {}}>
          Disabled Off
        </Switch>
        <Switch disabled value={true} onValueChange={() => {}}>
          Disabled On
        </Switch>
      </SwitchExampleGroup>
    </ScrollView>
  );
};

export default SwitchScreen;
