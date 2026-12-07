import React, {useState} from 'react';
import {ScrollView, View, Text} from 'react-native';
import {ScrollView as GestureScrollView} from 'react-native-gesture-handler';
import Typography from '@knitto/ui/typography';
import BottomSheet from '@knitto/ui/bottom-sheet';
import {BottomSheetState} from '@knitto/ui/bottom-sheet/types';
import Spacer from '@knitto/ui/spacer';
import CollapseView from '@knitto/ui/collapse-view';
import Button from '@knitto/ui/button';
import CodeIcon from '@knitto/ui/icon/code';
import {colors} from '@knitto/styles';
import {styles} from './styles';

const bottomSheetSnippets = {
  basic: `
import React, { useState } from 'react';
import BottomSheet from '@knitto/ui/bottom-sheet';
import { BottomSheetState } from '@knitto/ui/bottom-sheet/types';

const MyComponent = () => {
  const [showBottomSheet, setShowBottomSheet] = useState(false);

  const handleBottomSheetListener = (state: BottomSheetState) => {
    if (state === "close") {
      setShowBottomSheet(false);
    }
  };

  return (
    <BottomSheet
      isShow={showBottomSheet}
      backgroundColor="#FFFFFF"
      indicatorColor="#E0E0E0"
      bottomSheetListener={handleBottomSheetListener}
    >
      <Text>Konten BottomSheet</Text>
    </BottomSheet>
  );
};
  `,
  withBackdropPress: `
<BottomSheet
  isShow={showBottomSheet}
  dismissOnBackdropPress={true}
  bottomSheetListener={handleBottomSheetListener}
>
  <Text>Konten BottomSheet dengan backdrop press</Text>
</BottomSheet>
  `,
  disabledPanning: `
<BottomSheet
  isShow={showBottomSheet}
  disabledPanning={true}
  bottomSheetListener={handleBottomSheetListener}
>
  <Text>BottomSheet tanpa gesture panning</Text>
</BottomSheet>
  `,
};

interface BottomSheetExampleGroupProps {
  title: string;
  codeSnippet: string;
  onShowModal: () => void;
}

const BottomSheetExampleGroup: React.FC<BottomSheetExampleGroupProps> = ({
  title,
  codeSnippet,
  onShowModal,
}) => {
  const [isCodeVisible, setIsCodeVisible] = useState(false);

  const content = (
    <View style={styles.mainContentContainer}>
      <Typography size="reportTitle" style={styles.title}>
        {title}
      </Typography>
      <Button onPress={onShowModal} styleButton={{width: '100%'}}>
        Show BottomSheet
      </Button>
      <Spacer height={4} />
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

const BottomSheetScreen = () => {
  const [showBasic, setShowBasic] = useState(false);
  const [showWithBackdrop, setShowWithBackdrop] = useState(false);
  const [showDisabledPanning, setShowDisabledPanning] = useState(false);

  const handleBottomSheetListener = (
    state: BottomSheetState,
    setVisible: (show: boolean) => void,
  ) => {
    if (state === 'close') {
      setVisible(false);
    }
  };

  const basicContent = (
    <>
      <Typography size="paragraph" style={styles.bottomSheetTitle}>
        Basic BottomSheet
      </Typography>
      <Typography style={styles.bottomSheetText}>
        Ini adalah contoh BottomSheet dasar dengan gesture handling.
      </Typography>
      <Button onPress={() => setShowBasic(false)}>Close</Button>
    </>
  );

  const backdropContent = (
    <>
      <Typography size="paragraph" style={styles.bottomSheetTitle}>
        BottomSheet with Backdrop Press
      </Typography>
      <Typography style={styles.bottomSheetText}>
        BottomSheet ini dapat ditutup dengan tap pada area backdrop.
      </Typography>
      <Button onPress={() => setShowWithBackdrop(false)}>Close</Button>
    </>
  );

  const disabledPanningContent = (
    <>
      <Typography size="paragraph" style={styles.bottomSheetTitle}>
        BottomSheet without Panning
      </Typography>
      <Typography style={styles.bottomSheetText}>
        BottomSheet ini tidak dapat ditutup dengan gesture panning.
      </Typography>
      <Button onPress={() => setShowDisabledPanning(false)}>Close</Button>
    </>
  );

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}>
        <BottomSheetExampleGroup
          title="Basic BottomSheet"
          onShowModal={() => setShowBasic(true)}
          codeSnippet={bottomSheetSnippets.basic}
        />
        <Spacer height={16} />
        <BottomSheetExampleGroup
          title="With Backdrop Press"
          onShowModal={() => setShowWithBackdrop(true)}
          codeSnippet={bottomSheetSnippets.withBackdropPress}
        />
        <Spacer height={16} />
        <BottomSheetExampleGroup
          title="Disabled Panning"
          onShowModal={() => setShowDisabledPanning(true)}
          codeSnippet={bottomSheetSnippets.disabledPanning}
        />
      </ScrollView>

      <BottomSheet
        isShow={showBasic}
        backgroundColor="#FFFFFF"
        indicatorColor="#E0E0E0"
        bottomSheetListener={state =>
          handleBottomSheetListener(state, setShowBasic)
        }>
        {basicContent}
      </BottomSheet>

      <BottomSheet
        isShow={showWithBackdrop}
        backgroundColor="#FFFFFF"
        indicatorColor="#E0E0E0"
        dismissOnBackdropPress={true}
        bottomSheetListener={state =>
          handleBottomSheetListener(state, setShowWithBackdrop)
        }>
        {backdropContent}
      </BottomSheet>

      <BottomSheet
        isShow={showDisabledPanning}
        backgroundColor="#FFFFFF"
        indicatorColor="#E0E0E0"
        disabledPanning={true}
        bottomSheetListener={state =>
          handleBottomSheetListener(state, setShowDisabledPanning)
        }>
        {disabledPanningContent}
      </BottomSheet>
    </>
  );
};

export default BottomSheetScreen;
