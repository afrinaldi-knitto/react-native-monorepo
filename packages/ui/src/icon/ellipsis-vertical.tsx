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

export default function EllipsisVerticalIcon({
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
        d="M12.01 7.30005H12M12.01 12H12M12.01 16.7H12"
        stroke={color}
        strokeWidth={2.6 * (size / 24)}
        strokeLinecap="round"
      />
    </Svg>
  );
}
