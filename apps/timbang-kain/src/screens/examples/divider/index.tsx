import React, {useState} from 'react';
import {ScrollView, View} from 'react-native';
import Typography from '@knitto/ui/typography';
import Divider from '@knitto/ui/divider';
import CollapseView from '@knitto/ui/collapse-view';
import Spacer from '@knitto/ui/spacer';
import Button from '@knitto/ui/button';
import CodeIcon from '@knitto/ui/icon/code';
import {colors} from '@knitto/styles';
import {styles} from './styles';

const codeSnippets = {
  basic: `<Divider />`,
  dashed: `<Divider type="dashed" />`,
  custom: `<Divider type="dashed" dashLength={12} dashSpacing={6} />`,
  sizes: `<Divider size="thin" />\n<Divider size="medium" />\n<Divider size="thick" />`,
  orientation: `<Divider orientation="horizontal" />\n<Divider orientation="vertical" length={50} />`,
  label: `<Divider label="Left" labelPosition="left" />\n<Divider label="Center" labelPosition="center" />\n<Divider label="Right" labelPosition="right" />`,
};

interface DividerExampleGroupProps {
  title: string;
  codeSnippet: string;
  children: React.ReactNode;
}

const DividerExampleGroup: React.FC<DividerExampleGroupProps> = ({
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
      <View style={styles.groupContainer}>{children}</View>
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

  return (
    <CollapseView
      isCollapse={!isCodeVisible}
      onCollapseChange={collapsed => setIsCodeVisible(!collapsed)}
      collapseContent={
        <View style={styles.codeContainer}>
          <Typography style={styles.codeText}>{codeSnippet}</Typography>
        </View>
      }>
      {content}
    </CollapseView>
  );
};

export default function DividerExample() {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}>
      <DividerExampleGroup
        title="Line Divider"
        codeSnippet={codeSnippets.basic}>
        <Divider />
      </DividerExampleGroup>
      <Spacer height={16} />
      <DividerExampleGroup
        title="Dashed Divider"
        codeSnippet={codeSnippets.dashed}>
        <Divider type="dashed" color={colors['burnt-orange-100']} />
      </DividerExampleGroup>
      <Spacer height={16} />
      <DividerExampleGroup
        title="Custom Dashed Divider"
        codeSnippet={codeSnippets.custom}>
        <Divider
          type="dashed"
          color={colors['burnt-orange-100']}
          dashLength={12}
          dashSpacing={6}
        />
      </DividerExampleGroup>
      <Spacer height={16} />
      <DividerExampleGroup
        title="Divider Sizes"
        codeSnippet={codeSnippets.sizes}>
        <Divider size="thin" />
        <Divider size="medium" />
        <Divider size="thick" />
      </DividerExampleGroup>
      <Spacer height={16} />
      <DividerExampleGroup
        title="Divider Orientations"
        codeSnippet={codeSnippets.orientation}>
        <Divider orientation="horizontal" />
        <Divider
          orientation="vertical"
          length={50}
          style={{alignSelf: 'center'}}
        />
      </DividerExampleGroup>
      <Spacer height={16} />
      <DividerExampleGroup
        title="Divider Label Positions"
        codeSnippet={codeSnippets.label}>
        <Divider label="Left" labelPosition="left" />
        <Divider label="Center" labelPosition="center" />
        <Divider label="Right" labelPosition="right" />
      </DividerExampleGroup>
    </ScrollView>
  );
}
