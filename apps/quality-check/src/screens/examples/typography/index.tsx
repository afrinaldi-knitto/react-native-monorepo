import React, {useState} from 'react';
import {View, Text, ScrollView} from 'react-native';
import Typography from '@knitto/ui/typography';
import type {TypographySize} from '@knitto/ui/typography/types.d';
import CollapseView from '@knitto/ui/collapse-view';
import Button from '@knitto/ui/button';
import CodeIcon from '@knitto/ui/icon/code';
import {colors} from '@knitto/styles';
import Spacer from '@knitto/ui/spacer';
import {ScrollView as GestureScrollView} from 'react-native-gesture-handler';
import {styles} from './styles';

const TYPOGRAPHY_SIZES: TypographySize[] = [
  'displayLarge',
  'displayMedium',
  'displaySmall',
  'headlineLarge',
  'headlineMedium',
  'headlineSmall',
  'titleLarge',
  'titleMedium',
  'titleSmall',
  'bodyLarge',
  'bodyMedium',
  'bodySmall',
  'labelLarge',
  'labelMedium',
  'labelSmall',
  'h4',
  'h4_bold',
  'paragraph',
  'strong',
  'reportTitle',
  'reportContent',
  'button',
  'description',
];

const CODE_SNIPPET = `
import Typography from '@knitto/ui/typography';

<Typography size="headlineLarge">Judul halaman</Typography>
<Typography size="titleMedium">Subjudul</Typography>
<Typography size="bodyMedium">Teks isi bawaan</Typography>
<Typography size="paragraph">Paragraf Source Sans Pro</Typography>
<Typography size="labelSmall">Label kecil</Typography>
<Typography size="description">Teks deskripsi sekunder</Typography>
`;

const TypographyScreen = () => {
  const [isCodeVisible, setIsCodeVisible] = useState(false);

  const content = (
    <View style={styles.mainContentContainer}>
      <View style={styles.typographyList}>
        {TYPOGRAPHY_SIZES.map(size => (
          <View key={size} style={styles.row}>
            <Typography size="labelSmall" style={styles.label}>
              {size}
            </Typography>
            <Typography size={size} style={styles.exampleText}>
              Lorem ipsum dolor
            </Typography>
          </View>
        ))}
      </View>
      <Spacer height={16} />
      <View style={styles.footer}>
        <Button
          size="small"
          styleButton={{width: '100%'}}
          LeftIcon={<CodeIcon color={colors['white-100']} size={16} />}
          onPress={() => setIsCodeVisible(prev => !prev)}>
          Show Code
        </Button>
      </View>
    </View>
  );

  const collapseContent = (
    <View style={styles.codeContainer}>
      <GestureScrollView horizontal showsHorizontalScrollIndicator>
        <Text style={styles.codeText}>{CODE_SNIPPET.trim()}</Text>
      </GestureScrollView>
    </View>
  );

  return (
    <ScrollView style={styles.container} nestedScrollEnabled>
      <CollapseView
        isCollapse={!isCodeVisible}
        onCollapseChange={collapsed => setIsCodeVisible(!collapsed)}
        collapseContent={collapseContent}
        mode="down">
        {content}
      </CollapseView>
    </ScrollView>
  );
};

export default TypographyScreen;
