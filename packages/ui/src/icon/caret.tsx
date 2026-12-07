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

export default function CaretIcon({
  rotate = 'bottom',
  style,
  color = '#fff',
  size = 13,
  ...rest
}: SVGProps) {
  return (
    <Svg
      width={size}
      height={size * (8 / 13)}
      viewBox="0 0 13 8"
      style={[{transform: [{rotate: rotateList[rotate]}]}, style]}
      {...rest}>
      <Path
        d="M0.375 0.5L6.5 7.5L12.625 0.5H0.375Z"
        fill={color}
        fillRule="evenodd"
        clipRule="evenodd"
      />
    </Svg>
  );
}
