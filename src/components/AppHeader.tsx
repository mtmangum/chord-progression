import { themeOptions } from '../config/themes';
import { useTheme } from '../hooks/useTheme';

export function AppHeader() {
  const theme = useTheme();

  return (
    <header className="masthead">
      <a className="brand-lockup" href="./" aria-label="Chord Atlas home">
        <span className="brand-icon" aria-hidden="true">
          ♮
        </span>
        <div className="brand-copy">
          <span className="brand">chord atlas</span>
          <h1>Guitar chord reference</h1>
        </div>
      </a>
      <div className="header-settings">
        <div className="theme-setting" role="group" aria-label="Color theme">
          {themeOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              className="theme-swatch"
              aria-label={option.label}
              aria-pressed={theme.preference === option.value}
              onClick={() => theme.changeTheme(option.value)}
              style={{
                background: `linear-gradient(135deg, ${option.surface} 60%, ${option.accent} 60%)`,
                color: option.ink,
              }}
            >
              <span className="theme-check" aria-hidden="true">
                {theme.preference === option.value ? '✓' : ''}
              </span>
              <span className="theme-label" aria-hidden="true">
                {option.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
