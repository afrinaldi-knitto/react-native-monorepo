import React from 'react';
import {View} from 'react-native';
import Card from '@knitto/ui/card';
import Typography from '@knitto/ui/typography';
import {styles} from './styles';

interface ColorInfo {
  name: string;
  hex: string;
}

interface ColorContainerProps {
  title: string;
  colorData: ColorInfo[];
}

const ColorContainer: React.FC<ColorContainerProps> = ({title, colorData}) => {
  return (
    <Card rounded="medium" style={styles.card}>
      <View style={styles.content}>
        <Typography size="paragraph" style={styles.title}>
          {title}
        </Typography>
        <View style={styles.colorList}>
          {colorData.map(color => (
            <View key={color.name} style={styles.colorRow}>
              <View
                style={[styles.colorSwatch, {backgroundColor: color.hex}]}
              />
              <Typography size="paragraph">{color.name}</Typography>
            </View>
          ))}
        </View>
      </View>
    </Card>
  );
};

export default ColorContainer;
