/*
 * TestAnswerKey.jsx: testing only. A "Show answer key" button that reveals the answers under
 * the board in the guided and Challenge activities.
 * Shown only while SHOW_ANSWER_KEY (formationGuided.js) is true; set it to false before release.
 * answers: one entry per part, in order. Each is a string, or { head, options, note, also } to list
 *   every answer that part accepts (head: what the part is; options: each accepted answer;
 *   note: a rule that also counts, such as "List<Item> counts as List"; also: [{ label, items }],
 *   more names or types that count, shown smaller under the options).
 * current: the index to highlight (the part being asked), or -1.
 * tools: other testing buttons to show beside it (the Retry buttons).
 */
import { useState } from "react";
import { SHOW_ANSWER_KEY } from "../questionBank/formationGuided.js";

export default function TestAnswerKey({ answers, current = -1, tools = null }) {
  const [open, setOpen] = useState(false);
  if (!SHOW_ANSWER_KEY) return null;
  return (
    <div className="gf-answer-key-wrap">
      <div className="gf-answer-tools">
        <button type="button" className="gf-answer-toggle" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          {open ? "Hide answer key" : "Show answer key"} (testing)
        </button>
        {tools}
      </div>
      {open && (
        <div className="gf-answer-key">
          <span className="gf-answer-key-head">Answer key (testing only)</span>
          <ol className="gf-answer-list">
            {answers.map((answer, i) => {
              const part = typeof answer === "string" ? { options: [answer] } : answer;
              return (
                <li key={i} className={i === current ? "is-now" : undefined}>
                  <span className="gf-answer-num">{i + 1}.</span>
                  {part.head && <span className="gf-answer-part">{part.head}</span>}
                  <span className="gf-answer-options">
                    {part.options.map((option) => <code key={option}>{option}</code>)}
                    {part.note && <span className="gf-answer-note">{part.note}</span>}
                    {part.also?.filter((group) => group.items.length).map((group) => (
                      <span key={group.label} className="gf-answer-also">
                        <span className="gf-answer-also-label">{group.label}:</span>
                        {group.items.map((item) => <code key={item}>{item}</code>)}
                      </span>
                    ))}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
