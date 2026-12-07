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
  style?: ViewStyle | ViewStyle[];
  color?: string;
  size?: number;
}

export default function TrashIcon({
  rotate = 'bottom',
  style,
  color = '#000',
  size = 24,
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
        d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"
        fill={color}
      />
    </Svg>
  );
}
