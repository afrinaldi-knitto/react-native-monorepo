import React, {useState} from 'react';
import {
  ScrollView,
  View,
  Text,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import {ScrollView as GestureScrollView} from 'react-native-gesture-handler';
import Typography from '@knitto/ui/typography';
import TextInput from '@knitto/ui/text-input';
import type {
  TextInputSize,
  TextInputRounded,
} from '@knitto/ui/text-input/types';
import Spacer from '@knitto/ui/spacer';
import CollapseView from '@knitto/ui/collapse-view';
import Button from '@knitto/ui/button';
import CodeIcon from '@knitto/ui/icon/code';
import {colors} from '@knitto/styles';
import SearchIcon from '@knitto/ui/icon/search';
import {styles} from './styles';

const codeSnippets = {
  sizes: `
<TextInput size="small" placeholder="Small" />
<TextInput size="medium" placeholder="Medium" />
<TextInput size="large" placeholder="Large" />
  `,
  icons: `
import SearchIcon from './path/to/SearchIcon';
import { colors } from './path/to/colors';

// ...

<TextInput
  placeholder="Left Icon"
  LeftIcon={<SearchIcon color={colors['black-40']} size={16} />}
/>
<TextInput
  placeholder="Right Icon"
  RightIcon={<SearchIcon color={colors['black-40']} size={16} />}
/>
<TextInput
  placeholder="Both Icons"
  LeftIcon={<SearchIcon color={colors['black-40']} size={16} />}
  RightIcon={<SearchIcon color={colors['black-40']} size={16} />}
/>
<TextInput
  placeholder="With Clear Icon"
  useClearIcon
  value={text}
  onChangeText={setText}
/>
  `,
  variants: `
<TextInput variant="filled" placeholder="Filled" />
<TextInput variant="filled" placeholder="Filled Disabled" disabled />
<TextInput variant="outlined" placeholder="Outlined" />
<TextInput variant="outlined" placeholder="Outlined Disabled" disabled />
  `,
  rounded: `
<TextInput rounded="none" placeholder="None" />
<TextInput rounded="small" placeholder="Small" />
<TextInput rounded="medium" placeholder="Medium" />
<TextInput rounded="large" placeholder="Large" />
<TextInput rounded="full" placeholder="Full" />
  `,
  scanMode: `
const [scannedCode, setScannedCode] = useState('');

<TextInput
  value={scannedCode}
  onChangeText={setScannedCode}
  placeholder="Scan barcode..."
  useScanMode
  variant="outlined"
/>
  `,
};

interface TextInputExampleGroupProps {
  title: string;
  codeSnippet: string;
  children: React.ReactNode;
}

const TextInputExampleGroup: React.FC<TextInputExampleGroupProps> = ({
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
      <View style={styles.inputsContainer}>{children}</View>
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

const TextInputScreen = () => {
  const [clearableText, setClearableText] = useState('Some text...');
  const [scannedCode, setScannedCode] = useState('');

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}>
      <ScrollView contentContainerStyle={styles.contentContainer}>
        <TextInputExampleGroup title="Sizes" codeSnippet={codeSnippets.sizes}>
          {(['small', 'medium', 'large'] as TextInputSize[]).map(size => (
            <TextInput
              key={size}
              size={size}
              placeholder={size.charAt(0).toUpperCase() + size.slice(1)}
              style={{backgroundColor: colors['greyish-semi-dark-50']}}
            />
          ))}
        </TextInputExampleGroup>

        <Spacer height={16} />

        <TextInputExampleGroup title="Icons" codeSnippet={codeSnippets.icons}>
          <TextInput
            placeholder="Left Icon"
            LeftIcon={<SearchIcon color={colors['black-40']} size={16} />}
            style={{backgroundColor: colors['greyish-semi-dark-50']}}
          />
          <TextInput
            placeholder="Right Icon"
            RightIcon={<SearchIcon color={colors['black-40']} size={16} />}
            style={{backgroundColor: colors['greyish-semi-dark-50']}}
          />
          <TextInput
            placeholder="Both Icons"
            LeftIcon={<SearchIcon color={colors['black-40']} size={16} />}
            RightIcon={<SearchIcon color={colors['black-40']} size={16} />}
            style={{backgroundColor: colors['greyish-semi-dark-50']}}
          />
          <TextInput
            placeholder="With Clear Icon"
            useClearIcon
            value={clearableText}
            onChangeText={setClearableText}
            style={{backgroundColor: colors['greyish-semi-dark-50']}}
          />
        </TextInputExampleGroup>

        <Spacer height={16} />

        <TextInputExampleGroup
          title="Variants & States"
          codeSnippet={codeSnippets.variants}>
          <TextInput
            variant="filled"
            placeholder="Filled"
            style={{backgroundColor: colors['greyish-semi-dark-50']}}
          />
          <TextInput variant="filled" placeholder="Filled Disabled" disabled />
          <TextInput variant="outlined" placeholder="Outlined" />
          <TextInput
            variant="outlined"
            placeholder="Outlined Disabled"
            disabled
          />
        </TextInputExampleGroup>

        <Spacer height={16} />

        <TextInputExampleGroup
          title="Rounded"
          codeSnippet={codeSnippets.rounded}>
          {(
            ['none', 'small', 'medium', 'large', 'full'] as TextInputRounded[]
          ).map(rounded => (
            <TextInput
              key={rounded}
              rounded={rounded}
              placeholder={rounded.charAt(0).toUpperCase() + rounded.slice(1)}
              style={{backgroundColor: colors['greyish-semi-dark-50']}}
            />
          ))}
        </TextInputExampleGroup>

        <Spacer height={16} />

        <TextInputExampleGroup
          title="Scan Mode"
          codeSnippet={codeSnippets.scanMode}>
          <TextInput
            value={scannedCode}
            onChangeText={setScannedCode}
            placeholder="Scan barcode..."
            useScanMode
            variant="outlined"
          />
        </TextInputExampleGroup>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default TextInputScreen;
