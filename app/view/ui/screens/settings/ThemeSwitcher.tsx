import { useEffect, useState } from 'react';
import styles from './ThemeSwitcher.module.css';

const THEMES = [
  { value: 'neutral', label: '1 — Clean neutral' },
  { value: 'editorial', label: '2 — Warm editorial' },
  { value: 'friendly', label: '3 — Soft rounded' },
  { value: 'dashboard', label: '4 — Dense dashboard' },
  { value: 'dark', label: '5 — Dark-first' },
] as const;

const HEADING_FONTS = [
  { value: 'plus-jakarta', label: 'Plus Jakarta Sans' },
  { value: 'baseline', label: 'Baseline — system UI' },
  { value: 'editorial-baseline', label: 'Baseline — Georgia serif' },
  { value: 'inter', label: 'Inter' },
  { value: 'figtree', label: 'Figtree' },
  { value: 'fraunces', label: 'Fraunces' },
  { value: 'newsreader', label: 'Newsreader' },
  { value: 'space-grotesk', label: 'Space Grotesk' },
  { value: 'ibm-plex', label: 'IBM Plex Sans' },
] as const;

type Theme = (typeof THEMES)[number]['value'];
type HeadingFont = (typeof HEADING_FONTS)[number]['value'];

export function ThemeSwitcher() {
  const [theme, setTheme] = useState<Theme>('neutral');
  const [font, setFont] = useState<HeadingFont>('plus-jakarta');

  useEffect(() => {
    document.body.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    document.body.dataset.headingFont = font;
  }, [font]);

  return (
    <div className={styles.switcher}>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="theme-select">
          Style
        </label>
        <select
          className={styles.select}
          id="theme-select"
          value={theme}
          onChange={(event) => setTheme(event.target.value as Theme)}
        >
          {THEMES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="font-select">
          Heading font
        </label>
        <select
          className={styles.select}
          id="font-select"
          value={font}
          onChange={(event) => setFont(event.target.value as HeadingFont)}
        >
          {HEADING_FONTS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
