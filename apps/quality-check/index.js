import './gesture-handler';
import './src/lib/utils/crash-reporting/init';
import {AppRegistry, Platform} from 'react-native';
import {
  getMessaging,
  setBackgroundMessageHandler,
} from '@react-native-firebase/messaging';
import App from './src/App';
import {name as appName} from './app.json';
import DataWedgeIntents from 'react-native-datawedge-intents';
import DeviceInfo from 'react-native-device-info';
import {
  handleBackgroundRemoteMessage,
  registerNotifeeBackgroundOpenHandler,
} from './src/lib/utils/push-notification';

setBackgroundMessageHandler(getMessaging(), handleBackgroundRemoteMessage);
registerNotifeeBackgroundOpenHandler();

if (Platform.OS === 'android') {
  DataWedgeIntents.sendBroadcastWithExtras({
  action: 'com.symbol.datawedge.api.ACTION',
  extras: {
    'com.symbol.datawedge.api.SET_CONFIG': {
      PROFILE_NAME: 'KATProfile',
      CONFIG_MODE: 'CREATE_IF_NOT_EXIST',
      APP_LIST: [
        {
          PACKAGE_NAME: DeviceInfo.getBundleId(),
          ACTIVITY_LIST: ['*'],
        },
      ],
      PLUGIN_CONFIG: {
        PLUGIN_NAME: 'KEYSTROKE',
        RESET_CONFIG: 'true',
        PARAM_LIST: {
          keystroke_output_enabled: 'false',
        },
      },
    },
  },
});

DataWedgeIntents.sendBroadcastWithExtras({
  action: 'com.symbol.datawedge.api.ACTION',
  extras: {
    'com.symbol.datawedge.api.SET_CONFIG': {
      PROFILE_NAME: 'KATProfile',
      CONFIG_MODE: 'CREATE_IF_NOT_EXIST',
      APP_LIST: [
        {
          PACKAGE_NAME: DeviceInfo.getBundleId(),
          ACTIVITY_LIST: ['*'],
        },
      ],
      PLUGIN_CONFIG: {
        PLUGIN_NAME: 'INTENT',
        RESET_CONFIG: 'true',
        PARAM_LIST: {
          intent_output_enabled: 'true',
          intent_action: 'com.zebra.dwintents.ACTION',
          intent_delivery: '2',
        },
      },
    },
  },
});

  DataWedgeIntents.registerBroadcastReceiver({
    filterActions: [
      'com.zebra.dwintents.ACTION',
      'com.symbol.datawedge.api.RESULT_ACTION',
    ],
    filterCategories: ['android.intent.category.DEFAULT'],
  });
}

AppRegistry.registerComponent(appName, () => App);
