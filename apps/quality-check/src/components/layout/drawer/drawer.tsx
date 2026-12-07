import React, {
  useState,
  useCallback,
  useMemo,
  useEffect,
} from 'react';
import {View, StyleSheet, Pressable, Text} from 'react-native';
import {FlashList} from '@shopify/flash-list';
import TextInput from '@knitto/ui/text-input';
import Typography from '@knitto/ui/typography';
import SearchIcon from '@knitto/ui/icon/search';
import ChevronIcon from '@knitto/ui/icon/chevron';
import {colors} from '@knitto/styles';
import type {DrawerProps, DrawerMenuItem, DrawerMenu} from './types';
import MarqueeText from '@knitto/ui/marquee-text';

type RenderItem =
  | {type: 'module'; title: string}
  | {type: 'item'; data: DrawerMenuItem};

const Drawer: React.FC<DrawerProps> = ({
  menu,
  state,
  navigation,
  style,
  drawerOpen = true,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [menuData, setMenuData] = useState(menu);

  useEffect(() => {
    if (!drawerOpen) {
      setSearchQuery('');
    }
  }, [drawerOpen]);

  const isChildOfActive = useCallback(
    (item: DrawerMenuItem, activeRoute: string): boolean => {
      if (!item.children) {
        return false;
      }
      return item.children.some(
        child =>
          child.target === activeRoute || isChildOfActive(child, activeRoute),
      );
    },
    [],
  );

  const filteredMenuData = useMemo(() => {
    const lowerCaseQuery = searchQuery.toLowerCase();

    const filterItems = (items: DrawerMenuItem[]): DrawerMenuItem[] => {
      return items.reduce((acc, item) => {
        const selfMatch = item.title.toLowerCase().includes(lowerCaseQuery);
        const children = item.children ? filterItems(item.children) : undefined;
        const childrenMatch = children && children.length > 0;

        if (selfMatch || childrenMatch) {
          acc.push({
            ...item,
            children,
            isExpanded: !!searchQuery,
          });
        }
        return acc;
      }, [] as DrawerMenuItem[]);
    };

    if (!searchQuery) {
      return menuData;
    }

    return menuData.reduce((acc, group) => {
      const filteredItems = filterItems(group.menu);
      if (filteredItems.length > 0) {
        acc.push({
          ...group,
          menu: filteredItems,
        });
      }
      return acc;
    }, [] as DrawerMenu[]);
  }, [searchQuery, menuData]);

  const flattenMenu = useCallback(
    (
      items: DrawerMenuItem[],
      parent: DrawerMenuItem | null = null,
      level = 0,
    ): DrawerMenuItem[] => {
      let flat: DrawerMenuItem[] = [];
      items.forEach(item => {
        const newItem = {...item, parent, level};
        flat.push(newItem);
        if (item.children && item.isExpanded) {
          flat = flat.concat(flattenMenu(item.children, newItem, level + 1));
        }
      });
      return flat;
    },
    [],
  );

  const processedMenu = useMemo((): RenderItem[] => {
    let allItems: RenderItem[] = [];
    filteredMenuData.forEach(group => {
      if (group.module) {
        allItems.push({type: 'module', title: group.module});
      }
      const flatItems = flattenMenu(group.menu);
      allItems = allItems.concat(flatItems.map(i => ({type: 'item', data: i})));
    });
    return allItems;
  }, [filteredMenuData, flattenMenu]);

  const handleToggleExpand = useCallback((itemToToggle: DrawerMenuItem) => {
    const deepUpdate = (items: DrawerMenuItem[]): DrawerMenuItem[] => {
      return items.map(item => {
        if (item.title === itemToToggle.title) {
          // Compare by a unique property, like title
          return {...item, isExpanded: !item.isExpanded};
        }
        if (item.children) {
          return {...item, children: deepUpdate(item.children)};
        }
        return item;
      });
    };
    setMenuData(currentMenuData =>
      currentMenuData.map(group => ({
        ...group,
        menu: deepUpdate(group.menu),
      })),
    );
  }, []);

  const renderItem = useCallback(
    ({item}: {item: RenderItem}) => {
      if (item.type === 'module') {
        return (
          <View style={styles.groupContainer}>
            <Typography size="reportTitle" style={styles.groupTitle}>
              {item.title}
            </Typography>
          </View>
        );
      }
      return (
        <DrawerItem
          item={item.data}
          state={state}
          navigation={navigation}
          onToggleExpand={() => handleToggleExpand(item.data)}
          isChildOfActive={isChildOfActive}
        />
      );
    },
    [state, navigation, handleToggleExpand, isChildOfActive],
  );

  const activeRouteName = state.routes[state.index].name;

  return (
    <View style={[styles.container, style]}>
      <View style={styles.searchContainer}>
        <TextInput
          placeholder="Cari Menu"
          variant="filled"
          rounded="none"
          value={searchQuery}
          onChangeText={setSearchQuery}
          RightIcon={<SearchIcon color={colors['black-100']} size={16} />}
          useClearIcon
        />
      </View>
      {processedMenu.length > 0 ? (
        <FlashList
          data={processedMenu}
          renderItem={renderItem}
          keyExtractor={(item, index) =>
            item.type === 'module'
              ? `${item.title}-${index}`
              : `${item.data.title}-${index}`
          }
          extraData={{activeRouteName, menuData}}
        />
      ) : (
        <View style={styles.notFoundContainer}>
          <Text style={styles.notFoundText}>
            Menu <Text style={{fontWeight: 'bold'}}>{searchQuery}</Text> tidak
            ditemukan
          </Text>
        </View>
      )}
    </View>
  );
};

const DrawerItem: React.FC<{
  item: DrawerMenuItem;
  state: DrawerProps['state'];
  navigation: DrawerProps['navigation'];
  onToggleExpand: () => void;
  isChildOfActive: (item: DrawerMenuItem, activeRoute: string) => boolean;
}> = ({item, state, navigation, onToggleExpand, isChildOfActive}) => {
  const {title, leftIcon, children, target, level = 0} = item;
  const hasChildren = children && children.length > 0;

  const activeRoute = state.routes[state.index].name;
  const isActive = target === activeRoute;
  const isParentActive =
    hasChildren && !isActive && isChildOfActive(item, activeRoute);

  const handlePress = () => {
    if (hasChildren) {
      onToggleExpand();
    } else if (target) {
      navigation.navigate(target);
    }
  };

  const itemStyle = [
    styles.itemContainer,
    {paddingLeft: 16 + level * 16},
    isActive && styles.activeItemContainer,
    isParentActive && styles.activeParentContainer,
  ];

  return (
    <Pressable onPress={handlePress} style={itemStyle}>
      {leftIcon && leftIcon(colors['black-100'])}
      <MarqueeText style={{flex: 1}}>{title}</MarqueeText>
      {hasChildren && (
        <ChevronIcon
          color={colors['black-100']}
          rotate={item.isExpanded ? 'top' : 'bottom'}
          size={20}
        />
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors['white-100'],
  },
  searchContainer: {
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors['greyish-semi-dark'],
  },
  itemContainer: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 12,
  },
  activeItemContainer: {
    backgroundColor: colors['knitto-blue-40'],
  },
  activeParentContainer: {
    backgroundColor: colors['knitto-blue-60'],
  },
  groupContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  groupTitle: {
    fontWeight: 'bold',
    color: colors['black-100'],
    textTransform: 'uppercase',
  },
  notFoundContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFoundText: {
    color: colors['black-40'],
  },
});

export default Drawer;
