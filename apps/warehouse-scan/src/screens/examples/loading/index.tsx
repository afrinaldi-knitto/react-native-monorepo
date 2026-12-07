import React, {useState} from 'react';
import {ScrollView, View, Text} from 'react-native';
import {ScrollView as GestureScrollView} from 'react-native-gesture-handler';
import Typography from '@knitto/ui/typography';
import CollapseView from '@knitto/ui/collapse-view';
import Button from '@knitto/ui/button';
import CodeIcon from '@knitto/ui/icon/code';
import {colors} from '@knitto/styles';
import Spacer from '@knitto/ui/spacer';
import {useAppDispatch} from '@/lib/hooks/app-hook';
import {hideLoading, showLoading} from '@/redux/slice/loading-slice';
import {styles} from './styles';

const codeSnippets = {
  loading: `
import { useDispatch } from 'react-redux';
import { showLoading, hideLoading } from './redux/slice/ui-slice';
import { Button } from 'react-native';

const MyComponent = () => {
  const dispatch = useDispatch();

  const showLoadingFor3Seconds = () => {
    dispatch(showLoading());
    setTimeout(() => {
      dispatch(hideLoading());
    }, 3000);
  };

  return <Button title="Show Loading" onPress={showLoadingFor3Seconds} />;
};

// Pastikan komponen Loading dirender secara global di App.tsx
// agar dapat menutupi seluruh layar termasuk header.
  `,
};

interface LoadingExampleGroupProps {
  title: string;
  codeSnippet: string;
  onShowLoading: () => void;
}

const LoadingExampleGroup: React.FC<LoadingExampleGroupProps> = ({
  title,
  codeSnippet,
  onShowLoading,
}) => {
  const [isCodeVisible, setIsCodeVisible] = useState(false);

  const content = (
    <View style={styles.mainContentContainer}>
      <Typography size="reportTitle" style={styles.title}>
        {title}
      </Typography>
      <Button
        onPress={onShowLoading}
        styleButton={{width: '100%'}}
        size="large">
        Show Loading
      </Button>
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

const LoadingScreen = () => {
  const dispatch = useAppDispatch();

  const handleShowLoading = () => {
    dispatch(showLoading());
    setTimeout(() => {
      dispatch(hideLoading());
    }, 3000);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}>
      <LoadingExampleGroup
        title="Loading Overlay"
        codeSnippet={codeSnippets.loading}
        onShowLoading={handleShowLoading}
      />
    </ScrollView>
  );
};

export default LoadingScreen;
