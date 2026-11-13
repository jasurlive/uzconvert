import { useState, type FormEvent } from "react";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import Header from "../components/Header";
import { normalizeKey, useDictionary } from "../hooks/LOCAL/useSettings";
import { latinToCyrillic } from "../lib/transliterate";
import { LEXICON } from "../lib/lexicon";
import { WORDS } from "../lib/words";

const BUILT_IN = WORDS.split(/\s+/).filter(Boolean).length + Object.keys(LEXICON).length;

export default function Dictionary() {
  const { words, add, remove } = useDictionary();
  const [latin, setLatin] = useState("");
  const [cyrillic, setCyrillic] = useState("");
  const [filter, setFilter] = useState("");

  const entries = Object.entries(words)
    .filter(([lat, cyr]) => !filter || lat.includes(normalizeKey(filter)) || cyr.includes(filter.toLowerCase()))
    .sort(([a], [b]) => a.localeCompare(b));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    add(latin, cyrillic || latinToCyrillic(latin));
    setLatin("");
    setCyrillic("");
  };

  return (
    <div className="page-container">
      <Header
        title="Dictionary"
        subtitle="Your own spellings. They win over the rules, in both directions."
      />

      <section className="page-section">
        <form className="dict-form" onSubmit={submit}>
          <input
            className="ui-input"
            value={latin}
            onChange={(e) => setLatin(e.target.value)}
            placeholder="Latin, e.g. spetsnaz"
            aria-label="Latin"
            required
          />
          <input
            className="ui-input"
            value={cyrillic}
            onChange={(e) => setCyrillic(e.target.value)}
            placeholder={latin ? latinToCyrillic(latin) : "Cyrillic, e.g. спецназ"}
            aria-label="Cyrillic"
          />
          <button type="submit" className="page-button page-button-icon is-active">
            <FiPlus /> Add
          </button>
        </form>
        <p className="page-text page-small">
          A word also covers its suffixes: <b>spetsnaz</b> fixes <b>spetsnazlar</b>, <b>spetsnazga</b>…
          Words you pick under “Check words” on the converter land here too.
        </p>
      </section>

      <section className="page-section">
        <h2>
          Your words <span className="ui-badge">{Object.keys(words).length}</span>
        </h2>
        {Object.keys(words).length > 8 && (
          <input
            className="ui-input"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search…"
            aria-label="Search your words"
          />
        )}
        {entries.length ? (
          <ul className="page-list">
            {entries.map(([lat, cyr]) => (
              <li key={lat}>
                <span>{lat}</span>
                <span className="dict-row-end">
                  {cyr}
                  <button
                    type="button"
                    className="page-button page-button-icon"
                    onClick={() => remove(lat)}
                    title={`Remove ${lat}`}
                    aria-label={`Remove ${lat}`}
                  >
                    <FiTrash2 />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="page-text">
            {filter ? "Nothing matches." : "No words yet."}
          </p>
        )}
      </section>

      <section className="page-section">
        <h2>
          Built in <span className="ui-badge">{BUILT_IN.toLocaleString()}</span>
        </h2>
        <p className="page-text page-small">
          Common loanwords and names, with the ц, ь, ъ and й the Latin spelling hides: <b>sirk</b> → цирк, <b>konsert</b> → концерт,{" "}
          <b>aprel</b> → апрель, <b>kompyuter</b> → компьютер, <b>obyekt</b> → объект, <b>vaksina</b> → вакцина, <b>rayon</b> → район, <b>Sibir</b> → Сибирь…
          plus rules for <b>-tsiya</b>, <b>-nsiya</b>, <b>-ksiya</b> and native <b>t + s</b> (ketsa → кетса).
        </p>
      </section>
    </div>
  );
}
