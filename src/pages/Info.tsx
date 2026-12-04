import Header from "../components/Header";
import { HINTS } from "../lib/hints";

const YEAR = new Date().getFullYear();

// keep in sync with the shortcuts in Converter.tsx and shared/Menu.tsx
const SHORTCUTS = [
  ["Ctrl+C", "Copy the result (when no text is selected)"],
  ["Ctrl+X", "Clear the input (when no text is selected)"],
  ["Ctrl+Z", "Undo"],
  ["Ctrl+Shift+Z / Ctrl+Y", "Redo"],
  ["Ctrl+O", "Open a .txt file"],
  ["Ctrl+S", "Download the result as .txt"],
  ["Ctrl+J", "Next theme"],
  ["`", "Collapse or expand the sidebar (outside text fields)"],
];

const SMART = [
  ["ketsa, aytsin, otsiz", "кетса, айтсин, отсиз (t + s stays тс)"],
  ["militsiya, protsent, kontsert", "милиция, процент, концерт"],
  ["sirk, konsert, stansiya, aksiya", "цирк, концерт, станция, акция"],
  ["aprel, aprelda, kompyuter", "апрель, апрелда, компьютер"],
  ["obyekt, Vasilyev, mo'jiza", "объект, Васильев, мўъжиза"],
  ["'yaxshi', tog'", "'яхши', тоғ (quotes stay quotes)"],
  ["URLs, emails, @names, XXI", "left as they are"],
];

const keys = (combo: string) =>
  combo.split(" / ").map((k, i) => (
    <span key={k}>
      {i > 0 && " / "}
      <kbd>{k}</kbd>
    </span>
  ));

export default function Info() {
  return (
    <div className="page-container">
      <Header title="Info" />

      <section className="page-section">
        <h2>How it works</h2>
        <p className="page-text">
          Type, paste or drop a .txt file on the left; the converted text appears on the right.{" "}
          <b>Swap</b> switches between Latin → Cyrillic and Cyrillic → Latin and makes the result the new input.
          Words the converter isn't sure about are listed under <b>Check words</b>: one click fixes every
          occurrence and remembers your choice in the Dictionary. Everything stays in this browser.
        </p>
      </section>

      <section className="page-section">
        <h2>What it gets right for you</h2>
        <ul className="page-list">
          {SMART.map(([lat, cyr]) => (
            <li key={lat}>
              <span>{lat}</span>
              <span>{cyr}</span>
            </li>
          ))}
        </ul>
        <p className="page-text page-small">
          Cyrillic → Latin follows the official alphabet: цирк → sirk, милиция → militsiya, объект → obyekt,
          Исҳоқ → Is'hoq. Pick o' or oʻ in Settings. Switch on the new alphabet to get ö ğ ş ç instead
          (Ўзбекистон → Özbekiston, шаҳар → şahar, цирк → sirk); Latin → Cyrillic reads both alphabets.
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
        <p className="page-text page-small">On Mac, use ⌘ instead of Ctrl.</p>
      </section>

      <p className="page-text page-small info-footer">
        © 2019–{YEAR} · <a href="https://jasurlive.uz">jasurlive.uz</a> · Feedback:{" "}
        <a href="https://t.me/jasurlive_bot">@jasurlive_bot</a>
      </p>
    </div>
  );
}
