import React from 'react';
import Typography from '@knitto/ui/typography';
import {View} from 'react-native';
import {styles} from './styles';
import {useListFavorites} from './hooks/use-list-favorites';
import Spacer from '@knitto/ui/spacer';

const ListFavoritesScreen = () => {
  const {state} = useListFavorites();

  return (
    <View style={styles.container}>
      <Typography size="paragraph">List Favorites Screen</Typography>
      <Spacer height={8} />
      <Typography size="description">Received Data : {state.id}</Typography>
    </View>
  );
};

export default ListFavoritesScreen;
