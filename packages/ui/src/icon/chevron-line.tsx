import {ViewStyle} from 'react-native';
import Svg, {Path} from 'react-native-svg';

const rotateList: Record<'top' | 'bottom' | 'left' | 'right', string> = {
  top: '90deg',
  bottom: '-90deg',
  left: '0deg',
  right: '180deg',
};

interface SVGProps {
  rotate?: keyof typeof rotateList;
  size?: number;
  color?: string;
  style?: ViewStyle | ViewStyle[];
}

export default function ChevronLineIcon({
  rotate = 'left',
  size = 22,
  color = '#fff',
  style,
  ...rest
}: SVGProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 22 22"
      style={[{transform: [{rotate: rotateList[rotate]}]}, style]}
      {...rest}>
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.4203 4.79574C13.8093 5.11984 13.8618 5.69786 13.5377 6.08678L9.55009 10.8719C9.48829 10.9461 9.48828 11.0538 9.55009 11.128L13.5377 15.9131C13.8618 16.302 13.8093 16.88 13.4203 17.2041C13.0314 17.5282 12.4534 17.4757 12.1293 17.0868L7.54596 11.5868C7.26267 11.2468 7.26267 10.753 7.54596 10.4131L12.1293 4.91311C12.4534 4.52419 13.0314 4.47164 13.4203 4.79574Z"
        fill={color}
      />
    </Svg>
  );
}
