const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

// A config do Expo já trata o monorepo: não defina watchFolders nem nodeModulesPaths.
module.exports = withNativeWind(getDefaultConfig(__dirname), { input: './global.css' });
