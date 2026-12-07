import React, {useState} from 'react';
import {ScrollView, View, Text, ViewStyle, TextStyle} from 'react-native';
import {ScrollView as GestureScrollView} from 'react-native-gesture-handler';
import Typography from '@knitto/ui/typography';
import CollapseView from '@knitto/ui/collapse-view';
import Button from '@knitto/ui/button';
import CodeIcon from '@knitto/ui/icon/code';
import {colors} from '@knitto/styles';
import Spacer from '@knitto/ui/spacer';
import ChevronIcon from '@knitto/ui/icon/chevron';
import type {ButtonProps} from '@knitto/ui/button/types';
import {styles} from './styles';

interface ButtonConfig {
  props: ButtonProps;
  label?: string;
}

interface ButtonGroupData {
  title: string;
  buttons: ButtonConfig[];
  codeSnippet: string;
  cardStyle?: ViewStyle;
  titleStyle?: TextStyle;
}

const colorConfigs: {
  name: string;
  color: ButtonProps['color'];
  textColor?: ButtonProps['color'];
}[] = [
  {name: 'Knitto Blue', color: 'knitto-blue-100'},
  {name: 'Navy', color: 'navy-100'},
  {name: 'Steel Blue', color: 'steel-blue-100'},
  {name: 'Burnt Orange', color: 'burnt-orange-100'},
  {name: 'Black', color: 'black-100'},
  {
    name: 'White',
    color: 'white-100',
    textColor: 'black-100',
  },
];

const buttonGroups: ButtonGroupData[] = [
  ...colorConfigs.map(
    ({name, color, textColor}): ButtonGroupData => ({
      title: name,
      cardStyle:
        name === 'White' ? {backgroundColor: colors['navy-60']} : undefined,
      titleStyle: name === 'White' ? {color: colors['white-100']} : undefined,
      buttons: [
        {
          props: {color, children: 'Button', textColor},
          label: 'Filled',
        },
        {
          props: {color, variant: 'outlined', children: 'Button'},
          label: 'Outlined',
        },
        {
          props: {color, disabled: true, children: 'Button'},
          label: 'Disabled',
        },
      ],
      codeSnippet: `
<Button color="${color}"${
        textColor ? ` textColor="${textColor}"` : ''
      }>Button</Button>
<Button color="${color}" variant="outlined">Button</Button>
<Button color="${color}" disabled>Button</Button>
    `,
    }),
  ),
  {
    title: 'With Icon',
    buttons: [
      {
        props: {color: 'knitto-blue-100', loading: true},
        label: 'Loading',
      },
      {
        props: {
          color: 'knitto-blue-100',
          LeftIcon: (
            <ChevronIcon color={colors['white-100']} size={16} rotate="left" />
          ),
          children: 'Button',
        },
        label: 'Left Icon',
      },
      {
        props: {
          color: 'knitto-blue-100',
          RightIcon: (
            <ChevronIcon color={colors['white-100']} size={16} rotate="right" />
          ),
          children: 'Button',
        },
        label: 'Right Icon',
      },
      {
        props: {
          color: 'knitto-blue-100',
          LeftIcon: (
            <ChevronIcon color={colors['white-100']} size={16} rotate="left" />
          ),
          RightIcon: (
            <ChevronIcon color={colors['white-100']} size={16} rotate="right" />
          ),
          children: 'Button',
        },
        label: 'Left and Right Icon',
      },
      {
        props: {
          color: 'knitto-blue-100',
          Icon: <ChevronIcon color={colors['white-100']} size={16} />,
        },
        label: 'Icon Only',
      },
      {
        props: {color: 'knitto-blue-100', badge: 100, children: 'Button'},
        label: 'With Badge',
      },
    ],
    codeSnippet: `
import ChevronIcon from './path/to/ChevronIcon';
import { colors } from './path/to/colors';

// ...

<Button color="knitto-blue-100" loading />
<Button 
  color="knitto-blue-100"
  LeftIcon={<ChevronIcon color={colors['white-100']} size={16} rotate="left" />}
>
  Button
</Button>
<Button
  color="knitto-blue-100"
  RightIcon={<ChevronIcon color={colors['white-100']} size={16} rotate="right" />}
>
  Button
</Button>
<Button
  color="knitto-blue-100"
  LeftIcon={<CodeIcon color={colors['white-100']} size={16} />}
  RightIcon={<CodeIcon color={colors['white-100']} size={16} />}
>
  Button
</Button>
<Button
  color="knitto-blue-100"
  Icon={<ChevronIcon color={colors['white-100']} size={16} />}
/>
<Button color="knitto-blue-100" badge={100}>
  Button
</Button>
    `,
  },
  {
    title: 'Sizes',
    buttons: (['tiny', 'small', 'medium', 'large', 'giant'] as const).map(
      size => ({
        props: {color: 'knitto-blue-100', size, children: 'Button'},
        label: size,
      }),
    ),
    codeSnippet: `
<Button color="knitto-blue-100" size="tiny">Button</Button>
<Button color="knitto-blue-100" size="small">Button</Button>
<Button color="knitto-blue-100" size="medium">Button</Button>
<Button color="knitto-blue-100" size="large">Button</Button>
<Button color="knitto-blue-100" size="giant">Button</Button>
    `,
  },
  {
    title: 'Rounded',
    buttons: (
      ['none', 'small', 'medium', 'large', 'full'] as const
    ).map(rounded => ({
      props: {
        color: 'knitto-blue-100',
        rounded,
        children: 'Button',
      },
      label: rounded,
    })),
    codeSnippet: `
<Button color="knitto-blue-100" rounded="none">Button</Button>
<Button color="knitto-blue-100" rounded="small">Button</Button>
<Button color="knitto-blue-100" rounded="medium">Button</Button>
<Button color="knitto-blue-100" rounded="large">Button</Button>
<Button color="knitto-blue-100" rounded="full">Button</Button>
    `,
  },
];

const ButtonGroup: React.FC<ButtonGroupData> = ({
  title,
  buttons,
  codeSnippet,
  cardStyle,
  titleStyle,
}) => {
  const [isCodeVisible, setIsCodeVisible] = useState(false);

  const content = (
    <View style={[styles.mainContentContainer, cardStyle]}>
      <Typography size="reportTitle" style={[styles.groupTitle, titleStyle]}>
        {title}
      </Typography>
      <View style={styles.buttonsContainer}>
        {buttons.map(({props, label}, index) => (
          <View key={index} style={styles.buttonWrapper}>
            <Button {...props} />
            {label && (
              <Typography
                size="paragraph"
                style={[styles.buttonLabel, titleStyle]}>
                {label}
              </Typography>
            )}
          </View>
        ))}
      </View>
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

const ButtonScreen = () => {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}>
      {buttonGroups.map((group, index) => (
        <View key={group.title}>
          <ButtonGroup {...group} />
          {index < buttonGroups.length - 1 && <Spacer height={16} />}
        </View>
      ))}
    </ScrollView>
  );
};

export default ButtonScreen;
