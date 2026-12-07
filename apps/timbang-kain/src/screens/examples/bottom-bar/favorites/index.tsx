import Button from '@knitto/ui/button';
import Spacer from '@knitto/ui/spacer';
import Typography from '@knitto/ui/typography';
import {MainNavigation} from '@/navigations/main-navigation';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {DeviceEventEmitter, View} from 'react-native';
import {styles} from './styles';
import {useCallback} from 'react';

const FavoritesScreen = () => {
  const navigation = useNavigation<MainNavigation>();

  const handleNavigate = () => {
    navigation.navigate('ListFavorites', {id: 'FAV-12345'});
  };

  useFocusEffect(
    useCallback(() => {
      const zebraListener = DeviceEventEmitter.addListener(
        'datawedge_broadcast_intent',
        (zebraCallback: any) => {
          const code = zebraCallback['com.symbol.datawedge.data_string'].trim();
          console.debug('code', code);
        },
      );

      return () => {
        console.debug('remove zebraListener');
        zebraListener.remove();
      };
    }, []),
  );

  return (
    <View style={styles.container}>
      <Typography size="paragraph">Favorites Screen</Typography>
      <Spacer height={16} />
      <Button onPress={handleNavigate}>Go To List Favorites</Button>
    </View>
  );
};

export default FavoritesScreen;
