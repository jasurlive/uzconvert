import { useId, type ReactNode } from "react";
import { Link } from "react-router";
import { FiCheck, FiChevronRight, FiGlobe, FiInfo, FiMaximize, FiMinimize } from "react-icons/fi";
import Header from "../components/Header";
import { useTheme } from "../hooks/LOCAL/useTheme";
import { useFullscreen } from "../hooks/LOCAL/useFullscreen";
import { useSettings, type Settings as SettingsT } from "../hooks/LOCAL/useSettings";
import { isDarkTheme, THEME_LABELS, type Theme } from "../lib/themes";
import { THEME_ICONS } from "../shared/ThemeIcons";
import "../css/settings.css";

const YEAR = new Date().getFullYear();

// keep in sync with the shortcuts in Converter.tsx and shared/Menu.tsx (full list on the Info page)
const SHORTCUTS: { keys: string[]; action: string }[] = [
  { keys: ["Ctrl", "J"], action: "Next theme" },
  { keys: ["`"], action: "Collapse or expand the sidebar" },
  { keys: ["Ctrl", "O"], action: "Open a .txt file" },
  { keys: ["Ctrl", "S"], action: "Download the result as .txt" },
];

// section = title with a divider line, then its content
function Section({ title, className = "", children }: { title: string; className?: string; children: ReactNode }) {
  const id = useId();
  return (
    <section className={`settings-section ${className}`} aria-labelledby={id}>
      <h2 id={id} className="settings-section-title">{title}</h2>
      {children}
    </section>
  );
}

// a row with a two-way segmented choice on the right
function Choice<K extends "alphabet" | "apostrophe">({
  label,
  hint,
  value,
  options,
  onPick,
}: {
  label: string;
  hint: string;
  value: SettingsT[K];
  options: readonly (readonly [SettingsT[K], string, string])[]; // value, short label, title
  onPick: (v: SettingsT[K]) => void;
}) {
  return (
    <li className="settings-choice">
      <span className="settings-choice-text">
        {label}
        <small>{hint}</small>
      </span>
      <span role="radiogroup" aria-label={label} className="segmented">
        {options.map(([v, short, title]) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={v === value}
            title={title}
            className="segmented-option"
            onClick={() => onPick(v)}
          >
            {short}
          </button>
        ))}
      </span>
    </li>
  );
}

// a tile that renders in its own palette (data-theme scopes the CSS variables)
function ThemeTile({ t, label, active, onPick }: { t: Theme; label: string; active: boolean; onPick: () => void }) {
  return (
    <button type="button" role="radio" aria-checked={active} aria-label={label} className="theme-tile" onClick={onPick}>
      <span className="theme-preview" data-theme={t} aria-hidden="true">
        <span className="theme-preview-side" />
        <span className="theme-preview-body">
          <span className="theme-preview-line is-strong" />
          <span className="theme-preview-line" />
          <span className="theme-preview-chip" />
        </span>
      </span>
      <span className="theme-tile-label">
        {THEME_ICONS[t]}
        {label}
        {active && <FiCheck className="theme-tile-check" />}
      </span>
    </button>
  );
}

export default function Settings() {
  const { theme, setTheme, themes } = useTheme();
  const { fullscreen, toggleFullscreen, supported } = useFullscreen();
  const { settings, update } = useSettings();

  const groups = [
    { label: "Light", list: themes.filter((th) => !isDarkTheme(th)) },
    { label: "Dark", list: themes.filter(isDarkTheme) },
  ].filter((g) => g.list.length > 0);

  return (
    <div className="page-container settings">
      <Header title="Settings" />

      <Section title="Conversion">
        <div className="settings-stack">
          <ul className="settings-card settings-rows">
            <Choice<"alphabet">
              label="Latin alphabet"
              hint="Cyrillic → Latin output"
              value={settings.alphabet}
              options={[
                ["old", "Oʻzbek", "1995 alphabet: Oʻzbek, shahar, choy"],
                ["new", "Özbek", "New alphabet: Özbek, şahar, çoy"],
              ]}
              onPick={(alphabet) => update({ alphabet })}
            />
            <Choice<"apostrophe">
              label="Apostrophe"
              hint="Cyrillic → Latin output"
              value={settings.apostrophe}
              options={[
                ["ascii", "o' g'", "Plain apostrophe: o' g' ma'no"],
                ["unicode", "oʻ gʻ", "Official: oʻ gʻ maʼno"],
              ]}
              onPick={(apostrophe) => update({ apostrophe })}
            />
          </ul>

          <button
            type="button"
            role="switch"
            aria-checked={settings.keepForeign}
            className="settings-card settings-switch"
            onClick={() => update({ keepForeign: !settings.keepForeign })}
          >
            <span className="settings-switch-icon">
              <FiGlobe />
            </span>
            <span className="settings-switch-text">
              Keep English words in Latin
              <small>Facebook, iPhone, Windows stay as they are</small>
            </span>
            <span className="settings-knob" />
          </button>
        </div>
      </Section>

      <Section title="Display">
        {supported ? (
          <button
            type="button"
            role="switch"
            aria-checked={fullscreen}
            className="settings-card settings-switch"
            onClick={toggleFullscreen}
          >
            <span className="settings-switch-icon">{fullscreen ? <FiMinimize /> : <FiMaximize />}</span>
            <span className="settings-switch-text">
              Fullscreen
              <small>Hide the browser bars; Esc exits</small>
            </span>
            <span className="settings-knob" />
          </button>
        ) : (
          <p className="settings-card page-text">Fullscreen isn't supported in this browser.</p>
        )}
      </Section>

      <Section title="Theme">
        <div role="radiogroup" aria-label="Theme" className="settings-card theme-groups">
          {groups.map((g) => (
            <div key={g.label}>
              <span className="settings-label">{g.label}</span>
              <div className="theme-grid">
                {g.list.map((th) => (
                  <ThemeTile
                    key={th}
                    t={th}
                    label={THEME_LABELS[th]}
                    active={th === theme}
                    onPick={() => setTheme(th)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Shortcuts" className="settings-shortcuts">
        <ul className="settings-card settings-rows">
          {SHORTCUTS.map((s) => (
            <li key={s.action}>
              <span>{s.action}</span>
              <span className="shortcut-keys">
                {s.keys.map((k) => (
                  <kbd key={k}>{k}</kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
        <p className="settings-note">On Mac, use ⌘ instead of Ctrl. The full list is on the Info page.</p>
      </Section>

      <Section title="About">
        <Link to="/info" className="settings-card settings-switch settings-link">
          <span className="settings-switch-icon">
            <FiInfo />
          </span>
          <span className="settings-switch-text">
            How it works
            <small>Typing hints, all shortcuts, tips</small>
          </span>
          <FiChevronRight className="settings-chevron" />
        </Link>
      </Section>

      <footer className="settings-footer">
        © 2019–{YEAR} · <a href="https://jasurlive.uz">jasurlive.uz</a> · Feedback:{" "}
        <a href="https://t.me/jasurlive_bot">@jasurlive_bot</a>
      </footer>
    </div>
  );
}
