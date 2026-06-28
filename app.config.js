export default ({ config }) => ({
  ...config,
  web: {
    ...config.web,
    output: process.env.NODE_ENV === 'production' ? 'static' : 'single',
  },
  extra: {
    ns: 2015,
    router: {},
  },
  plugins: [
    'expo-router',
    'expo-audio',
    'expo-secure-store',
  ],
});
