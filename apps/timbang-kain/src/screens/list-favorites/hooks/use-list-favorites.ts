import { MainStackParamList } from '@/navigations/main-navigation';
import { RouteProp, useRoute } from '@react-navigation/native';

export const useListFavorites = () => {
  const route = useRoute<RouteProp<MainStackParamList, 'ListFavorites'>>();
  const { id } = route.params;

  return {
    state: {
      id,
    },
    func: {
    }
  };
};
