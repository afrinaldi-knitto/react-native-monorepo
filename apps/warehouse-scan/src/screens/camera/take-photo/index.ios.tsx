import {useNavigation} from '@react-navigation/native';

import type {MainNavigation} from '@/navigations/main-navigation';

import CameraIosUnsupported from '../components/camera-ios-unsupported';

const TakePhotoScreen = () => {
  const navigation = useNavigation<MainNavigation>();

  return <CameraIosUnsupported onGoBack={() => navigation.goBack()} />;
};

export default TakePhotoScreen;
