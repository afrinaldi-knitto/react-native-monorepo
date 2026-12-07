import { useState, useRef, useEffect, useCallback } from 'react';
import { Keyboard } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Config from 'react-native-config';

import { useLoginMutation } from '@/redux/api/login-api';
import {showNativeToast as showToast} from '@knitto/utils/show-native-toast';
import { TOKEN_KEY } from '@/lib/variables/key';
import type { TextInputRef } from '@knitto/ui/text-input/types.d';
import { RootNavigation } from '@/navigations/root-navigation';
import { useScan } from '@/lib/hooks/use-scan';
import { storage } from '@/lib/storage/async-storage';
import {
  recordDomainFailure,
  setCrashlyticsUser,
} from '@/lib/utils/crash-reporting';

export const useLogin = () => {
  const usernameInputRef = useRef<TextInputRef>(null);
  const passwordInputRef = useRef<TextInputRef>(null);

  const navigation = useNavigation<RootNavigation>();
  const { scanResult, scanTrigger } = useScan()
  const [login] = useLoginMutation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const navigateToMain = useCallback(() => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Main' }],
    });
  }, [navigation]);

  const handleLogin = async () => {
    Keyboard.dismiss();
    if (username === '' || password === '') {
      showToast("username & password can't empty");
      return;
    }

    setIsLoading(true);
    try {
      // await login({ username: username, password: password }).unwrap();
      await storage.setItem(TOKEN_KEY, 'dummy_token');
      setCrashlyticsUser(username);
      navigateToMain();
    } catch (err) {
      recordDomainFailure('login', err);
      showToast(`URL : ${Config.BASE_API_URL} Fail : ${JSON.stringify(err)}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const saveToken = async () => {
      await storage.setItem(TOKEN_KEY, 'dummy_token');
      navigateToMain();
    }

    if (scanResult) {
      saveToken();
    }
  }, [scanResult, scanTrigger, navigateToMain])

  useFocusEffect(useCallback(() => {
    const timeout = setTimeout(() => usernameInputRef.current?.focus(), 100);
    return () => clearTimeout(timeout);
  }, []))

  return {
    state: {
      username,
      password,
      isLoading,
      usernameInputRef,
      passwordInputRef,
    },
    func: {
      setUsername,
      setPassword,
      handleLogin,
    }
  };
};
