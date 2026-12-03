import MsIcon from './MsIcon';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className={`inline-flex h-9 w-9 items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant transition-colors duration-state-change hover:bg-light-surface-container-low dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container-high ${className}`}
    >
      <MsIcon name={isDark ? 'light_mode' : 'dark_mode'} />
    </button>
  );
}
