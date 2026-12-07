import React from 'react';
import {Image, View} from 'react-native';
import DeviceInfo from 'react-native-device-info';
import Config from 'react-native-config';

import LOGO from '@/assets/logo/logo.svg';
import Typography from '@knitto/ui/typography';
import Button from '@knitto/ui/button';
import TextInput from '@knitto/ui/text-input';
import {TEXT_LOGIN} from '@/lib/variables/label';
import {styles} from './styles';
import {useLogin} from './hooks/use-login';

const LoginScreen = () => {
  const {state, func} = useLogin();

  const currentVersion = DeviceInfo.getVersion();

  return (
    <View style={styles.container}>
      <Image
        style={styles.bgImage}
        source={require('../../assets/dummy/bg.jpg')}
      />

      <LOGO width={100} height={100} style={{marginBottom: 20}} />

      <TextInput
        ref={state.usernameInputRef}
        placeholder="Username"
        value={state.username}
        onChangeText={text => func.setUsername(text)}
        RightIcon={
          <Image
            style={styles.textInputIcon}
            source={require('../../assets/icon/email.png')}
          />
        }
        returnKeyType="next"
        onSubmitEditing={() => state.passwordInputRef.current?.focus()}
        size="medium"
        rounded="full"
        style={styles.textInput}
      />

      <TextInput
        ref={state.passwordInputRef}
        placeholder="Password"
        value={state.password}
        onChangeText={text => func.setPassword(text)}
        RightIcon={
          <Image
            style={{width: 30, height: 30}}
            source={require('../../assets/icon/key.png')}
          />
        }
        returnKeyType="done"
        onSubmitEditing={func.handleLogin}
        size="medium"
        rounded="full"
        secureTextEntry
        style={styles.textInput}
      />

      <Button
        loading={state.isLoading}
        styleButton={{width: 300, marginBottom: 10}}
        onPress={func.handleLogin}
        rounded="full">
        {TEXT_LOGIN}
      </Button>

      <Typography size="paragraph">
        Version : {currentVersion} - {Config.ENV} Quality Check Update V2.0.1
      </Typography>
    </View>
  );
};

export default LoginScreen;
