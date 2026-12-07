import React, {useState} from 'react';
import {ScrollView, View, Text, ViewStyle} from 'react-native';
import {ScrollView as GestureScrollView} from 'react-native-gesture-handler';
import Typography from '@knitto/ui/typography';
import CollapseView from '@knitto/ui/collapse-view';
import Button from '@knitto/ui/button';
import CodeIcon from '@knitto/ui/icon/code';
import {colors} from '@knitto/styles';
import Spacer from '@knitto/ui/spacer';
import KNUI from '@knitto/ui/knui';
import {styles} from './styles';

const codeSnippets = {
  knui: `
import React from 'react';
import { View } from 'react-native';
import KNUI from './path/to/KNUI';
import Config from 'react-native-config';

// Pastikan Anda telah mengatur DOCUMENTATION_URL di file .env
// .env
// DOCUMENTATION_URL=https://docs.example.com/

const MyComponent = () => {
  return (
    <View>
      <KNUI>KN UI 159</KNUI>
    </View>
  );
};
  `,
};

interface KNUIExampleGroupProps {
  title: string;
  codeSnippet: string;
  children: React.ReactNode;
  containerStyle?: ViewStyle;
}

const KNUIExampleGroup: React.FC<KNUIExampleGroupProps> = ({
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

const KnuiScreen = () => {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}>
      <KNUIExampleGroup
        title="KNUI Component"
        codeSnippet={codeSnippets.knui}
        containerStyle={styles.centerAlign}>
        <KNUI>KN UI 159</KNUI>
      </KNUIExampleGroup>
    </ScrollView>
  );
};

export default KnuiScreen;
