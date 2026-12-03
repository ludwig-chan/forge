import type { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => {
  const environment = process.env.EXPO_PUBLIC_APP_ENV ?? 'development';
  if (!['development', 'trial', 'production'].includes(environment)) throw new Error('Invalid EXPO_PUBLIC_APP_ENV');
  const development = environment === 'development';
  const suffix = development ? '.dev' : environment === 'trial' ? '.trial' : '';
  const projectId = process.env.EAS_PROJECT_ID;
  return {
    ...config,
    name: development ? 'Forge Hello Dev' : environment === 'trial' ? 'Forge Hello Trial' : 'Forge Hello', slug: 'forge-hello',
    scheme: `forge-hello${suffix.replace('.', '-')}`,
    ios: { ...config.ios, bundleIdentifier: `com.forge.hello${suffix}`,
      infoPlist: development ? { NSAppTransportSecurity: { NSAllowsLocalNetworking: true } } : {} },
    android: { ...config.android, package: `com.forge.hello${suffix}` },
    extra: { ...config.extra, ...(projectId ? { eas: { projectId } } : {}) },
    plugins: development ? [...(config.plugins ?? []), ['./plugins/with-dev-network.cjs']] : (config.plugins ?? []),
  };
};
