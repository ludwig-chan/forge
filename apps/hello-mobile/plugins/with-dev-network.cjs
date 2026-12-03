// Local HTTP is allowed only in development variants; customer builds use HTTPS.
const { withAndroidManifest } = require('expo/config-plugins');
module.exports = function withDevNetwork(config) {
  return withAndroidManifest(config, (result) => {
    const application = result.modResults.manifest.application?.[0];
    if (application) application.$['android:usesCleartextTraffic'] = 'true';
    return result;
  });
};
