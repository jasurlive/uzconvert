import { Link } from "react-router";
import { FiAlertCircle } from "react-icons/fi";
import { useDictionary } from "../hooks/LOCAL/useSettings";
import type { Review as ReviewItem } from "../lib/transliterate";

const REASON = {
  ts: "ts → тс or ц?",
  foreign: "looks foreign, kept in Latin",
};

const MAX = 40;

// words the converter guessed on: one click fixes every occurrence, now and later
export default function Review({ items }: { items: ReviewItem[] }) {
  const { add } = useDictionary();
  if (!items.length) return null;

  const shown = [...items].sort((a, b) => b.count - a.count).slice(0, MAX);

  return (
    <section className="review" aria-label="Words to check">
      <h2 className="review-title">
        <FiAlertCircle /> Check {items.length} {items.length === 1 ? "word" : "words"}
        <span className="review-note">
          your choice is saved to the <Link to="/dictionary">dictionary</Link>
        </span>
      </h2>
      <ul className="review-list">
        {shown.map((r) => (
          <li key={r.key} className="review-item">
            <span className="review-word">
              {r.word}
              {r.count > 1 && <span className="review-count">×{r.count}</span>}
            </span>
            <span className="review-reason">{REASON[r.reason]}</span>
            <span className="review-actions">
              <button
                type="button"
                className="page-button is-active"
                onClick={() => add(r.key, r.result)}
                title="Keep this and stop asking"
              >
                {r.result}
              </button>
              <button
                type="button"
                className="page-button"
                onClick={() => add(r.key, r.alt)}
                title="Use this everywhere"
              >
                {r.alt}
              </button>
            </span>
          </li>
        ))}
      </ul>
      {items.length > MAX && <p className="review-note">…and {items.length - MAX} more</p>}
    </section>
  );
}
