import {ViewStyle} from 'react-native';
import Svg, {Path} from 'react-native-svg';

const rotateList: Record<'top' | 'bottom' | 'left' | 'right', string> = {
  top: '180deg',
  bottom: '0deg',
  left: '90deg',
  right: '-90deg',
};

interface SVGProps {
  rotate?: keyof typeof rotateList;
  size?: number;
  color?: string;
  style?: ViewStyle | ViewStyle[];
}

export default function HamburgerIcon({
  rotate = 'bottom',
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
      style={[{transform: [{rotate: rotateList[rotate]}]}, style]}
      {...rest}>
      <Path
        d="M5 17H19M5 12H19M5 7H19"
        stroke={color}
        strokeWidth={2 * (size / 24)}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
