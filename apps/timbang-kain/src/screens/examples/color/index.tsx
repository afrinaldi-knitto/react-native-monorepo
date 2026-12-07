import React from 'react';
import {ScrollView, View} from 'react-native';
import {colors} from '@knitto/styles';
import ColorContainer from './components/color-container';
import Spacer from '@knitto/ui/spacer';
import {styles} from './styles';

const groupColors = () => {
  const allColors: Record<string, {name: string; hex: string}[]> = {
    'Knitto Blue': [],
    Navy: [],
    'Steel Blue': [],
    'Burnt Orange': [],
    Greyish: [],
    Black: [],
    White: [],
    Disabled: [],
  };

  for (const key in colors) {
    if (Object.prototype.hasOwnProperty.call(colors, key)) {
      const hex = colors[key as keyof typeof colors];
      let groupName: string | null = null;

      if (key.startsWith('knitto-blue')) {
        groupName = 'Knitto Blue';
      } else if (key.startsWith('navy')) {
        groupName = 'Navy';
      } else if (key.startsWith('steel-blue')) {
        groupName = 'Steel Blue';
      } else if (key.startsWith('burnt-orange')) {
        groupName = 'Burnt Orange';
      } else if (key.startsWith('greyish')) {
        groupName = 'Greyish';
      } else if (key.startsWith('black')) {
        groupName = 'Black';
      } else if (key.startsWith('white')) {
        groupName = 'White';
      } else if (key.startsWith('disabled')) {
        groupName = 'Disabled';
      }

      if (groupName && allColors[groupName]) {
        allColors[groupName].push({name: key, hex});
      }
    }
  }
  return Object.entries(allColors).filter(
    ([, colorArray]) => colorArray.length > 0,
  );
};

const ColorScreen = () => {
  const colorGroups = groupColors();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}>
      {colorGroups.map(([groupName, colorData], index) => (
        <View key={groupName}>
          <ColorContainer title={groupName} colorData={colorData} />
          {index < colorGroups.length - 1 && <Spacer height={16} />}
        </View>
      ))}
    </ScrollView>
  );
};

export default ColorScreen;
