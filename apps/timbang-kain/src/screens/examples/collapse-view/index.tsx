import React, {useState} from 'react';
import {ScrollView, View} from 'react-native';
import Typography from '@knitto/ui/typography';
import CollapseView from '@knitto/ui/collapse-view';
import Spacer from '@knitto/ui/spacer';
import Button from '@knitto/ui/button';
import {styles} from './styles';

const DummyContent: React.FC<{
  title: string;
  showButton?: boolean;
  onButtonPress?: () => void;
}> = ({title, showButton = false, onButtonPress}) => (
  <View style={styles.dummyContent}>
    <Typography size="reportTitle">{title}</Typography>
    <Spacer height={8} />
    {showButton ? (
      <Button size="small" onPress={onButtonPress}>
        Click to collapse up
      </Button>
    ) : (
      <Typography size="paragraph">Click card to collapse down</Typography>
    )}
  </View>
);

const DummyCollapseContent: React.FC<{text: string}> = ({text}) => (
  <View style={styles.dummyCollapseContent}>
    <Typography size="paragraph" style={{fontWeight: 'bold'}}>
      Collapse Content
    </Typography>
    <Typography size="paragraph">{text}</Typography>
  </View>
);

const CollapseViewScreen = () => {
  const [isUpCollapsed, setIsUpCollapsed] = useState(false);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}>
      <CollapseView
        useContentClicked
        collapseContent={<DummyCollapseContent text="Collapse View Down" />}
        mode="down">
        <DummyContent title="Uncontrolled Collapse" />
      </CollapseView>

      <Spacer height={12} />

      <CollapseView
        isCollapse={isUpCollapsed}
        collapseContent={<DummyCollapseContent text="Collapse View Up" />}
        mode="up">
        <DummyContent
          title="Controlled Collapse"
          onButtonPress={() => setIsUpCollapsed(prev => !prev)}
          showButton
        />
      </CollapseView>
    </ScrollView>
  );
};

export default CollapseViewScreen;
