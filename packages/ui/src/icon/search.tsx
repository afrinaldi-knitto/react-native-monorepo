import {ViewStyle} from 'react-native';
import Svg, {Path} from 'react-native-svg';

interface SVGProps {
  size?: number;
  color?: string;
  style?: ViewStyle | ViewStyle[];
}

export default function SearchIcon({
  size = 24,
  color = '#000',
  style,
  ...rest
}: SVGProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={style}
      {...rest}>
      <Path
        d="M11.5 21C16.7467 21 21 16.7467 21 11.5C21 6.25329 16.7467 2 11.5 2C6.25329 2 2 6.25329 2 11.5C2 16.7467 6.25329 21 11.5 21Z"
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M22 22L20 20"
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
