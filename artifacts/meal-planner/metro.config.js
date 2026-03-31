const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

config.resolver.blockList = [
  /\.cache\/openid-client\/.*/,
  /openid-client_tmp.*/,
  /expo-notifications_tmp.*/,
];

module.exports = config;
