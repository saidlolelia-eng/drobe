// Dynamic Expo config. Keeps app.json as the base and adds an optional
// sub-path prefix for static hosting (for example GitHub Pages /drobe).
const baseUrl = (process.env.DROBE_BASE_URL || '').trim();

module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...(config.experiments || {}),
    ...(baseUrl ? { baseUrl } : {}),
  },
});
