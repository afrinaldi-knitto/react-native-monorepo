import React, {useState} from 'react';
import {ScrollView, View, Text} from 'react-native';
import {ScrollView as GestureScrollView} from 'react-native-gesture-handler';

import SwipeActions from '@knitto/ui/swipe-actions';
import Typography from '@knitto/ui/typography';
import CollapseView from '@knitto/ui/collapse-view';
import Button from '@knitto/ui/button';
import CodeIcon from '@knitto/ui/icon/code';
import TrashIcon from '@knitto/ui/icon/trash';
import {colors} from '@knitto/styles';
import {styles} from './styles';
import {useToast} from '@knitto/ui/toast';
import Spacer from '@knitto/ui/spacer';

const codeSnippets = {
  gesture: `
<SwipeActions RightContent={renderRightActions()}>
  <View style={styles.itemContainer}>
    <Typography>Swipe Left</Typography>
  </View>
</SwipeActions>

<Spacer height={16} />

<SwipeActions LeftContent={renderLeftActions()}>
  <View style={styles.itemContainer}>
    <Typography>Swipe Right</Typography>
  </View>
</SwipeActions>

<Spacer height={16} />

<SwipeActions
  LeftContent={renderLeftActions()}
  RightContent={renderRightActions()}>
  <View style={styles.itemContainer}>
    <Typography>Swipe Both</Typography>
  </View>
</SwipeActions>

<Spacer height={16} />

<SwipeActions
  LeftContent={renderLeftActions()}
  RightContent={renderRightActions()}
  useFullGesture
  onContentLeave={() => showInfoToast('Content has leave')}>
  <View style={styles.itemContainer}>
    <Typography>Swipe Both with full gesture</Typography>
  </View>
</SwipeActions>
  `,
  rounded: `
<SwipeActions
  RightContent={renderRightActions()}
  LeftContent={renderLeftActions()}
  rounded="none">
  <View style={styles.itemContainer}>
    <Typography>Rounded none</Typography>
  </View>
</SwipeActions>

<Spacer height={16} />

<SwipeActions
  RightContent={renderRightActions()}
  LeftContent={renderLeftActions()}
  rounded="tiny">
  <View style={styles.itemContainer}>
    <Typography>Rounded tiny</Typography>
  </View>
</SwipeActions>

<Spacer height={16} />

<SwipeActions
  RightContent={renderRightActions()}
  LeftContent={renderLeftActions()}
  rounded="small">
  <View style={styles.itemContainer}>
    <Typography>Rounded small</Typography>
  </View>
</SwipeActions>

<Spacer height={16} />

<SwipeActions
  RightContent={renderRightActions()}
  LeftContent={renderLeftActions()}
  rounded="medium">
  <View style={styles.itemContainer}>
    <Typography>Rounded medium</Typography>
  </View>
</SwipeActions>

<Spacer height={16} />

<SwipeActions
  RightContent={renderRightActions()}
  LeftContent={renderLeftActions()}
  rounded="large">
  <View style={styles.itemContainer}>
    <Typography>Rounded large</Typography>
  </View>
</SwipeActions>

<Spacer height={16} />

<SwipeActions
  RightContent={renderRightActions()}
  LeftContent={renderLeftActions()}
  rounded="full">
  <View style={styles.itemContainer}>
    <Typography>Rounded full</Typography>
  </View>
</SwipeActions>
  `,
};

interface ExampleGroupProps {
  title: string;
  codeSnippet: string;
  children: React.ReactNode;
}

const ExampleGroup: React.FC<ExampleGroupProps> = ({
  title,
  codeSnippet,
  children,
}) => {
  const [isCodeVisible, setIsCodeVisible] = useState(false);

  const content = (
    <View style={styles.mainContentContainer}>
      <Typography size="reportTitle" style={styles.groupTitle}>
        {title}
      </Typography>
      {children}
      <Button
        size="small"
        styleButton={{width: '100%', marginTop: 8}}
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

const SwipeActionsScreen = () => {
  const {showInfoToast} = useToast();

  const renderRightActions = () => (
    <Button
      onPress={() => showInfoToast('Right action')}
      Icon={<TrashIcon color={colors['white-100']} size={24} />}
      styleButton={{backgroundColor: 'transparent'}}
    />
  );

  const renderLeftActions = () => (
    <Button
      onPress={() => showInfoToast('Left action')}
      Icon={<TrashIcon color={colors['white-100']} size={24} />}
      styleButton={{backgroundColor: 'transparent'}}
    />
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}>
      <ExampleGroup title="Gesture" codeSnippet={codeSnippets.gesture}>
        <SwipeActions RightContent={renderRightActions()}>
          <View style={styles.itemContainer}>
            <Typography>Swipe Left</Typography>
          </View>
        </SwipeActions>

        <Spacer height={16} />

        <SwipeActions LeftContent={renderLeftActions()}>
          <View style={styles.itemContainer}>
            <Typography>Swipe Right</Typography>
          </View>
        </SwipeActions>

        <Spacer height={16} />

        <SwipeActions
          LeftContent={renderLeftActions()}
          RightContent={renderRightActions()}>
          <View style={styles.itemContainer}>
            <Typography>Swipe Both</Typography>
          </View>
        </SwipeActions>

        <Spacer height={16} />

        <SwipeActions
          LeftContent={renderLeftActions()}
          RightContent={renderRightActions()}
          useFullGesture
          onContentLeave={() => showInfoToast('Content has leave')}>
          <View style={styles.itemContainer}>
            <Typography>Swipe Both with full gesture</Typography>
          </View>
        </SwipeActions>

        <Spacer height={8} />
      </ExampleGroup>

      <ExampleGroup title="Rounded" codeSnippet={codeSnippets.rounded}>
        <SwipeActions
          RightContent={renderRightActions()}
          LeftContent={renderLeftActions()}
          rounded="none">
          <View style={styles.itemContainer}>
            <Typography>Rounded none</Typography>
          </View>
        </SwipeActions>

        <Spacer height={16} />

        <SwipeActions
          RightContent={renderRightActions()}
          LeftContent={renderLeftActions()}
          rounded="tiny">
          <View style={styles.itemContainer}>
            <Typography>Rounded tiny</Typography>
          </View>
        </SwipeActions>

        <Spacer height={16} />

        <SwipeActions
          RightContent={renderRightActions()}
          LeftContent={renderLeftActions()}
          rounded="small">
          <View style={styles.itemContainer}>
            <Typography>Rounded small</Typography>
          </View>
        </SwipeActions>

        <Spacer height={16} />

        <SwipeActions
          RightContent={renderRightActions()}
          LeftContent={renderLeftActions()}
          rounded="medium">
          <View style={styles.itemContainer}>
            <Typography>Rounded medium</Typography>
          </View>
        </SwipeActions>

        <Spacer height={16} />

        <SwipeActions
          RightContent={renderRightActions()}
          LeftContent={renderLeftActions()}
          rounded="large">
          <View style={styles.itemContainer}>
            <Typography>Rounded large</Typography>
          </View>
        </SwipeActions>

        <Spacer height={16} />

        <SwipeActions
          RightContent={renderRightActions()}
          LeftContent={renderLeftActions()}
          rounded="full">
          <View style={styles.itemContainer}>
            <Typography>Rounded full</Typography>
          </View>
        </SwipeActions>

        <Spacer height={8} />
      </ExampleGroup>
    </ScrollView>
  );
};

export default SwipeActionsScreen;
