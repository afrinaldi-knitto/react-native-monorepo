import React, {useState} from 'react';
import {ScrollView, View, Text} from 'react-native';
import {ScrollView as GestureScrollView} from 'react-native-gesture-handler';
import {styles} from './styles';
import Typography from '@knitto/ui/typography';
import Spacer from '@knitto/ui/spacer';
import Button from '@knitto/ui/button';
import CodeIcon from '@knitto/ui/icon/code';
import {colors} from '@knitto/styles';
import CollapseView from '@knitto/ui/collapse-view';
import Badge from '@knitto/ui/badge';
import ChevronIcon from '@knitto/ui/icon/chevron';

const codeSnippets = {
  sizes: `
// Size Examples
<Badge size="small">SMALL</Badge>
<Badge size="medium">MEDIUM</Badge>
<Badge size="large">LARGE</Badge>
  `,
  rounded: `
// Rounded Examples
<Badge rounded="none">NO ROUNDED</Badge>
<Badge rounded="tiny">TINY ROUNDED</Badge>
<Badge rounded="small">SMALL ROUNDED</Badge>
<Badge rounded="medium">MEDIUM ROUNDED</Badge>
<Badge rounded="large">LARGE ROUNDED</Badge>
<Badge rounded="full">FULL ROUNDED</Badge>
  `,
  icons: `
// Icon Examples
<Badge
  LeftIcon={<ChevronIcon color={colors["white-100"]} size={16} />}
>
  WITH LEFT ICON
</Badge>

<Badge
  RightIcon={<ChevronIcon color={colors["white-100"]} size={16} />}
>
  WITH RIGHT ICON
</Badge>

<Badge
  LeftIcon={<ChevronIcon color={colors["white-100"]} size={16} />}
  RightIcon={<ChevronIcon color={colors["white-100"]} size={16} />}
>
  WITH BOTH ICONS
</Badge>
  `,
};

interface BadgeExampleGroupProps {
  title: string;
  codeSnippet: string;
  children: React.ReactNode;
}

const BadgeExampleGroup: React.FC<BadgeExampleGroupProps> = ({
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

const BadgeScreen = () => {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}>
      <BadgeExampleGroup title="Sizes" codeSnippet={codeSnippets.sizes}>
        <Badge size="small">SMALL</Badge>
        <Badge size="medium">MEDIUM</Badge>
        <Badge size="large">LARGE</Badge>
      </BadgeExampleGroup>

      <Spacer height={16} />

      <BadgeExampleGroup title="Rounded" codeSnippet={codeSnippets.rounded}>
        <Badge rounded="none">NO ROUNDED</Badge>
        <Badge rounded="tiny">TINY ROUNDED</Badge>
        <Badge rounded="small">SMALL ROUNDED</Badge>
        <Badge rounded="medium">MEDIUM ROUNDED</Badge>
        <Badge rounded="large">LARGE ROUNDED</Badge>
        <Badge rounded="full">FULL ROUNDED</Badge>
      </BadgeExampleGroup>

      <Spacer height={16} />

      <BadgeExampleGroup title="Icons" codeSnippet={codeSnippets.icons}>
        <Badge LeftIcon={<ChevronIcon color={colors['white-100']} size={16} />}>
          WITH LEFT ICON
        </Badge>

        <Badge
          RightIcon={<ChevronIcon color={colors['white-100']} size={16} />}>
          WITH RIGHT ICON
        </Badge>

        <Badge
          LeftIcon={<ChevronIcon color={colors['white-100']} size={16} />}
          RightIcon={<ChevronIcon color={colors['white-100']} size={16} />}>
          WITH BOTH ICONS
        </Badge>
      </BadgeExampleGroup>
    </ScrollView>
  );
};

export default BadgeScreen;
