import React from 'react';
import {Provider} from 'react-redux';
import {store} from './redux/store';
import ErrorBoundary from 'react-native-error-boundary';
import {StatusBar, StyleSheet, Text, View} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import RootNavigator from './navigations/root-navigation';
import '@knitto/utils/dayjs-setup';
import {useAppSelector} from '@/lib/hooks/app-hook';
import {selectIsLoading} from '@/redux/slice/loading-slice';
import Loading from '@knitto/ui/loading';
import {ToastProvider} from '@knitto/ui/toast';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import SimpleModal from './components/simple-modal';
import {usePushNotifications} from '@/lib/hooks/use-push-notifications';
import {colors} from '@knitto/styles';
import {recordNonFatal} from '@/lib/utils/crash-reporting';
import Config from 'react-native-config';
import DeviceInfo from 'react-native-device-info';
import {KnittoUpdater} from '@knittotextile/ota-update';

const CustomFallback = (_props: {error: Error; resetError: Function}) => (
  <View
    style={{
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'column',
    }}>
    <Text>Something happened!</Text>
  </View>
);

const handleBoundaryError = (error: Error) => {
  recordNonFatal(error, {source: 'error_boundary'});
};

const AppContent = () => {
  const isLoading = useAppSelector(selectIsLoading);
  usePushNotifications();

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ToastProvider>
          <SafeAreaView style={styles.root}>
            <StatusBar />
            <RootNavigator />
            {isLoading && <Loading />}
            <SimpleModal />
          </SafeAreaView>
        </ToastProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

const App = () => {
  return (
    <Provider store={store}>
      <ErrorBoundary
        FallbackComponent={CustomFallback}
        onError={handleBoundaryError}>
        <AppContent />
      </ErrorBoundary>
    </Provider>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors['navy-100'],
  },
});

export default KnittoUpdater.wrap({
  serverUrl: Config.OTA_SERVER_URL ?? '',
  appId: Config.OTA_APP_ID ?? '',
  binaryVersion: DeviceInfo.getVersion(),
  channel: Config.OTA_CHANNEL ?? '',
  reloadOnApply: true,
  strictGuard: true,
  recheckOnForeground: true,
  foregroundRecheckCooldownMs: 60_000,
  fallbackComponent: ({progress, status}) => (
    <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
      <Text>
        {status === 'downloading' || status === 'applying'
          ? 'Updating...'
          : 'Checking for Update...'}
      </Text>
      {progress > 0 ? <Text>{Math.round(progress * 100)}%</Text> : null}
    </View>
  ),
  onCheckVersion: result => {
    console.log(
      'OTA check:',
      result.status,
      result.isOutdated,
      result.reason ?? null,
    );
  },
  onUpdateSuccess: info => {
    console.log('OTA updated to:', info.bundleVersion);
  },
  onError: error => {
    console.warn('OTA error:', error.message);
  },
})(App);
