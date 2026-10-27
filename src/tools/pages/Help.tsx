import Header from "../components/Header";
import { HINTS } from "../lib/hints";

const SHORTCUTS = [
  ["Ctrl+C", "Copy the result (when no text is selected)"],
  ["Ctrl+X", "Clear the input (when no text is selected)"],
  ["Ctrl+Z", "Undo"],
  ["Ctrl+Shift+Z / Ctrl+Y", "Redo"],
  ["Ctrl+J", "Toggle dark theme"],
];

const keys = (combo: string) =>
  combo.split(" / ").map((k, i) => (
    <span key={k}>
      {i > 0 && " / "}
      <kbd>{k}</kbd>
    </span>
  ));

export default function Help() {
  return (
    <div className="page-container">
      <Header title="Help" />

      <section className="page-section">
        <h2>How it works</h2>
        <p className="page-text">
          Type or paste text on the left, the converted text appears on the
          right. Use <b>Swap</b> to switch between Latin → Cyrillic and Cyrillic
          → Latin; the result becomes the new input. Your text stays in this
          browser only.
        </p>
      </section>

      <section className="page-section">
        <h2>Typing hints (Latin → Cyrillic)</h2>
        <ul className="page-list">
          {HINTS.map(([lat, cyr]) => (
            <li key={lat}>
              <span>{keys(lat)}</span>
              <span>{cyr}</span>
            </li>
          ))}
          <li>
            <span>
              <kbd>e</kbd> at the start of a word / after a vowel
            </span>
            <span>э</span>
          </li>
          <li>
            <span>
              <kbd>o'</kbd> <kbd>g'</kbd> (also ʻ ’ `)
            </span>
            <span>ў ғ</span>
          </li>
        </ul>
      </section>

      <section className="page-section">
        <h2>Keyboard shortcuts</h2>
        <ul className="page-list">
          {SHORTCUTS.map(([combo, action]) => (
            <li key={combo}>
              <span>{action}</span>
              <span>{keys(combo)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
