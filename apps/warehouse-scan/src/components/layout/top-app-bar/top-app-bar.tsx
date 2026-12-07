import React, {useRef, useState} from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Modal,
  TouchableWithoutFeedback,
  Dimensions,
  StatusBar,
  Platform,
  type ViewInstance,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {DrawerActions} from '@react-navigation/native';
import Typography from '@knitto/ui/typography';
import ArrowIcon from '@knitto/ui/icon/arrow';
import HamburgerIcon from '@knitto/ui/icon/hamburger';
import EllipsisVerticalIcon from '@knitto/ui/icon/ellipsis-vertical';
import {colors} from '@knitto/styles';
import type {TopAppBarProps} from './types';
import Card from '@knitto/ui/card';

const ICON_COLOR = colors['white-100'];

const TopAppBar: React.FC<TopAppBarProps> = ({
  title,
  titleAlign = 'left',
  leadingMode = 'none',
  leadingComponent,
  onLeadingPress,
  trailingMode = 'none',
  trailingComponent,
  trailingMenus = [],
  isHeadline = false,
  style,
}) => {
  const navigation = useNavigation();
  const [isMenuVisible, setMenuVisible] = useState(false);
  const [menuPosition, setMenuPosition] = useState({top: 0, right: 0});
  const trailingIconRef = useRef<ViewInstance>(null);

  const handleLeadingPress = () => {
    if (onLeadingPress) {
      onLeadingPress();
      return;
    }
    if (leadingMode === 'back') {
      navigation.goBack();
    } else if (leadingMode === 'menu') {
      navigation.dispatch(DrawerActions.openDrawer());
    }
  };

  const handleTrailingPress = () => {
    if (trailingMode === 'menu') {
      trailingIconRef.current?.measure(
        (
          _x: number,
          _y: number,
          width: number,
          height: number,
          pageX: number,
          pageY: number,
        ) => {
          const {width: screenWidth} = Dimensions.get('window');
          const statusBarHeight =
            Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0;
          setMenuPosition({
            top: pageY + statusBarHeight + height - 24,
            right: screenWidth - pageX - width,
          });
          setMenuVisible(true);
        },
      );
    }
  };

  const renderLeadingComponent = () => {
    if (leadingMode === 'none') {
      return <View style={styles.placeholder} />;
    }
    if (leadingMode === 'custom' && leadingComponent) {
      return leadingComponent;
    }

    let icon = null;
    if (leadingMode === 'back') {
      icon = <ArrowIcon color={ICON_COLOR} />;
    }
    if (leadingMode === 'menu') {
      icon = <HamburgerIcon color={ICON_COLOR} />;
    }

    return (
      <Pressable onPress={handleLeadingPress} style={styles.iconButton}>
        {icon}
      </Pressable>
    );
  };

  const renderTrailingComponent = () => {
    if (trailingMode === 'none') {
      return <View style={styles.placeholder} />;
    }

    if (trailingMode === 'menu') {
      return (
        <View ref={trailingIconRef} collapsable={false}>
          <Pressable onPress={handleTrailingPress} style={styles.iconButton}>
            <EllipsisVerticalIcon color={ICON_COLOR} />
          </Pressable>
        </View>
      );
    }

    if (trailingMode === 'custom' && trailingComponent) {
      return trailingComponent;
    }

    return <View style={styles.placeholder} />;
  };

  const titleComponent = (
    <Typography
      size={isHeadline ? 'h4' : 'strong'}
      style={[
        isHeadline ? styles.headlineTitle : styles.title,
        {textAlign: titleAlign, color: ICON_COLOR},
      ]}
      numberOfLines={1}>
      {title}
    </Typography>
  );

  return (
    <>
      <View
        style={[
          styles.container,
          isHeadline && styles.headlineContainer,
          style,
        ]}>
        <View style={styles.bar}>
          {renderLeadingComponent()}
          {!isHeadline && titleComponent}
          {renderTrailingComponent()}
        </View>
        {isHeadline && titleComponent}
      </View>
      <Modal
        transparent
        visible={isMenuVisible}
        onRequestClose={() => setMenuVisible(false)}
        animationType="fade">
        <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
          <View style={StyleSheet.absoluteFill} />
        </TouchableWithoutFeedback>
        <Card
          rounded="medium"
          style={[
            styles.menuContainer,
            {top: menuPosition.top, right: menuPosition.right},
          ]}>
          {trailingMenus.map((item, index) => (
            <React.Fragment key={index}>
              <Pressable
                onPress={() => {
                  setMenuVisible(false);
                  item.onPress();
                }}
                style={styles.menuItem}
                android_ripple={{color: colors['greyish-semi-dark']}}>
                <Typography>{item.title}</Typography>
              </Pressable>
              {index < trailingMenus.length - 1 && (
                <View style={styles.divider} />
              )}
            </React.Fragment>
          ))}
        </Card>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: colors['navy-100'],
    paddingHorizontal: 8,
    paddingTop: 2,
    paddingBottom: 2,
  },
  headlineContainer: {
    paddingBottom: 16,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
  },
  title: {
    flex: 1,
    marginHorizontal: 12,
  },
  headlineTitle: {
    marginTop: 8,
    marginHorizontal: 8,
  },
  iconButton: {
    padding: 8,
  },
  placeholder: {
    width: 40,
  },
  menuContainer: {
    position: 'absolute',
    minWidth: 150,
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  divider: {
    height: 1,
    backgroundColor: colors['greyish-semi-dark'],
  },
});

export default TopAppBar;
