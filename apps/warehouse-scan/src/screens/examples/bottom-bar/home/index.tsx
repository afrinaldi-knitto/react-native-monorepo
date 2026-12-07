import React from 'react';
import {ScrollView} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {CURRENT_MENUS, TEXT_CAMERA} from '@/lib/variables/label';
import Button from '@knitto/ui/button';
import Spacer from '@knitto/ui/spacer';
import {styles} from './styles';
import type {
  DrawerNavigation,
  DrawerParamList,
} from '@/navigations/drawer-navigation';
import type {MainNavigation} from '@/navigations/main-navigation';
import Typography from '@knitto/ui/typography';

const MENU_TARGET_MAP: Record<string, keyof DrawerParamList> = {
  Badge: 'BadgeStack',
  'Bottom Sheet': 'BottomSheetStack',
  Button: 'ButtonStack',
  Checkbox: 'CheckboxStack',
  'Collapse View': 'CollapseViewStack',
  Color: 'ColorStack',
  Datepicker: 'DatepickerStack',
  Divider: 'DividerStack',
  Dropdown: 'DropdownStack',
  KNUI: 'KnuiStack',
  Loading: 'LoadingStack',
  Modal: 'ModalStack',
  Radio: 'RadioStack',
  Selection: 'SelectionStack',
  'Swipe Actions': 'SwipeActionsStack',
  Switch: 'SwitchStack',
  Table: 'TableStack',
  'Text Input': 'TextInputStack',
  Toast: 'ToastStack',
  'Top Tabs': 'TopTabsStack',
  Typography: 'TypographyStack',
};

const HomeScreen = () => {
  const navigation = useNavigation<DrawerNavigation>();
  const mainNavigation = useNavigation<MainNavigation>();

  const handleNavigateTimbang = () => {
    mainNavigation.navigate('TimbangKain');
  };

  const handleNavigateCamera = () => {
    mainNavigation.navigate('Camera', {photoUri: '', barcodeText: ''});
  };

  const renderItem = ({item}: {item: string}) => {
    const screenName = MENU_TARGET_MAP[item];

    const handleNavigate = () => {
      if (screenName) {
        navigation.replace(screenName);
      }
    };

    return (
      <Button
        key={item.toString()}
        variant="outlined"
        size="medium"
        styleButton={styles.button}
        onPress={handleNavigate}>
        {item}
      </Button>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Typography>Services</Typography>
      <Spacer height={8} />
      <Button variant="outlined" onPress={handleNavigateTimbang}>
        Timbang Kain
      </Button>
      <Spacer height={8} />
      <Button
        variant="outlined"
        onPress={handleNavigateCamera}
        testID="home-camera-button">
        {TEXT_CAMERA}
      </Button>
      <Spacer height={16} />
      <Typography>Components</Typography>
      <Spacer height={8} />
      {CURRENT_MENUS.map(item => {
        return renderItem({item});
      })}
      <Spacer height={16} />
    </ScrollView>
  );
};

export default HomeScreen;
