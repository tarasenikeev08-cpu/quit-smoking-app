module.exports = {
  root: true,
  extends: '@react-native',
  ignorePatterns: ['dist-web/', 'coverage/'],
  rules: {
    // Sizes come from useMetrics() at render time, so inline styles are the
    // pattern here, not an oversight.
    'react-native/no-inline-styles': 'off',
  },
  overrides: [{files: ['jest/**'], env: {jest: true}}],
};
