export const themes = {
  "paper-light": "Paper Light",
  "terminal-dark": "Terminal Dark",
  "tactile-pop": "Tactile Pop",
  "editorial-warm": "Editorial Warm",
  "midnight-indigo": "Midnight Indigo",
} as const;

export type Theme = keyof typeof themes;

export const APP_CONFIG = {
  APP_ID: "96",
  APP_SLUG: "dreamlog",
  APP_NAME: "DreamLog Offline Journal",
  APP_SHORT_NAME: "DreamLog",
  APP_TAGLINE: "Capture morning dreams offline, track recurring symbols and lucidity streaks, and export private backups.",
  CATEGORY: "lifestyle",
  DEFAULT_THEME: "midnight-indigo" as Theme,
};
