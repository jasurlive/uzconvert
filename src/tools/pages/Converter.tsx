import {
  FiCheck,
  FiCopy,
  FiCornerUpLeft,
  FiCornerUpRight,
  FiRepeat,
  FiTrash2,
} from "react-icons/fi";
import "../css/converter.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useConverter } from "../hooks/LOCAL/useConverter";
import { useCopy } from "../hooks/LOCAL/useCopy";
import { useShortcuts } from "../hooks/LOCAL/useShortcuts";
import { HINTS } from "../lib/hints";

const LABELS = {
  lat2cyr: ["Lotincha | Latin", "Kirillcha | Cyrillic"],
  cyr2lat: ["Kirillcha | Cyrillic", "Lotincha | Latin"],
};

// true when the user has text selected in a field: leave copy / cut to the browser
const hasSelection = (e: KeyboardEvent) => {
  const el = e.target as HTMLTextAreaElement;
  return (
    ["INPUT", "TEXTAREA"].includes(el.tagName) &&
    el.selectionStart !== el.selectionEnd
  );
};

const count = (text: string) => {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return `${words} words · ${text.length} chars`;
};

export default function Converter() {
  const c = useConverter();
  const { copy, copied } = useCopy();
  const [inputLabel, outputLabel] = LABELS[c.direction];

  useShortcuts(
    {
      "ctrl+z": c.undo,
      "ctrl+shift+z": c.redo,
      "ctrl+y": c.redo,
      "ctrl+c": (e) => (hasSelection(e) ? false : void copy(c.result)),
      "ctrl+x": (e) => (hasSelection(e) ? false : c.clear()),
    },
    { inInputs: true },
  );

  return (
    <div className="page-container conv-container">
      <Header
        title="UzConvert"
        subtitle={
          c.direction === "lat2cyr"
            ? "Latin → Uzbek Cyrillic"
            : "Uzbek Cyrillic → Latin"
        }
      >
        <button
          type="button"
          className="page-button page-button-icon"
          onClick={c.swap}
          title="Swap direction"
        >
          <FiRepeat /> <span className="conv-hide-sm">Swap</span>
        </button>
      </Header>

      <main className="page-section conv-grid">
        <section className="conv-pane">
          <div className="conv-bar">
            <h2 className="conv-label">{inputLabel}</h2>
            <div className="conv-tools">
              <button
                type="button"
                className="page-button page-button-icon"
                onClick={c.undo}
                disabled={!c.canUndo}
                title="Undo (Ctrl+Z)"
              >
                <FiCornerUpLeft />
              </button>
              <button
                type="button"
                className="page-button page-button-icon"
                onClick={c.redo}
                disabled={!c.canRedo}
                title="Redo (Ctrl+Shift+Z)"
              >
                <FiCornerUpRight />
              </button>
              <button
                type="button"
                className="page-button page-button-icon"
                onClick={c.clear}
                disabled={!c.text}
                title="Clear (Ctrl+X)"
              >
                <FiTrash2 />
              </button>
            </div>
          </div>
          <textarea
            className="conv-text"
            value={c.text}
            onChange={(e) => c.setText(e.target.value)}
            placeholder={
              c.direction === "lat2cyr"
                ? "Matnni shu yerga yozing…"
                : "Матнни шу ерга ёзинг…"
            }
            spellCheck={false}
            aria-label={inputLabel}
            autoFocus
          />
          <p className="conv-count">{count(c.text)}</p>
        </section>

        <section className="conv-pane">
          <div className="conv-bar">
            <h2 className="conv-label">{outputLabel}</h2>
            <div className="conv-tools">
              <button
                type="button"
                className={`page-button page-button-icon ${copied ? "conv-copied" : ""}`}
                onClick={() => copy(c.result)}
                disabled={!c.result}
                title="Copy (Ctrl+C)"
              >
                {copied ? <FiCheck /> : <FiCopy />}
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>
          <textarea
            className="conv-text conv-output"
            value={c.result}
            readOnly
            spellCheck={false}
            aria-label={outputLabel}
            onFocus={(e) => e.target.select()}
          />
          <p className="conv-count">{count(c.result)}</p>
        </section>
      </main>

      {c.direction === "lat2cyr" && (
        <ul className="conv-hints" aria-label="Typing hints">
          {HINTS.map(([lat, cyr]) => (
            <li key={lat}>
              <kbd>{lat}</kbd> → {cyr}
            </li>
          ))}
        </ul>
      )}

      <Footer />
    </div>
  );
}
