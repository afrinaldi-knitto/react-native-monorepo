import React from 'react';
import {ScrollView} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import ScalePanel from './components/scale-panel';
import {useTimbangKain} from './hooks/use-timbang-kain';
import {TIMBANG_KAIN_ACTUAL_WEIGHT_KG} from './scales-actual.config';
import {TIMBANG_KAIN_SCALES} from './scales.config';
import {styles} from './styles';

const TimbangKainScreen = () => {
  const {scales} = useTimbangKain();

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {TIMBANG_KAIN_SCALES.map(config => {
          const snapshot = scales[config.id];
          const isLoading =
            snapshot.isConnecting ||
            (snapshot.isListening &&
              !snapshot.isConnected &&
              !snapshot.connectionError &&
              snapshot.weightGram == null);

          return (
            <ScalePanel
              key={config.id}
              label={config.label ?? config.id}
              weightGram={snapshot.weightGram}
              isLoading={isLoading}
              isConnected={snapshot.isConnected}
              actualWeightKg={TIMBANG_KAIN_ACTUAL_WEIGHT_KG[config.id] ?? 0}
            />
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};

export default TimbangKainScreen;
