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

export default function ArrowIcon({
  rotate = 'left',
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
        d="M11 18.75C10.9014 18.7504 10.8038 18.7312 10.7128 18.6934C10.6217 18.6557 10.5392 18.6001 10.47 18.53L4.46995 12.53C4.3295 12.3893 4.25061 12.1987 4.25061 12C4.25061 11.8012 4.3295 11.6106 4.46995 11.47L10.47 5.46997C10.6121 5.33749 10.8002 5.26537 10.9945 5.26879C11.1888 5.27222 11.3742 5.35093 11.5116 5.48835C11.649 5.62576 11.7277 5.81114 11.7311 6.00545C11.7346 6.19975 11.6624 6.38779 11.53 6.52997L6.05995 12L11.53 17.47C11.6704 17.6106 11.7493 17.8012 11.7493 18C11.7493 18.1987 11.6704 18.3893 11.53 18.53C11.4607 18.6001 11.3782 18.6557 11.2871 18.6934C11.1961 18.7312 11.0985 18.7504 11 18.75Z"
        fill={color}
      />
      <Path
        d="M19 12.75H5C4.80109 12.75 4.61032 12.671 4.46967 12.5303C4.32902 12.3897 4.25 12.1989 4.25 12C4.25 11.8011 4.32902 11.6103 4.46967 11.4697C4.61032 11.329 4.80109 11.25 5 11.25H19C19.1989 11.25 19.3897 11.329 19.5303 11.4697C19.671 11.6103 19.75 11.8011 19.75 12C19.75 12.1989 19.671 12.3897 19.5303 12.5303C19.3897 12.671 19.1989 12.75 19 12.75Z"
        fill={color}
      />
    </Svg>
  );
}
