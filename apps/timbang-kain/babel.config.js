const path = require('path');

module.exports = {
  presets: ['module:@react-native/babel-preset', '@babel/preset-typescript'],
  plugins: [
    'babel-plugin-react-compiler',
    [
      'module-resolver',
      {
        extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
        alias: {
          '@': path.resolve(__dirname, 'src'),
          '@knitto/ui': path.resolve(__dirname, '../../packages/ui/src'),
          '@knitto/styles': path.resolve(__dirname, '../../packages/styles/src'),
          '@knitto/utils': path.resolve(__dirname, '../../packages/utils/src'),
        },
      },
    ],
    'react-native-boost/plugin',
  ],
};
