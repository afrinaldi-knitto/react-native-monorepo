import {ViewStyle} from 'react-native';
import Svg, {Path} from 'react-native-svg';

const rotateList: Record<'top' | 'bottom' | 'left' | 'right', string> = {
  top: '0deg',
  bottom: '180deg',
  left: '-90deg',
  right: '90deg',
};

interface SVGProps {
  rotate?: keyof typeof rotateList;
  size?: number;
  color?: string;
  style?: ViewStyle | ViewStyle[];
}

export default function ChevronIcon({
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
        d="M12.53 8.46995C12.3893 8.3295 12.1987 8.25061 12 8.25061C11.8012 8.25061 11.6106 8.3295 11.47 8.46995L5.46995 14.47C5.3295 14.6106 5.25061 14.8012 5.25061 15C5.25061 15.1987 5.3295 15.3893 5.46995 15.53H18.53C18.6704 15.3893 18.7493 15.1987 18.7493 15C18.7493 14.8012 18.6704 14.6106 18.53 14.47L12.53 8.46995Z"
        fill={color}
      />
    </Svg>
  );
}
