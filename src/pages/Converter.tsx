import { useRef, useState, type DragEvent } from "react";
import {
  FiCheck,
  FiCopy,
  FiCornerUpLeft,
  FiCornerUpRight,
  FiDownload,
  FiRepeat,
  FiTrash2,
  FiUpload,
} from "react-icons/fi";
import "../css/converter.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Review from "../components/Review";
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
  return `${words.toLocaleString()} words · ${text.length.toLocaleString()} chars`;
};

function download(text: string, direction: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = direction === "lat2cyr" ? "kirill.txt" : "lotin.txt";
  a.click();
  URL.revokeObjectURL(url);
}

export default function Converter() {
  const c = useConverter();
  const { copy, copied } = useCopy();
  const [inputLabel, outputLabel] = LABELS[c.direction];
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const openFile = async (file?: File) => {
    if (file) c.setText(await file.text());
  };

  const onDrop = (e: DragEvent) => {
    const file = e.dataTransfer.files[0];
    setDragging(false);
    if (!file) return; // plain text drag: let the textarea handle it
    e.preventDefault();
    openFile(file);
  };

  useShortcuts(
    {
      "ctrl+z": c.undo,
      "ctrl+shift+z": c.redo,
      "ctrl+y": c.redo,
      "ctrl+c": (e) => (hasSelection(e) ? false : void copy(c.result)),
      "ctrl+x": (e) => (hasSelection(e) ? false : c.clear()),
      "ctrl+s": () => {
        if (c.result) download(c.result, c.direction);
      },
      "ctrl+o": () => fileInput.current?.click(),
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
        {c.direction === "cyr2lat" && (
          <button
            type="button"
            role="switch"
            aria-checked={c.alphabet === "new"}
            className={`page-button conv-alphabet ${c.alphabet === "new" ? "is-active" : ""}`}
            onClick={c.toggleAlphabet}
            title="Latin side: new alphabet (ö ğ ş ç) or 1995 alphabet (oʻ gʻ sh ch)"
          >
            {c.alphabet === "new" ? "Öğ Şç" : "Oʻgʻ Shch"}
            <span className="conv-hide-sm">{c.alphabet === "new" ? "New alphabet" : "1995 alphabet"}</span>
          </button>
        )}
        <button
          type="button"
          className="page-button page-button-icon conv-swap"
          onClick={c.swap}
          title="Swap direction"
        >
          <FiRepeat /> <span className="conv-hide-sm">Swap</span>
        </button>
      </Header>

      <main className="conv-grid">
        <section
          className={`conv-pane ${dragging ? "conv-dragging" : ""}`}
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes("Files")) {
              e.preventDefault();
              setDragging(true);
            }
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <div className="conv-bar">
            <h2 className="conv-label">{inputLabel}</h2>
            <div className="conv-tools">
              <button
                type="button"
                className="page-button page-button-icon"
                onClick={() => fileInput.current?.click()}
                title="Open a .txt file (Ctrl+O), or drop it here"
              >
                <FiUpload />
              </button>
              <input
                ref={fileInput}
                type="file"
                accept=".txt,.md,.csv,.srt,text/*"
                hidden
                onChange={(e) => {
                  openFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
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
                ? "Matnni shu yerga yozing yoki .txt faylni tashlang…"
                : "Матнни шу ерга ёзинг ёки .txt файлни ташланг…"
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
                className="page-button page-button-icon"
                onClick={() => download(c.result, c.direction)}
                disabled={!c.result}
                title="Download .txt (Ctrl+S)"
              >
                <FiDownload />
              </button>
              <button
                type="button"
                className={`page-button page-button-icon ${copied ? "is-active" : ""}`}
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
            className={`conv-text conv-output ${c.pending ? "conv-pending" : ""}`}
            value={c.result}
            readOnly
            spellCheck={false}
            aria-label={outputLabel}
            aria-busy={c.pending}
            onFocus={(e) => e.target.select()}
          />
          <p className="conv-count">{count(c.result)}</p>
        </section>
      </main>

      <Review items={c.review} />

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
