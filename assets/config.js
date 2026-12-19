/* Hami Al-Ghars — public front-end configuration.
   NEVER put API keys here: this file is public on GitHub Pages.
   assistantEndpoint: URL of the deployed backend (see backend/README.md), e.g.
   "https://hami-assistant.<your-account>.workers.dev/chat". Leave empty to show offline help only. */
window.HAMI_CONFIG = Object.assign({ assistantEndpoint: "" }, window.HAMI_CONFIG || {});
