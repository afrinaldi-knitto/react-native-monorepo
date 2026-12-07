import {ViewStyle} from 'react-native';
/* eslint-disable @typescript-eslint/no-deprecated -- x/y are valid react-native-svg Rect props (rule false positive) */
import Svg, {Path, Rect} from 'react-native-svg';

interface SVGProps {
  size?: number;
  color?: string;
  style?: ViewStyle | ViewStyle[];
}

export default function ScanIcon({
  size = 24,
  color = '#000',
  style,
  ...rest
}: SVGProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={style} {...rest}>
      <Path d="M3 3H7V7H3V3Z" fill={color} />
      <Path d="M17 3H21V7H17V3Z" fill={color} />
      <Path d="M3 17H7V21H3V17Z" fill={color} />
      <Path d="M17 17H21V21H17V17Z" fill={color} />

      <Rect x="9" y="3" width="6" height="2" fill={color} opacity="0.6" />
      <Rect x="9" y="19" width="6" height="2" fill={color} opacity="0.6" />
      <Rect x="3" y="9" width="2" height="6" fill={color} opacity="0.6" />
      <Rect x="19" y="9" width="2" height="6" fill={color} opacity="0.6" />

      <Rect x="11" y="11" width="2" height="2" fill={color} />
    </Svg>
  );
}
