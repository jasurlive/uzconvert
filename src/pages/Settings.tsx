import { Link } from "react-router";
import { FiInfo, FiMaximize, FiMinimize } from "react-icons/fi";
import Header from "../components/Header";
import { useTheme } from "../hooks/LOCAL/useTheme";
import { useFullscreen } from "../hooks/LOCAL/useFullscreen";
import { useSettings } from "../hooks/LOCAL/useSettings";
import { THEME_LABELS } from "../lib/themes";
import { THEME_ICONS } from "../shared/ThemeIcons";

export default function Settings() {
  const { theme, setTheme, themes } = useTheme();
  const { fullscreen, toggleFullscreen, supported } = useFullscreen();
  const { settings, update } = useSettings();

  return (
    <div className="page-container">
      <Header title="Settings" />

      <h2 className="page-subtitle">Conversion</h2>
      <p className="page-text page-small">Apostrophe in Cyrillic → Latin</p>
      <div className="theme-picker" role="radiogroup" aria-label="Apostrophe">
        {(
          [
            ["ascii", "o' g' ma'no"],
            ["unicode", "oʻ gʻ maʼno (official)"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={settings.apostrophe === value}
            className={`page-button theme-option ${settings.apostrophe === value ? "is-active" : ""}`}
            onClick={() => update({ apostrophe: value })}
          >
            {label}
          </button>
        ))}
      </div>

      <label className="settings-check">
        <input
          type="checkbox"
          checked={settings.keepForeign}
          onChange={(e) => update({ keepForeign: e.target.checked })}
        />
        Keep English-looking words in Latin (Facebook, iPhone, Windows)
      </label>

      <h2 className="page-subtitle">Theme</h2>
      <div className="theme-picker" role="radiogroup" aria-label="Theme">
        {themes.map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={t === theme}
            className={`page-button theme-option ${t === theme ? "is-active" : ""}`}
            onClick={() => setTheme(t)}
          >
            {THEME_ICONS[t]}
            {THEME_LABELS[t]}
          </button>
        ))}
      </div>
      <p className="page-text page-small">Tip: Ctrl+J cycles through themes.</p>

      <h2 className="page-subtitle">Display</h2>
      {supported ? (
        <button
          type="button"
          aria-pressed={fullscreen}
          className={`page-button theme-option ${fullscreen ? "is-active" : ""}`}
          onClick={toggleFullscreen}
        >
          {fullscreen ? <FiMinimize /> : <FiMaximize />}
          {fullscreen ? "Exit fullscreen" : "Fullscreen"}
        </button>
      ) : (
        <p className="page-text">Fullscreen isn't supported in this browser.</p>
      )}

      <h2 className="page-subtitle">About</h2>
      <Link to="/info" className="page-button theme-option">
        <FiInfo />
        Shortcuts, tips & feedback
      </Link>
    </div>
  );
}
